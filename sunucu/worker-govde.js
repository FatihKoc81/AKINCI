/* SALTANAT sunucusu — Cloudflare Worker + D1. mantik.js bu dosyanın önüne eklenir (derle.sh). */
const M = globalThis.Mantik;
const CORS = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type,X-Oyuncu","Access-Control-Max-Age":"86400"};
const json = (o, s) => new Response(JSON.stringify(o), {status:s||200, headers:{"Content-Type":"application/json; charset=utf-8", ...CORS}});
async function sha(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
function rastgele(n){ const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x=>x.toString(16).padStart(2,"0")).join(""); }
function temizAd(a){ return String(a||"").replace(/[<>&"'`\\]/g,"").trim().slice(0,18); }
async function kimlik(req, env){
  const h = req.headers.get("X-Oyuncu")||""; const [id, anahtar] = h.split(":");
  if (!id || !anahtar) return null;
  const r = await env.DB.prepare("SELECT id, ad, anahtar FROM oyuncular WHERE id=? AND NOT EXISTS (SELECT 1 FROM siliniyor WHERE oyuncu=?) AND NOT EXISTS (SELECT 1 FROM moderasyon_yasak WHERE oyuncu=?)").bind(id,id,id).first();
  if (!r || r.anahtar !== await sha(anahtar)) return null; return {id:r.id, ad:r.ad};
}
async function dunyaYukle(env, sid){
  const r = await env.DB.prepare("SELECT veri, surum FROM dunyalar WHERE sunucu=?").bind(sid).first();
  if (r) return {d:JSON.parse(r.veri), surum:r.surum};
  const d = M.dunyaKur(sid, Date.now());
  await env.DB.prepare("INSERT OR IGNORE INTO dunyalar (sunucu, veri, surum) VALUES (?,?,1)").bind(sid, JSON.stringify(d)).run();
  const r2 = await env.DB.prepare("SELECT veri, surum FROM dunyalar WHERE sunucu=?").bind(sid).first();
  return {d:JSON.parse(r2.veri), surum:r2.surum};
}
async function dunyaKaydet(env, sid, d, surum){
  const r = await env.DB.prepare("UPDATE dunyalar SET veri=?, surum=surum+1 WHERE sunucu=? AND surum=?").bind(JSON.stringify(d), sid, surum).run();
  return r.meta && r.meta.changes === 1;
}
// dünyayı oku, zamanı ilerlet, isteğe bağlı değiştir ve iyimser kilitle kaydet
async function islem(env, sid, fn){
  for (let i=0;i<5;i++){
    const {d, surum} = await dunyaYukle(env, sid);
    const once = d.tSon; const n = M.ilerlet(d, Date.now());
    const sonuc = fn ? fn(d) : null;
    if ((n>0 || (sonuc && sonuc.degisti!==false)) && !(await dunyaKaydet(env, sid, d, surum))) continue;
    return {d, sonuc};
  }
  throw new Error("Dünya meşgul, tekrar dene");
}
export default {
  async fetch(req, env){
    if (req.method === "OPTIONS") return new Response(null, {headers:CORS});
    const url = new URL(req.url), yol = url.pathname;
    try {
      if (yol === "/" || yol === "/api") return json({ad:"Saltanat sunucusu", durum:"çalışıyor", sunucular:Object.keys(M.SUNUCULAR)});
      if (yol === "/api/kayit" && req.method === "POST") {
        const b = await req.json().catch(()=>({})); const ad = temizAd(b.ad); if (ad.length < 2) return json({hata:"Geçersiz ad"}, 400);
        const id = "o"+rastgele(8), anahtar = rastgele(16);
        await env.DB.prepare("INSERT INTO oyuncular (id, ad, anahtar, olusma) VALUES (?,?,?,?)").bind(id, ad, await sha(anahtar), Date.now()).run();
        return json({id, anahtar});
      }
      const o = await kimlik(req, env);
      if (yol === "/api/sunucular") {
        const liste = [];
        for (const sid of Object.keys(M.SUNUCULAR)) { const {d} = await islem(env, sid, null); liste.push(Object.assign({id:sid}, M.ozet(d))); }
        return json({liste});
      }
      if (yol === "/api/siralama") {
        const t = url.searchParams.get("t")==="zafer" ? "zafer" : "guc";
        const r = await env.DB.prepare(`SELECT id, ad, guc, zafer, sv FROM oyuncular WHERE guc > 0 ORDER BY ${t} DESC LIMIT 50`).all();
        return json({liste:(r.results||[]).map(x=>({ad:x.ad, guc:x.guc, zafer:x.zafer, sv:x.sv, ben:o&&x.id===o.id}))});
      }
      if (!o) return json({hata:"Oturum geçersiz"}, 401);
      if (yol === "/api/skor" && req.method === "POST") {
        const b = await req.json().catch(()=>({}));
        const guc = Math.max(0, Math.min(5e6, b.guc|0)), zafer = Math.max(0, Math.min(1e6, b.zafer|0)), sv = Math.max(1, Math.min(999, b.sv|0)), ad = temizAd(b.ad) || o.ad;
        await env.DB.prepare("UPDATE oyuncular SET guc=?, zafer=?, sv=?, ad=? WHERE id=?").bind(guc, zafer, sv, ad, o.id).run();
        return json({ok:true});
      }
      if (yol === "/api/dunya") {
        const sid = url.searchParams.get("s"); if (!M.SUNUCULAR[sid]) return json({hata:"Sunucu yok"}, 404);
        const {d} = await islem(env, sid, null); return json(M.gorunum(d, o.id));
      }
      if (yol === "/api/eylem" && req.method === "POST") {
        const b = await req.json().catch(()=>({})); const sid = b.s; if (!M.SUNUCULAR[sid]) return json({hata:"Sunucu yok"}, 404);
        const e = b.e || {}; delete e.yerel;
        const {d, sonuc} = await islem(env, sid, dd => { const s = M.eylem(dd, o, e, Date.now()); return s; });
        return json({sonuc, dunya:M.gorunum(d, o.id)});
      }
      return json({hata:"Bulunamadı"}, 404);
    } catch (err) { return json({hata:String(err && err.message || err)}, 500); }
  }
};
