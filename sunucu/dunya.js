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
  async bak(sid, o, v){ if(await this.env.DB.prepare("SELECT oyuncu FROM siliniyor WHERE oyuncu=?").bind(o.id).first())return {s:401,m:'{"hata":"Hesap siliniyor"}'}; const simdi = Date.now(); if (this.yavas(o.id, simdi)) return {s:429, m:'{"hata":"Çok hızlı istek geldi, biraz bekle"}'};
    this.yukle(sid); if (this.koru(()=>{ const z = this.zaman(simdi); return M.hazirla(this.d, o.id) || z; }) || this.surum === 1) { this.kaydet(); this.ctx.waitUntil(this.ozetle(sid, simdi)); }
    if (v && v === String(this.surum)) return {s:200, m:JSON.stringify({ayni:1, ayKalan:M.ayKalan(this.d, simdi)})};
    this.sql.exec("INSERT INTO giris (oyuncu, son) VALUES (?,?) ON CONFLICT(oyuncu) DO UPDATE SET son=excluded.son WHERE excluded.son-son>3600000", o.id, simdi); return {s:200, m:this.gorun(o.id, simdi)}; }
  koru(f){ try { return f(); } catch (e) { this.d = null; this.metin = null; throw e; } }     // yarım kalan değişiklik bellekte bırakılmaz
 async icerikVar(sid,tur,id){this.yukle(sid);return KENDI(tur==="k"?this.d.karakterler:this.d.devletler,id);}
 async adaylar(sid,oid,ad){if(!this.d&&!this.sql.exec("SELECT id FROM dunya WHERE id=1").toArray().length)return [];this.yukle(sid);const r=eskiAdaylar(this.d,oid,ad);if(r.degisti)this.kaydet();return await incelemeSatirlari(r.rows);}
 async modNokta(sid,ref,expected,action){if(!this.d&&!this.sql.exec("SELECT id FROM dunya WHERE id=1").toArray().length)return {yok:true};this.yukle(sid);const r=await inceleDunya(this.d,ref,expected,action);if(action==="anonim"&&r.ok)this.kaydet();return r;}
 async sil(sid, oid, ad, kararlar){
  if(!this.d&&!this.sql.exec("SELECT id FROM dunya WHERE id=1").toArray().length)return {ok:true};
  this.yukle(sid);const r=eskiAdaylar(this.d,oid,ad);if(r.degisti)this.kaydet();const marker=this.surum,d=this.d;
  const rows=await incelemeSatirlari(r.rows);
  if(this.surum!==marker||this.d!==d)return {yeniden:true};
  const pending=rows.filter(x=>!kararlar.some(k=>k.ref===x.ref&&k.ozet===x.ozet));
  if(pending.length)return {rows:pending};
  const n=temizDunya(d,oid);this.sql.exec("DELETE FROM giris WHERE oyuncu=?",oid);if(n)this.kaydet();return {ok:true};
 }
  async emir(sid, o, h){ if(!await this.env.DB.prepare("SELECT id FROM oyuncular WHERE id=? AND NOT EXISTS(SELECT 1 FROM siliniyor WHERE oyuncu=?)").bind(o.id,o.id).first())return {s:401,m:'{"hata":"Hesap siliniyor"}'}; const simdi = Date.now(); if (this.yavas(o.id, simdi)) return {s:429, m:'{"hata":"Çok hızlı istek geldi, biraz bekle"}'};
    this.yukle(sid); let kazanc = null;
    const sonuc = this.koru(()=>{ const d = this.d; const beforeK=new Set(Object.keys(d.karakterler)), beforeD=new Set(Object.keys(d.devletler)); this.zaman(simdi); const e = emirDuzelt(d, h); if (!e) return M.hata("Geçersiz emir"); if (e.kotuAd) return M.hata("Bu ad kullanılamaz. Başka bir ad seç.");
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
      const onceV=new Set(etkinlikler(d).map(x=>x[1])); const s = M.eylem(d, o, e, simdi); if(s.ok&&["sec","kariyer","birak"].includes(e.tur))for(const [type,v] of etkinlikler(d))if(type==="v"&&!onceV.has(v))v.ugcOwner=o.id; if(s.ok && e.ad) { let authored=false; for(const [k,v] of Object.entries(d.karakterler)) if(!beforeK.has(k)&&v.ad===e.ad){v.ugcOwner=o.id;authored=true;} for(const [k,v] of Object.entries(d.devletler)) if(!beforeD.has(k)&&v.ad===e.ad){v.ugcOwner=o.id;authored=true;} if(authored)for(const [,v] of etkinlikler(d))if(!onceV.has(v)&&typeof v.m==="string"&&v.m.includes(e.ad))v.ugcOwner=o.id; } if (e.tur === "savasSonuc") s.zafer = e.zafer; if (s.ok && e.tur === "kariyer") this.sql.exec("INSERT INTO giris (oyuncu, son, kariyer) VALUES (?,?,?) ON CONFLICT(oyuncu) DO UPDATE SET son=excluded.son, kariyer=excluded.kariyer", o.id, simdi, simdi); return s; });
    this.kaydet(); this.ctx.waitUntil(this.ozetle(sid, simdi));
    if (kazanc && sonuc.ok) this.ctx.waitUntil(this.env.DB.prepare("INSERT INTO zaferler (oyuncu, ad, zafer, fetih, guncel) SELECT ?,?,1,?,? WHERE EXISTS (SELECT 1 FROM oyuncular WHERE id=? AND NOT EXISTS (SELECT 1 FROM siliniyor WHERE oyuncu=?)) ON CONFLICT(oyuncu) DO UPDATE SET ad=excluded.ad, zafer=zafer+1, fetih=fetih+excluded.fetih, guncel=excluded.guncel").bind(o.id, o.ad, kazanc==="sefer"?1:0, simdi,o.id,o.id).run().catch(()=>{}));
    return {s:200, m:this.gorun(o.id, simdi, `"sonuc":${JSON.stringify(sonuc)},`)}; }
}

