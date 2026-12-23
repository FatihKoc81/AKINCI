/* World of Empires çevrim içi sunucusu (Cloudflare Worker + her dünya için ayrı bir Durable Object).
   derle.sh bu dosyanın önüne motor.js, mantik.js ve cihan.js dosyalarını ekler: telefon ve sunucu aynı kurallarla çalışır.
   Eski üç dünyanın adresleri (/api/...) olduğu gibi eski.js içindeki eski koda gider; yeni on dünya /api/v2/... altındadır. */
const M = globalThis.Mantik, Mo = globalThis.Motor;
const CORS = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type,X-Oyuncu","Access-Control-Max-Age":"86400"};
const yanit = (metin, s) => new Response(metin, {status:s||200, headers:{"Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store", ...CORS}});
const json = (o, s) => yanit(JSON.stringify(o), s);
const onalti = b => [...b].map(x=>x.toString(16).padStart(2,"0")).join("");
const sha = async t => onalti(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))));
const rastgele = n => onalti(crypto.getRandomValues(new Uint8Array(n)));
const KENDI = (o, k) => typeof k === "string" && !!o && Object.prototype.hasOwnProperty.call(o, k);
const DUNYALAR = M.CIHAN.sunucular, GUN = 864e5, BIRAKMA = 14*GUN, SAVAS_SURE = 30*6e4, YAVAS = 4;      // YAVAS: 40 gerçek dakika 1 oyun ayı, bir gün 3 yıl

/* adlar: işaretler atılır, küfürlü ad kabul edilmez */
const KOTU = ["orospu","orosbu","siktir","sikis","sikici","amcik","amina","yarrak","yarak","pezevenk","gavat","ibne","kahpe","gotveren","serefsiz","fuck","nigger","bitch","hitler"];
function adDuzelt(x, n){ const a = String(x==null?"":x).replace(/[^\p{L}\p{N} .'-]/gu,"").replace(/['"]/g,"").replace(/\s+/g," ").trim().slice(0, n);
  const duz = a.toLocaleLowerCase("tr").replace(/[ıİî]/g,"i").replace(/ş/g,"s").replace(/ç/g,"c").replace(/ğ/g,"g").replace(/ö/g,"o").replace(/[üû]/g,"u").replace(/â/g,"a").replace(/0/g,"o").replace(/1/g,"i").replace(/3/g,"e").replace(/[^a-z]/g,"");
  return KOTU.some(k=>duz.includes(k)) ? null : a; }

/* istekten yalnız bilinen alanlar alınır; olmayan kişi, vilayet ya da devlet adı kabul edilmez */
const SAVASLI = new Set(["sefer","isyan","darbe","bagimsizlik"]);
function emirDuzelt(d, h){
  if (!h || typeof h !== "object" || typeof h.tur !== "string") return null; const e = {tur:h.tur};
  for (const a of ["kim","kimin"]) if (h[a] != null) { if (!KENDI(d.karakterler, h[a])) return null; e[a] = h[a]; }
  for (const a of ["devlet","dev"]) if (h[a] != null) { if (!KENDI(d.devletler, h[a])) return null; e[a] = h[a]; }
  if (h.il != null) { if (!KENDI(d.iller, h.il)) return null; e.il = h.il; }
  if (h.yapi != null) { if (!KENDI(M.YAPI, h.yapi)) return null; e.yapi = h.yapi; }
  if (h.koken != null && KENDI(M.KOKEN, h.koken)) e.koken = h.koken;
  for (const a of ["is","gorev","id","teklif"]) if (typeof h[a] === "string") e[a] = h[a].slice(0,40);
  if (h.rutbe != null) e.rutbe = h.rutbe|0; if (h.no != null) e.no = Math.max(0, Math.min(9, h.no|0)); if (h.secim != null) e.secim = Math.max(0, h.secim|0); if (h.kabul) e.kabul = 1;
  if (h.ad != null && h.ad !== "") { const a = adDuzelt(h.ad, e.tur==="kariyer"?18:24); if (a === null) return {kotuAd:1}; e.ad = a; }
  if (SAVASLI.has(e.tur) || e.is === "akin" || e.tur === "olay" || (e.tur === "birlik" && e.is === "emir")) e.ordu = Mo.ordu(h.ordu);
  return e;
}

/* bir dünya: istekler sırayla işlenir, her değişiklik yanıt dönmeden diske yazılır */
export class Dunya extends DurableObject {
  constructor(ctx, env){ super(ctx, env); this.sql = ctx.storage.sql; this.sql.exec("CREATE TABLE IF NOT EXISTS dunya (id INTEGER PRIMARY KEY CHECK (id=1), veri TEXT NOT NULL, surum INTEGER NOT NULL)"); this.sql.exec("CREATE TABLE IF NOT EXISTS giris (oyuncu TEXT PRIMARY KEY, son INTEGER NOT NULL, kariyer INTEGER NOT NULL DEFAULT 0)"); this.d = null; this.metin = null; this.hiz = new Map(); this.ozetT = 0; this.ozetM = ""; }
  yukle(sid){ if (this.d) return this.d; const r = this.sql.exec("SELECT veri, surum FROM dunya WHERE id=1").toArray()[0];
    if (r) { this.d = JSON.parse(r.veri); this.surum = r.surum; } else { this.d = M.dunyaKur(sid, Date.now()); this.surum = 0; this.kaydet(); }
    if (this.d.sunucu !== sid) { this.d = null; throw new Error("dünya eşleşmedi"); } M.yavaslat(this.d, YAVAS); return this.d; }
  kaydet(){ this.surum++; this.metin = null; this.sql.exec("INSERT INTO dunya (id, veri, surum) VALUES (1,?,?) ON CONFLICT(id) DO UPDATE SET veri=excluded.veri, surum=excluded.surum", JSON.stringify(this.d), this.surum); }
  zaman(simdi){ const d = this.d, ay0 = d.ay; let deg = M.ilerlet(d, simdi) > 0; const n = d.ay-ay0;
    for (const k of Object.values(d.karakterler)) { if (k.sefer && k.oyuncu && simdi - k.sefer.t > SAVAS_SURE) { this.dagit(k, "Ordun komutansız kaldı ve dağıldı."); deg = true; } }
    if (n > 0 && d.ay % 6 < n) for (const k of Object.values(d.karakterler)) if (k.oyuncu) { const g = this.sql.exec("SELECT son FROM giris WHERE oyuncu=?", k.oyuncu.id).toArray()[0]; if (!g) this.sql.exec("INSERT OR IGNORE INTO giris (oyuncu, son) VALUES (?,?)", k.oyuncu.id, simdi); else if (simdi - g.son > BIRAKMA) { delete d.mektup[k.oyuncu.id]; M.vaka(d, `${k.ad} artık kendi yolunda; oyuncusu uzun süredir yok.`); k.oyuncu = null; } }
    return deg; }
  dagit(k, neden){ k.sefer = null; k.nufuz = Math.max(0, k.nufuz-10); if (k.itibar) k.itibar = Math.max(0, k.itibar-5); M.mektup(this.d, k.oyuncu.id, neden+" Nüfuz -10."); }
  yavas(oid, simdi){ let h = this.hiz.get(oid); if (!h || simdi - h.t > 6e4) { if (this.hiz.size > 5000) this.hiz.clear(); this.hiz.set(oid, h = {t:simdi, n:0, sec:h&&h.sec}); } return ++h.n > 90; }
  gorun(oid, simdi, ek){ if (!this.metin) this.metin = JSON.stringify(M.kamu(this.d)); return `{${ek||""}"v":"${this.surum}","dunya":${this.metin},"ozel":${JSON.stringify(M.ozel(this.d, oid, simdi))}}`; }
  async ozetle(sid, simdi){ const z = M.ozet(this.d), m = JSON.stringify({tarih:z.tarih, oyuncu:z.oyuncu}); if (m === this.ozetM || (simdi - this.ozetT < 3e5 && this.ozetM && JSON.parse(this.ozetM).oyuncu === z.oyuncu)) return; this.ozetM = m; this.ozetT = simdi;
    await this.env.DB.prepare("INSERT INTO dunya_ozet (sunucu, veri, guncel) VALUES (?,?,?) ON CONFLICT(sunucu) DO UPDATE SET veri=excluded.veri, guncel=excluded.guncel").bind(sid, m, simdi).run().catch(()=>{}); }
  async bak(sid, o, v){ const simdi = Date.now(); if (this.yavas(o.id, simdi)) return {s:429, m:'{"hata":"Çok hızlı istek geldi, biraz bekle"}'};
    this.yukle(sid); if (this.koru(()=>{ const z = this.zaman(simdi); return M.hazirla(this.d, o.id) || z; }) || this.surum === 1) { this.kaydet(); this.ctx.waitUntil(this.ozetle(sid, simdi)); }
    if (v && v === String(this.surum)) return {s:200, m:JSON.stringify({ayni:1, ayKalan:M.ayKalan(this.d, simdi)})};
    this.sql.exec("INSERT INTO giris (oyuncu, son) VALUES (?,?) ON CONFLICT(oyuncu) DO UPDATE SET son=excluded.son WHERE excluded.son-son>3600000", o.id, simdi); return {s:200, m:this.gorun(o.id, simdi)}; }
  koru(f){ try { return f(); } catch (e) { this.d = null; this.metin = null; throw e; } }     // yarım kalan değişiklik bellekte bırakılmaz
 async sil(sid, oid){ this.yukle(sid); const d = this.d; let n = 0; for (const k of Object.values(d.karakterler)) if (k.oyuncu && k.oyuncu.id === oid) { k.oyuncu = null; k.sefer = null; n++; } if (d.mektup[oid]) { delete d.mektup[oid]; n++; } this.sql.exec("DELETE FROM giris WHERE oyuncu=?", oid); if (n) this.kaydet(); return n; }
  async emir(sid, o, h){ const simdi = Date.now(); if (this.yavas(o.id, simdi)) return {s:429, m:'{"hata":"Çok hızlı istek geldi, biraz bekle"}'};
    this.yukle(sid); let kazanc = null;
    const sonuc = this.koru(()=>{ const d = this.d; this.zaman(simdi); const e = emirDuzelt(d, h); if (!e) return M.hata("Geçersiz emir"); if (e.kotuAd) return M.hata("Bu ad kullanılamaz. Başka bir ad seç.");
      const g = this.sql.exec("SELECT kariyer FROM giris WHERE oyuncu=?", o.id).toArray()[0];
      if (e.tur === "kariyer" && g && simdi - g.kariyer < M.AY_MS) return M.hata("Yeni bir karakter için biraz bekle (on dakikada bir).");
      let k = M.oyuncuKarakteri(d, o.id); if (e.tur === "olay" && k && k.sefer) return M.hata("Önce süren savaşını bitir.");
      if (e.tur === "sec" || e.tur === "birak") { const h = this.hiz.get(o.id); if (h.sec && simdi - h.sec < 2e4) return M.hata("Biraz bekle, sonra yeniden dene."); if (e.tur === "sec") h.sec = simdi; }
      if (e.tur === "savasSonuc") { const s = k && k.sefer; if (!s || !s.ayar) return M.hata("Süren bir savaş yok."); e.zafer = false; e.kayip = 1;
        if (!h.cekil) { const r = Mo.oynat(s.ayar, s.ordu, s.tohum, Array.isArray(h.log) ? h.log : null);
          if (!r || simdi - s.t < r.sure*500 - 4000) { this.dagit(k, "Savaş kaydı sunucuda doğrulanamadı, sefer sayılmadı."); return M.hata("Savaş kaydı doğrulanamadı. Nüfuz -10."); }
          e.zafer = r.zafer; e.kayip = 1-r.oran; } else s.t = Math.min(s.t, simdi-15000);
        if (s.t > simdi-15000) s.t = simdi-15000;
        if (e.zafer) kazanc = s.tur; }
      else if (k && k.sefer && e.ordu && e.tur !== "olay" && (e.tur !== "birlik" || ["akin","sefer"].includes(((k.birlik||{}).emir||{}).tur))) { this.dagit(k, "Önceki savaşını yarıda bıraktın."); }
      const s = M.eylem(d, o, e, simdi); if (e.tur === "savasSonuc") s.zafer = e.zafer; if (s.ok && e.tur === "kariyer") this.sql.exec("INSERT INTO giris (oyuncu, son, kariyer) VALUES (?,?,?) ON CONFLICT(oyuncu) DO UPDATE SET son=excluded.son, kariyer=excluded.kariyer", o.id, simdi, simdi); return s; });
    this.kaydet(); this.ctx.waitUntil(this.ozetle(sid, simdi));
    if (kazanc && sonuc.ok) this.ctx.waitUntil(this.env.DB.prepare("INSERT INTO zaferler (oyuncu, ad, zafer, fetih, guncel) VALUES (?,?,1,?,?) ON CONFLICT(oyuncu) DO UPDATE SET ad=excluded.ad, zafer=zafer+1, fetih=fetih+excluded.fetih, guncel=excluded.guncel").bind(o.id, o.ad, kazanc==="sefer"?1:0, simdi).run().catch(()=>{}));
    return {s:200, m:this.gorun(o.id, simdi, `"sonuc":${JSON.stringify(sonuc)},`)}; }
}

/* oyuncu kimliği: anahtarın yalnız özeti saklanır. Kısa süre bellekte tutulur ki her istek veritabanına gitmesin */
const TANIDIK = new Map();
async function kimlik(req, env){
  const m = /^(o[0-9a-f]{16}):([0-9a-f]{32})$/.exec(req.headers.get("X-Oyuncu")||""); if (!m) return null; const oz = await sha(m[2]); let r = TANIDIK.get(m[1]);
  if (!r || Date.now() - r.t > 6e5) { r = await env.DB.prepare("SELECT ad, anahtar FROM oyuncular WHERE id=?").bind(m[1]).first(); if (!r) return null; if (TANIDIK.size > 5000) TANIDIK.clear(); TANIDIK.set(m[1], r = {ad:r.ad, anahtar:r.anahtar, t:Date.now()}); }
  return r.anahtar === oz ? {id:m[1], ad:r.ad} : null;
}
const KAYIT = new Map();      // adres başına saatte en çok 40 yeni hesap (telefon şebekelerinde çok kişi aynı adresi paylaşır); adres saklanmaz, yalnız bellekte sayılır
function kayitDolu(ip){ const s = Date.now(); let k = KAYIT.get(ip); if (!k || s - k.t > 36e5) { if (KAYIT.size > 5000) KAYIT.clear(); KAYIT.set(ip, k = {t:s, n:0}); } return ++k.n > 40; }
async function govde(req){ const t = await req.text(); if (t.length > 65536) return null; try { const j = JSON.parse(t); return j && typeof j === "object" ? j : null; } catch (e) { return null; } }

async function yeni(req, env, url){
  const yol = url.pathname.slice(7), post = req.method === "POST";
  if (yol === "/") return json({ad:"World of Empires", durum:"çalışıyor", dunyalar:DUNYALAR});
  if (yol === "/kayit" && post) { const b = await govde(req)||{}, ad = adDuzelt(b.ad, 18); if (ad === null) return json({hata:"Bu ad kullanılamaz. Başka bir ad seç."}, 400); if (ad.length < 2) return json({hata:"Geçersiz ad"}, 400);
    if (kayitDolu(req.headers.get("CF-Connecting-IP")||"-")) return json({hata:"Bu bağlantıdan çok fazla hesap açıldı, sonra dene"}, 429);
    const id = "o"+rastgele(8), anahtar = rastgele(16); await env.DB.prepare("INSERT INTO oyuncular (id, ad, anahtar, olusma) VALUES (?,?,?,?)").bind(id, ad, await sha(anahtar), Date.now()).run(); return json({id, anahtar, ad}); }
  if (yol === "/sunucular") { const r = await env.DB.prepare("SELECT sunucu, veri FROM dunya_ozet").all(), z = Object.fromEntries((r.results||[]).map(x=>[x.sunucu, JSON.parse(x.veri)]));
    return json({liste:DUNYALAR.map(id=>Object.assign({id, ad:M.SUNUCULAR[id].ad, tarih:String(M.SUNUCULAR[id].yil), oyuncu:0}, z[id]))}); }
  const o = await kimlik(req, env);
  if (yol === "/siralama") { const t = url.searchParams.get("t") === "fetih" ? "fetih" : "zafer"; const r = await env.DB.prepare(`SELECT oyuncu, ad, zafer, fetih FROM zaferler WHERE ${t} > 0 ORDER BY ${t} DESC, guncel LIMIT 50`).all();
    return json({liste:(r.results||[]).map(x=>({ad:x.ad, zafer:x.zafer, fetih:x.fetih, ben:!!o && x.oyuncu===o.id}))}); }
  if (!o) return json({hata:"Oturum geçersiz"}, 401);
  if (yol === "/dunya") { const sid = url.searchParams.get("s"); if (!DUNYALAR.includes(sid)) return json({hata:"Sunucu yok"}, 404); const r = await env.DUNYA.get(env.DUNYA.idFromName(sid)).bak(sid, o, url.searchParams.get("v")); return yanit(r.m, r.s); }
  if (yol === "/emir" && post) { const b = await govde(req); if (!b) return json({hata:"İstek okunamadı"}, 400); if (!DUNYALAR.includes(b.s)) return json({hata:"Sunucu yok"}, 404); const r = await env.DUNYA.get(env.DUNYA.idFromName(b.s)).emir(b.s, o, b.e); return yanit(r.m, r.s); }
  if (yol === "/hesapsil" && post) { const b = await govde(req)||{}; for (const s of DUNYALAR) if (Array.isArray(b.s) && b.s.includes(s)) await env.DUNYA.get(env.DUNYA.idFromName(s)).sil(s, o.id);
    await env.DB.batch([env.DB.prepare("DELETE FROM zaferler WHERE oyuncu=?").bind(o.id), env.DB.prepare("DELETE FROM oyuncular WHERE id=?").bind(o.id)]); TANIDIK.delete(o.id); return json({ok:true}); }
  return json({hata:"Bulunamadı"}, 404);
}
export default {
  async fetch(req, env, ctx){
    const url = new URL(req.url); if (!(url.pathname+"/").startsWith("/api/v2/")) return eski.fetch(req, env, ctx);
    if (req.method === "OPTIONS") return new Response(null, {headers:CORS});
    try { return await yeni(req, env, url); } catch (e) { console.error(e && e.stack || e); return json({hata:"Sunucuda bir sorun oldu, tekrar dene"}, 500); }
  }
};