/* oyuncu kimliği: anahtarın yalnız özeti saklanır. Kısa süre bellekte tutulur ki her istek veritabanına gitmesin */
async function kimlik(req, env, silme=false){
 const m=/^(o[0-9a-f]{16}):([0-9a-f]{32})$/.exec(req.headers.get("X-Oyuncu")||""); if(!m)return null;
 const r=await env.DB.prepare("SELECT ad, anahtar FROM oyuncular WHERE id=? AND (?=1 OR (NOT EXISTS (SELECT 1 FROM siliniyor WHERE oyuncu=?) AND NOT EXISTS (SELECT 1 FROM moderasyon_yasak WHERE oyuncu=?)))").bind(m[1],silme?1:0,m[1],m[1]).first();
 return r && r.anahtar===await sha(m[2]) ? {id:m[1],ad:r.ad}:null;
}
// Stable review references are attached to old event records only as opaque metadata.
// They never assert ownership, and never change game history or a player's name.
function etkinlikler(d){
 const out=[];
 for(const v of d.vaka||[]) out.push(["v",v]);
 for(const list of Object.values(d.mektup||{}))for(const v of list)out.push(["m",v]);
 return out;
}
function eskiAdaylar(d,oid,ad){
 const names=new Set(ad?[ad]:[]), rows=[];let degisti=false;
 for(const [id,k] of Object.entries(d.karakterler||{})){
  if(k.ugcOwner===oid || k.oyuncu?.id===oid){if(k.ad)names.add(k.ad);}
  if(k.oyuncu?.id===oid && !k.ugcOwner && !k.privacyAnonymized)rows.push({ref:"k:"+id,metin:k.ad});
 }
 for(const [id,v] of Object.entries(d.devletler||{}))if(v.ugcOwner===oid&&v.ad)names.add(v.ad);
 for(const [type,v] of etkinlikler(d)){
  // Direct private correspondence of the requester is deleted separately.
  if(type==="m" && (d.mektup?.[oid]||[]).includes(v))continue;
  if(v.ugcOwner || v.privacyAnonymized || typeof v.m!=="string" || ![...names].some(a=>a&&v.m.includes(a)))continue;
  if(!v.privacyRef){v.privacyRef="r"+rastgele(16);degisti=true;}
  rows.push({ref:type+":"+v.privacyRef,metin:v.m});
 }
 return {rows,degisti};
}
async function incelemeSatirlari(rows){return Promise.all(rows.map(async x=>({ref:x.ref,ozet:await sha(x.metin||"")})));}
function temizDunya(d,oid){
 let n=0;
 for(const k of Object.values(d.karakterler||{})){
  if(k.ugcOwner===oid){k.ad="Anonim karakter";delete k.ugcOwner;n++;}
  if(k.oyuncu?.id===oid){k.oyuncu=null;k.sefer=null;n++;}
 }
 for(const v of Object.values(d.devletler||{}))if(v.ugcOwner===oid){v.ad="Anonim devlet";delete v.ugcOwner;n++;}
 if(d.mektup?.[oid]){delete d.mektup[oid];n++;}
 for(const [,v] of etkinlikler(d))if(v.ugcOwner===oid){v.m="Oyuncuya ait geçmiş olay anonimleştirildi.";delete v.ugcOwner;n++;}
 return n;
}
function nokta(d,ref){
 const [type,id]=ref.split(":");
 if(type==="k" || type==="d"){
  const map=type==="k"?d.karakterler:d.devletler; if(!KENDI(map,id))return null;
  return {type,nesne:map[id],alan:"ad"};
 }
 if(type==="v"||type==="m"){
  const found=etkinlikler(d).filter(([t,v])=>t===type&&v.privacyRef===id);
  if(found.length===1)return {type,nesne:found[0][1],alan:"m"};
 }
 return null;
}
async function inceleDunya(d,ref,expected,action){
 const x=nokta(d,ref);if(!x)return {yok:true};
 const value=x.nesne[x.alan];if(typeof value!=="string")return {yok:true};
 const digest=await sha(value);if(expected&&digest!==expected || nokta(d,ref)?.nesne!==x.nesne || x.nesne[x.alan]!==value)return {degisti:true};
 if(action==="anonim"){
  if(x.alan==="m")x.nesne.m="İncelenen geçmiş kayıt anonimleştirildi.";
  else x.nesne.ad=x.type==="k"?"Anonim karakter":"Anonim devlet";
  delete x.nesne.ugcOwner;x.nesne.privacyAnonymized=true;return {ok:true};
 }
 return {ok:true,metin:value,ozet:digest,sahipli:!!x.nesne.ugcOwner};
}
async function legacyD1(env,sid,fn){
 for(let i=0;i<8;i++){const r=await env.DB.prepare("SELECT veri,surum FROM dunyalar WHERE sunucu=?").bind(sid).first();if(!r)return {yok:true};
  const d=JSON.parse(r.veri),res=await fn(d);if(!res.degisti)return res.sonuc;
  const v=await env.DB.prepare("UPDATE dunyalar SET veri=?,surum=surum+1 WHERE sunucu=? AND surum=?").bind(JSON.stringify(d),sid,r.surum).run();if(v.meta?.changes===1)return res.sonuc;
 }throw new Error("Kayıt değişti, yeniden deneyin");
}
async function yazInceleme(env,oid,kapsam,sid,rows){
 for(let i=0;i<rows.length;i+=15){
  const batch=rows.slice(i,i+15), values=batch.map(()=>"(?,?,?,?,?,'bekle',?)").join(",");
  const params=batch.flatMap(row=>[oid,kapsam,sid,row.ref,row.ozet,Date.now()]);
  await env.DB.prepare("INSERT INTO silme_inceleme(oyuncu,kapsam,sunucu,ref,ozet,durum,zaman) VALUES "+values+" ON CONFLICT(oyuncu,kapsam,sunucu,ref) DO UPDATE SET ozet=excluded.ozet,durum='bekle' WHERE silme_inceleme.ozet<>excluded.ozet").bind(...params).run();
 }
}
async function tumHesabiSil(env,o){
 await env.DB.prepare("INSERT OR IGNORE INTO siliniyor(oyuncu) VALUES (?)").bind(o.id).run();
 // Review comes before permanent cleanup. A held, unproven record cannot be overwritten.
 for(const sid of DUNYALAR){const rows=await env.DUNYA.get(env.DUNYA.idFromName(sid)).adaylar(sid,o.id,o.ad);await yazInceleme(env,o.id,"do",sid,rows);}
 const legacy=await env.DB.prepare("SELECT sunucu FROM dunyalar").all();
 for(const {sunucu:sid} of legacy.results||[]){
  const rows=await legacyD1(env,sid,async d=>{const r=eskiAdaylar(d,o.id,o.ad);return {degisti:r.degisti,sonuc:await incelemeSatirlari(r.rows)};});
  if(Array.isArray(rows))await yazInceleme(env,o.id,"d1",sid,rows);
 }
 const pending=await env.DB.prepare("SELECT COUNT(*) AS n FROM silme_inceleme WHERE oyuncu=? AND durum='bekle'").bind(o.id).first();
 if(pending.n)return {bekle:true};
 const kararlar=(await env.DB.prepare("SELECT kapsam,sunucu,ref,ozet FROM silme_inceleme WHERE oyuncu=? AND durum<>'bekle'").bind(o.id).all()).results||[];
 function karar(kapsam,sid){return kararlar.filter(x=>x.kapsam===kapsam&&x.sunucu===sid);}
 for(const sid of DUNYALAR){
  const r=await env.DUNYA.get(env.DUNYA.idFromName(sid)).sil(sid,o.id,o.ad,await karar("do",sid));
  if(r.yeniden)throw new Error("Dünya değişti; tekrar deneyin");
  if(r.rows?.length){await yazInceleme(env,o.id,"do",sid,r.rows);return {bekle:true};}
 }
 for(const {sunucu:sid} of legacy.results||[]){
  const k=await karar("d1",sid);
  const r=await legacyD1(env,sid,async d=>{const a=eskiAdaylar(d,o.id,o.ad),rows=await incelemeSatirlari(a.rows),p=rows.filter(x=>!k.some(y=>y.ref===x.ref&&y.ozet===x.ozet));if(p.length)return {degisti:a.degisti,sonuc:{rows:p}};const n=temizDunya(d,o.id);return {degisti:a.degisti||!!n,sonuc:{ok:true}};});
  if(r?.rows?.length){await yazInceleme(env,o.id,"d1",sid,r.rows);return {bekle:true};}
 }
 await env.DB.batch([
  env.DB.prepare("DELETE FROM zaferler WHERE oyuncu=?").bind(o.id),
  env.DB.prepare("DELETE FROM gizlenen WHERE sahip=? OR hedef=?").bind(o.id,o.id),
  env.DB.prepare("DELETE FROM bildirimler WHERE sahip=? OR hedef=?").bind(o.id,o.id),
  env.DB.prepare("DELETE FROM oyuncu_dunya WHERE oyuncu=?").bind(o.id),
  env.DB.prepare("DELETE FROM moderasyon_yasak WHERE oyuncu=?").bind(o.id),
  env.DB.prepare("DELETE FROM silme_inceleme WHERE oyuncu=?").bind(o.id),
  env.DB.prepare("DELETE FROM oyuncular WHERE id=?").bind(o.id),
  env.DB.prepare("DELETE FROM siliniyor WHERE oyuncu=?").bind(o.id)
 ]);
 return {ok:true};
}
async function gorunen(env,o,r){
 if(!o||r.ayni)return r;
 const t=await env.DB.prepare("SELECT hedef FROM gizlenen WHERE sahip=? UNION SELECT oyuncu AS hedef FROM moderasyon_yasak UNION SELECT oyuncu AS hedef FROM siliniyor").bind(o.id).all(), b=new Set((t.results||[]).map(x=>x.hedef));
 for(const k of Object.values(r.dunya?.karakterler||{})){
  if(b.has(k.oyuncu?.id))k.oyuncu.ad="Gizlenen oyuncu";
  if(b.has(k.ugcOwner))k.ad="Gizlenen karakter";
 }
 for(const d of Object.values(r.dunya?.devletler||{}))if(b.has(d.ugcOwner))d.ad="Gizlenen devlet";
 // Never infer an author from a duplicate name. Exact tags alone hide stored event text.
 for(const list of [r.dunya?.vaka||[],r.ozel?.mektup||[]])for(const v of list)if(b.has(v.ugcOwner))v.m="Gizlenen oyuncuya ait içerik.";
 return r;
}
async function moderator(req,env){
 const token=env.MODERATION_TOKEN;if(typeof token!=="string"||token.length<32)return false;
 const h=req.headers.get("Authorization")||"";if(!h.startsWith("Bearer ")||h.length>256)return false;
 const a=await sha(h.slice(7)),b=await sha(token);let diff=0;
 for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
 return diff===0;
}
async function modIslem(req,env,yol){
 if(!await moderator(req,env))return json({hata:"Yetki gerekli"},403);
 if(yol==="/moderasyon/bekleyen"&&req.method==="GET"){
  const h=await env.DB.prepare("SELECT oyuncu,kapsam,sunucu,ref,ozet,zaman FROM silme_inceleme WHERE durum='bekle' ORDER BY zaman LIMIT 25").all();
  const r=await env.DB.prepare("SELECT hedef,neden,COUNT(*) AS adet FROM bildirimler GROUP BY hedef,neden LIMIT 25").all();
  const silme=await env.DB.prepare("SELECT oyuncu FROM siliniyor WHERE NOT EXISTS(SELECT 1 FROM silme_inceleme WHERE oyuncu=siliniyor.oyuncu AND durum='bekle') LIMIT 25").all();
  return json({inceleme:h.results||[],bildirim:r.results||[],silme:silme.results||[]});
 }
 if(req.method!=="POST")return json({hata:"Geçersiz istek"},405);
 const b=await govde(req)||{};
 if(yol==="/moderasyon/tamamla"){
  if(b.onay!==true||!/^o[0-9a-f]{16}$/.test(b.oyuncu||""))return json({hata:"Doğrulama gerekli"},400);
  const o=await env.DB.prepare("SELECT id,ad FROM oyuncular WHERE id=? AND EXISTS(SELECT 1 FROM siliniyor WHERE oyuncu=?)").bind(b.oyuncu,b.oyuncu).first();
  if(!o)return json({hata:"Onaylı silme isteği yok"},404);
  const r=await tumHesabiSil(env,o);return r.bekle?json({hata:"Atıf incelemesi sürüyor"},409):json({ok:true});
 }
 if(yol==="/moderasyon/inceleme"){
  const h=await env.DB.prepare("SELECT oyuncu,kapsam,sunucu,ref,ozet FROM silme_inceleme WHERE oyuncu=? AND kapsam=? AND sunucu=? AND ref=? AND durum='bekle'").bind(b.oyuncu,b.kapsam,b.sunucu,b.ref).first();
  if(!h)return json({hata:"İnceleme yok"},404);
  if(!["bak","koru","anonim","yok"].includes(b.islem))return json({hata:"Geçersiz işlem"},400);
  if(b.islem!=="bak"&&b.onay!==true)return json({hata:"Atıf doğrulaması gerekli"},400);
  const act=b.islem==="anonim"?"anonim":"bak";
  const result=h.kapsam==="do"?await env.DUNYA.get(env.DUNYA.idFromName(h.sunucu)).modNokta(h.sunucu,h.ref,h.ozet,act):await legacyD1(env,h.sunucu,async d=>{const r=await inceleDunya(d,h.ref,h.ozet,act);return {degisti:act==="anonim"&&!!r.ok,sonuc:r};});
  if(b.islem==="bak")return json(result);
  if(result.degisti || (b.islem==="yok"?!result.yok:!result.ok))return json({hata:"Kayıt değişti veya atıf doğrulanamadı"},409);
  await env.DB.prepare("UPDATE silme_inceleme SET durum=? WHERE oyuncu=? AND kapsam=? AND sunucu=? AND ref=? AND durum='bekle' AND ozet=?").bind(b.islem,h.oyuncu,h.kapsam,h.sunucu,h.ref,h.ozet).run();
  return json({ok:true});
 }
 if(yol==="/moderasyon/bildirim"){
  const r=await env.DB.prepare("SELECT COUNT(*) AS n FROM bildirimler WHERE hedef=?").bind(b.hedef).first();if(!r.n)return json({hata:"Bildirim yok"},404);
  const m=/^(s[0-9]+)\.([kd])\.([A-Za-z0-9_-]{1,40})$/.exec(b.hedef||"");
  if(m&&DUNYALAR.includes(m[1])){
   if(b.islem==="bak")return json(await env.DUNYA.get(env.DUNYA.idFromName(m[1])).modNokta(m[1],m[2]+":"+m[3],"","bak"));
   if(b.islem==="kaldir"&&b.onay===true&&/^[0-9a-f]{64}$/.test(b.ozet||"")){
    const v=await env.DUNYA.get(env.DUNYA.idFromName(m[1])).modNokta(m[1],m[2]+":"+m[3],b.ozet,"anonim");if(!v.ok)return json({hata:"Kayıt değişti"},409);
   }else if(!(b.islem==="kapat"&&b.onay===true))return json({hata:"Doğrulama gerekli"},400);
  }else if(/^o[0-9a-f]{16}$/.test(b.hedef||"")){
   if(b.islem==="bak"){const x=await env.DB.prepare("SELECT ad FROM oyuncular WHERE id=?").bind(b.hedef).first();return json(x?{metin:x.ad,ozet:await sha(x.ad)}:{yok:true});}
   if(b.islem==="yasakla"&&b.onay===true&&/^[0-9a-f]{64}$/.test(b.ozet||"")){
     const x=await env.DB.prepare("SELECT ad FROM oyuncular WHERE id=?").bind(b.hedef).first();if(!x||await sha(x.ad)!==b.ozet)return json({hata:"Kayıt değişti"},409);
     await env.DB.prepare("INSERT OR IGNORE INTO moderasyon_yasak(oyuncu,gerekce,zaman) VALUES (?,'bildirim-doğrulandı',?)").bind(b.hedef,Date.now()).run();
   }else if(!(b.islem==="kapat"&&b.onay===true))return json({hata:"Doğrulama gerekli"},400);
  }else return json({hata:"Geçersiz hedef"},400);
  await env.DB.prepare("DELETE FROM bildirimler WHERE hedef=?").bind(b.hedef).run();return json({ok:true});
 }
 return json({hata:"Bulunamadı"},404);
}
const KAYIT = new Map();      // adres başına saatte en çok 40 yeni hesap (telefon şebekelerinde çok kişi aynı adresi paylaşır); adres saklanmaz, yalnız bellekte sayılır
function kayitDolu(ip){ const s = Date.now(); let k = KAYIT.get(ip); if (!k || s - k.t > 36e5) { if (KAYIT.size > 5000) KAYIT.clear(); KAYIT.set(ip, k = {t:s, n:0}); } return ++k.n > 40; }
async function govde(req){ const t = await req.text(); if (t.length > 65536) return null; try { const j = JSON.parse(t); return j && typeof j === "object" ? j : null; } catch (e) { return null; } }

async function yeni(req, env, url){
  const yol = url.pathname.slice(7), post = req.method === "POST";
  if(yol.startsWith("/moderasyon/"))return modIslem(req,env,yol);
  if (yol === "/") return json({ad:"World of Empires", durum:"çalışıyor", dunyalar:DUNYALAR});
  if (yol === "/kayit" && post) { const b = await govde(req)||{}, ad = adDuzelt(b.ad, 18); if (ad === null) return json({hata:"Bu ad kullanılamaz. Başka bir ad seç."}, 400); if (ad.length < 2) return json({hata:"Geçersiz ad"}, 400);
    if (kayitDolu(req.headers.get("CF-Connecting-IP")||"-")) return json({hata:"Bu bağlantıdan çok fazla hesap açıldı, sonra dene"}, 429);
    const id = "o"+rastgele(8), anahtar = rastgele(16); await env.DB.prepare("INSERT INTO oyuncular (id, ad, anahtar, olusma) VALUES (?,?,?,?)").bind(id, ad, await sha(anahtar), Date.now()).run(); return json({id, anahtar, ad}); }
  if (yol === "/sunucular") { const r = await env.DB.prepare("SELECT sunucu, veri FROM dunya_ozet").all(), z = Object.fromEntries((r.results||[]).map(x=>[x.sunucu, JSON.parse(x.veri)]));
    return json({liste:DUNYALAR.map(id=>Object.assign({id, ad:M.SUNUCULAR[id].ad, tarih:String(M.SUNUCULAR[id].yil), oyuncu:0}, z[id]))}); }
  const o = await kimlik(req, env,yol==="/hesapsil");
  if (yol === "/siralama") { const t = url.searchParams.get("t") === "fetih" ? "fetih" : "zafer"; const r = await env.DB.prepare(`SELECT oyuncu, ad, zafer, fetih FROM zaferler WHERE ${t} > 0 AND NOT EXISTS(SELECT 1 FROM moderasyon_yasak WHERE oyuncu=zaferler.oyuncu) AND NOT EXISTS(SELECT 1 FROM siliniyor WHERE oyuncu=zaferler.oyuncu) ORDER BY ${t} DESC, guncel LIMIT 50`).all();
    const z=o?await env.DB.prepare("SELECT hedef FROM gizlenen WHERE sahip=? UNION SELECT oyuncu AS hedef FROM moderasyon_yasak").bind(o.id).all():{results:[]}; const b=new Set(z.results.map(x=>x.hedef));return json({liste:(r.results||[]).filter(x=>!b.has(x.oyuncu)).map(x=>({id:x.oyuncu,ad:x.ad, zafer:x.zafer, fetih:x.fetih, ben:!!o && x.oyuncu===o.id}))}); }
  if (!o) return json({hata:"Oturum geçersiz"}, 401);
  if (yol === "/guvenlik" && post) {const b=await govde(req)||{}; const match=/^(s[0-9]+)\.([kd])\.([A-Za-z0-9_-]{1,40})$/.exec(b.hedef||"");if(match&&b.islem==="bildir"){if(!DUNYALAR.includes(match[1])||!await env.DUNYA.get(env.DUNYA.idFromName(match[1])).icerikVar(match[1],match[2],match[3]))return json({hata:"İçerik yok"},404);await env.DB.prepare("INSERT OR IGNORE INTO bildirimler VALUES (?,?,?,?)").bind(o.id,b.hedef,"uygunsuz-ad",Date.now()).run();return json({ok:true});}if(!/^o[0-9a-f]{16}$/.test(b.hedef||"")||b.hedef===o.id)return json({hata:"Geçersiz hedef"},400); if(!await env.DB.prepare("SELECT id FROM oyuncular WHERE id=?").bind(b.hedef).first())return json({hata:"Oyuncu bulunamadı"},404); if(b.islem==="engelle")await env.DB.prepare("INSERT OR IGNORE INTO gizlenen VALUES (?,?)").bind(o.id,b.hedef).run();else if(b.islem==="kaldir")await env.DB.prepare("DELETE FROM gizlenen WHERE sahip=? AND hedef=?").bind(o.id,b.hedef).run();else if(b.islem==="bildir"){const neden=["uygunsuz-ad","taciz","diger"].includes(b.neden)?b.neden:"diger";await env.DB.prepare("INSERT OR IGNORE INTO bildirimler VALUES (?,?,?,?)").bind(o.id,b.hedef,neden,Date.now()).run();}else return json({hata:"Geçersiz işlem"},400);return json({ok:true});}
  if (yol === "/engeller") {const r=await env.DB.prepare("SELECT hedef FROM gizlenen WHERE sahip=?").bind(o.id).all();return json({liste:(r.results||[]).map(x=>x.hedef)});}
  if (yol === "/dunya") { const sid = url.searchParams.get("s"); if (!DUNYALAR.includes(sid)) return json({hata:"Sunucu yok"}, 404); await env.DB.prepare("INSERT OR IGNORE INTO oyuncu_dunya VALUES (?,?)").bind(o.id,sid).run(); const r = await env.DUNYA.get(env.DUNYA.idFromName(sid)).bak(sid, o, null); return r.s===200?json(await gorunen(env,o,JSON.parse(r.m))):yanit(r.m,r.s); }
  if (yol === "/emir" && post) { const b = await govde(req); if (!b) return json({hata:"İstek okunamadı"}, 400); if (!DUNYALAR.includes(b.s)) return json({hata:"Sunucu yok"}, 404); await env.DB.prepare("INSERT OR IGNORE INTO oyuncu_dunya VALUES (?,?)").bind(o.id,b.s).run(); const r = await env.DUNYA.get(env.DUNYA.idFromName(b.s)).emir(b.s, o, b.e); return r.s===200?json(await gorunen(env,o,JSON.parse(r.m))):yanit(r.m,r.s); }
  if (yol === "/hesapsil" && post) { const r=await tumHesabiSil(env,o);return r.bekle?json({hata:"Eski kayıtların sahipliği inceleniyor. Hesap geçici olarak kilitlendi; daha sonra silmeyi tekrar deneyin veya destekle iletişime geçin."},409):json({ok:true}); }
  return json({hata:"Bulunamadı"}, 404);
}
async function legacyGuard(req,env,ctx,url){
 if(req.method==="OPTIONS")return eski.fetch(req,env,ctx);
 const path=url.pathname;
 if(path==="/api/siralama"){
  const o=await kimlik(req,env), t=url.searchParams.get("t")==="zafer"?"zafer":"guc";
  const r=await env.DB.prepare(`SELECT id,ad,guc,zafer,sv FROM oyuncular WHERE guc>0 AND NOT EXISTS(SELECT 1 FROM moderasyon_yasak WHERE oyuncu=oyuncular.id) AND NOT EXISTS(SELECT 1 FROM siliniyor WHERE oyuncu=oyuncular.id) ORDER BY ${t} DESC LIMIT 50`).all();
  const blocks=o?new Set((await env.DB.prepare("SELECT hedef FROM gizlenen WHERE sahip=?").bind(o.id).all()).results.map(x=>x.hedef)):new Set();
  return json({liste:(r.results||[]).filter(x=>!blocks.has(x.id)).map(x=>({ad:x.ad,guc:x.guc,zafer:x.zafer,sv:x.sv,ben:o&&x.id===o.id}))});
 }
 let o=null;
 if(["/api/skor","/api/dunya","/api/eylem"].includes(path)){
  o=await kimlik(req,env);if(!o)return json({hata:"Oturum geçersiz"},401);
 }
 if(req.method==="POST"&&["/api/kayit","/api/skor"].includes(path)){
  const b=await govde(req.clone());if(b?.ad&&adDuzelt(b.ad,18)===null)return json({hata:"Bu ad kullanılamaz."},400);
 }
 const res=await eski.fetch(req,env,ctx);
 if(o&&res.ok&&["/api/dunya","/api/eylem"].includes(path)){
  const payload=await res.json(),world=path==="/api/eylem"?payload.dunya:payload;
  if(world){await gorunen(env,o,{dunya:world,ozel:{mektup:world.mektup||[]}});}
  return json(payload,res.status);
 }
 return res;
}
const MOD_HTML=`<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>World of Empires | Yetkili güvenlik incelemesi</title><body><h1>Yetkili güvenlik incelemesi</h1><p>Yalnız yetkili oyun yöneticisi. Şüpheli atfı doğrulamadan geçmiş kayıtları değiştirmeyin. Anahtar saklanmaz.</p><label>Yetki anahtarı <input id="key" type="password" autocomplete="off"></label><button id="load">Bekleyenleri göster</button><button id="clear">Oturumu temizle</button><p id="status" role="status"></p><main id="list"></main><script>
const $=id=>document.getElementById(id);
async function call(path,body){const r=await fetch("/api/v2/moderasyon/"+path,{method:body?"POST":"GET",headers:{"Authorization":"Bearer "+$("key").value,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined,cache:"no-store"});const j=await r.json();if(!r.ok)throw Error(j.hata||"İşlem tamamlanamadı");return j;}
function msg(t){$("status").textContent=t;}
function button(parent,label,fn){const b=document.createElement("button");b.textContent=label;b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){msg(e.message||"İşlem tamamlanamadı");}finally{b.disabled=false;}};parent.append(b);}
function line(parent,text){const p=document.createElement("p");p.textContent=text;parent.append(p);}
async function load(){const data=await call("bekleyen");const list=$("list");list.replaceChildren();msg("Sınırlı bekleyen liste.");
for(const b of data.bildirim){const row=document.createElement("section");list.append(row);line(row,"Bildirilen içerik: "+b.hedef+" • "+b.adet+" bildirim");
button(row,"İçeriği incele",async()=>{const r=await call("bildirim",{hedef:b.hedef,islem:"bak"});line(row,r.yok?"Kayıt artık yok.":r.metin);if(r.ozet){const action=b.hedef.includes(".")?"kaldir":"yasakla";button(row,action==="kaldir"?"Doğruladım: bu adı anonimleştir":"Doğruladım: hesabı yasakla",async()=>{if(confirm("Yalnız bu doğrulanmış bildirime işlem uygulanacak.")){await call("bildirim",{hedef:b.hedef,islem:action,ozet:r.ozet,onay:true});await load();}});}button(row,"Bildirimi inceleyip kapat",async()=>{if(confirm("Bu bildirimi kapatmayı doğruluyor musun?")){await call("bildirim",{hedef:b.hedef,islem:"kapat",onay:true});await load();}});});}
for(const h of data.inceleme){const row=document.createElement("section");list.append(row);line(row,"Silme isteği için atıf incelemesi • "+h.sunucu+" • "+h.ref);
button(row,"Tek kaydı incele",async()=>{const r=await call("inceleme",{...h,islem:"bak"});line(row,r.yok?"Kayıt artık yok.":r.degisti?"Kayıt değişmiş; istek yeniden taranmalı.":r.metin);if(!r.degisti){const actions=r.yok?[["yok","Kaydın bulunmadığını doğrula"]]:[["koru","Başka oyuncuya ait olduğunu doğruladım; koru"],["anonim","Silme isteyen kişiye ait olduğunu doğruladım; anonimleştir"]];for(const [islem,label] of actions)button(row,label,async()=>{if(confirm("Yalnız doğrulanmış atfa göre işlem yapmayı onaylıyor musun?")){await call("inceleme",{...h,islem,onay:true});await load();}});}});}
for(const o of data.silme||[]){const row=document.createElement("section");list.append(row);line(row,"Önceden doğrulanmış silme talebi: "+o.oyuncu);button(row,"Atıf tamamlandıysa silmeyi bitir",async()=>{if(confirm("Bu hesap sahibinin önceden doğruladığı silme isteğini tamamla?")){await call("tamamla",{oyuncu:o.oyuncu,onay:true});await load();}});}
}
$("load").onclick=()=>load().catch(e=>msg(e.message));$("clear").onclick=()=>{$("key").value="";$("list").replaceChildren();msg("Oturum temizlendi.");};
</script></body></html>`;
function modPage(){return new Response(MOD_HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'"}});}
const POLICY_HTML = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>World of Empires | Gizlilik ve hesap silme</title><body><h1>World of Empires: gizlilik ve hesap silme</h1><p>FK Game. Çevrim içi kullanıcı takma adı, rastgele hesap kimliği, kimlik doğrulaması için anahtarın özeti, oyun ilerlemesi, oyuncu etkileşimleri ve gerektiğinde güvenlik bildirimleri sunucuda tutulur. Takma ad ve sıralama diğer oyunculara gösterilebilir. Çevrim dışı kayıt telefonda kalır. Hesap silindiğinde ilişkili sunucu kaydı kaldırılır. Sahipliği belirsiz eski kayıtlar otomatik olarak başka bir kişiye atfedilmez; hesap geçici olarak kilitlenir ve doğrulanmış inceleme sonrası silme tamamlanır. Ortak dünyanın oyun bütünlüğü için kişisel olmayan anonim geçmiş tutulabilir. İletişim: fatihkoc7@gmail.com.</p><p>Uygulamada Ayarlar → Çevrim içi hesabımı sil. Uygulama kurulu değilse daha önce Ayarlar'da gördüğün hesap kimliği ve gizli anahtarı burada kullan. Bilgin yoksa destekle iletişime geç; doğrulama gereklidir. Hiçbir anahtarı destek e-postasıyla gönderme.</p><form id="f"><label>Hesap kimliği <input required id="i" autocomplete="off"></label><br><label>Gizli anahtar <input required id="k" type="password" autocomplete="off"></label><br><label><input id="c" type="checkbox" required> Kalıcı silmeyi istiyorum</label><button>Hesabımı sil</button></form><p id="r" role="status"></p><script>document.getElementById('f').onsubmit=async e=>{e.preventDefault();const r=document.getElementById('r'),i=document.getElementById('i'),k=document.getElementById('k');try{const v=await fetch('/api/v2/hesapsil',{method:'POST',headers:{'Content-Type':'application/json','X-Oyuncu':i.value.trim()+':'+k.value.trim()},body:'{}',cache:'no-store'});r.textContent=v.ok?'Hesap silindi.':v.status===409?'Eski kayıtların sahipliği inceleniyor. Hesap geçici olarak kilitlendi; daha sonra tekrar deneyin veya destekle iletişime geçin.':'Kimlik doğrulanamadı veya işlem tamamlanamadı. Tekrar deneyin ya da destekle iletişime geçin.';if(v.ok){i.value='';k.value='';}}catch{r.textContent='Bağlantı hatası; tekrar deneyin.';}};</script></body></html>`;
function policyPage(){return new Response(POLICY_HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'"}})}
export default {
  async fetch(req, env, ctx){
    const url = new URL(req.url); if(req.method==="GET"&&url.pathname==="/moderasyon")return modPage(); if(req.method==="GET" && ["/gizlilik","/hesap-sil"].includes(url.pathname))return policyPage(); if (!(url.pathname+"/").startsWith("/api/v2/")) return legacyGuard(req,env,ctx,url);
    if (req.method === "OPTIONS") return new Response(null, {headers:CORS});
    try { return await yeni(req, env, url); } catch (e) { console.error(e && e.stack || e); return json({hata:"Sunucuda bir sorun oldu, tekrar dene"}, 500); }
  }
};
