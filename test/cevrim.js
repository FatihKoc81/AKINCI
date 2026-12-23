// Çevrim içi sunucuyu iki ayrı oyuncuyla uçtan uca dener: node test/cevrim.js http://localhost:8787
const {Motor} = require("../www/js/motor.js"); require("../www/js/mantik.js"); require("../www/js/cihan.js"); const M = globalThis.Mantik;
const U = process.argv[2]||"http://localhost:8787"; let n = 0, sayac = 0; const sure = [], bek = ms=>new Promise(r=>setTimeout(r,ms));
const de = (a,m)=>{ n++; if (!a) { console.error("HATA: "+m); process.exitCode = 1; } };
async function ist(yol, o, g){ const t = performance.now(); sayac++; const r = await fetch(U+yol, {method:g?"POST":"GET", headers:{"Content-Type":"application/json", ...(o?{"X-Oyuncu":o.id+":"+o.anahtar}:{})}, body:g?(typeof g==="string"?g:JSON.stringify(g)):undefined}); const j = await r.json(); sure.push(performance.now()-t); return {s:r.status, ...j}; }
const kayit = async ad=>{ const j = await ist("/api/v2/kayit", null, {ad}); de(j.s===200&&j.anahtar, "kayıt "+ad+" "+JSON.stringify(j)); return j; };
const dunya = async (o,s)=>{ const j = await ist("/api/v2/dunya?s="+s, o); de(j.s===200, "dünya "+s+" "+(j.hata||"")); const d = j.dunya ? M.birlestir(j.dunya, j.ozel) : null; if (d) d.v = j.v; return d; };
const emir = async (o,s,e)=>{ const j = await ist("/api/v2/emir", o, {s, e}); if (!j.dunya) return {sonuc:{ok:false, mesaj:j.hata}, s:j.s}; const d = M.birlestir(j.dunya, j.ozel); d.v = j.v; return {sonuc:j.sonuc, d, s:j.s}; };
// savaşı telefondaki gibi oynar (kazandıran bir hamle dizisi arar), sonra 2 kat hızda oynanmış kadar gerçek süre bekler
async function oyna(sv){ const t0 = Date.now(); let G; for (let i=0;i<60;i++) { G = Motor.kur(sv.ayar, sv.ordum, sv.tohum); let y = 0; const D = G.ord.deste, ara = 1+Math.random()*3; while (!G.bitti) { if ((y+=Motor.ADIM)>.5) { y = 0; const yol = i%2 ? Math.floor(G.t/40)%3 : 1; if (Math.random()<.3) Motor.guc(G, D.guc[Math.random()*2|0], yol); if (G.enerji>ara+2) Motor.cikar(G, D.birlik[Math.random()*D.birlik.length|0], Math.random()<.75?yol:Math.random()*3|0); } Motor.adim(G); } if (G.zafer) break; }
  await bek(Math.max(0, G.t*500 - (Date.now()-t0) + 200)); return G; }
(async()=>{
  const ek = Date.now()%100000, a = await kayit("Ali"+ek), b = await kayit("Zeynep"+ek); de(a.id!==b.id, "aynı kimlik");
  // iki oyuncu aynı dünyada birbirini görür
  let d = await dunya(a,"s2"); const huk = d.devletler.osmanli.hukumdar, kim = d.karakterler[huk]; let r = await emir(a,"s2",{tur:"sec", kim:huk}); 
  if (r.sonuc.ok) { de(r.d.benim===huk && r.d.karakterler[huk].oyuncu.ad===a.ad, "karakter seçilemedi"); let q = await emir(b,"s2",{tur:"sec", kim:huk}); de(!q.sonuc.ok && /oynanıyor/.test(q.sonuc.mesaj), "aynı karakter iki kişiye verildi: "+q.sonuc.mesaj); } else console.log("  (karakter dolu: "+r.sonuc.mesaj+")");
  let db = await dunya(b,"s2"); de(r.d && db.karakterler[huk].oyuncu.ad===a.ad, "ikinci oyuncu birinciyi görmüyor"); de(!JSON.stringify(db).includes(a.id), "başka oyuncunun kimliği sızıyor"); de(db.benim===null, "ikinci oyuncuya karakter verilmiş");
  // dünyalar ayrı
  const d5 = await dunya(b,"s5"); de(!Object.values(d5.karakterler).some(k=>k.oyuncu&&k.oyuncu.ad===a.ad), "bir dünyadaki seçim diğerine geçti");
  // b başka devlette kendi karakterini kurar
  const dv = Object.keys(db.devletler).find(x=>x!=="osmanli"&&M.devletIlleri(db,x).length>3); r = await emir(b,"s2",{tur:"kariyer", devlet:dv, rutbe:2, ad:"Deneme <b>Er", koken:"asker"}); de(r.sonuc.ok, "kariyer: "+r.sonuc.mesaj); const bk = r.d&&r.d.karakterler[r.d.benim]; de(bk&&bk.ad==="Deneme bEr"&&bk.rutbe===2, "karakter adı temizlenmedi: "+(bk&&bk.ad));
  r = await emir(b,"s2",{tur:"kariyer", devlet:dv, rutbe:5, ad:"İkinci"}); de(!r.sonuc.ok, "peş peşe karakter açıldı"); r = await emir(b,"s2",{tur:"hizmet", is:"calis"}); de(r.sonuc.ok, "çalış: "+r.sonuc.mesaj);
  const da = await dunya(a,"s2"); de(da.karakterler[bk.id]&&da.karakterler[bk.id].oyuncu.ad===b.ad, "birinci oyuncu ikinciyi görmüyor");
  // değişmeyen dünya kısa cevap verir
  const ayni = await ist("/api/v2/dunya?s=s2&v="+da.v, a); de(ayni.ayni===1, "sürüm karşılaştırması çalışmıyor");
  // hile denemeleri
  de((await ist("/api/v2/dunya?s=s2", {id:a.id, anahtar:"0".repeat(32)})).s===401, "yanlış anahtar kabul edildi"); de((await ist("/api/v2/emir", null, {s:"s2",e:{tur:"arz"}})).s===401, "kimliksiz emir kabul edildi");
  de((await ist("/api/v2/dunya?s=__proto__", a)).s===404 && (await ist("/api/v2/dunya?s=fetih", a)).s===404, "olmayan dünya"); de((await ist("/api/v2/emir", a, "{bozuk")).s===400, "bozuk istek"); de((await ist("/api/v2/emir", a, JSON.stringify({s:"s2",e:{tur:"arz",is:"x".repeat(70000)}}))).s===400, "çok büyük istek");
  for (const e of [{tur:"sec",kim:"__proto__"},{tur:"himaye",kim:"constructor"},{tur:"himaye",kim:"__proto__"},{tur:"sefer",il:"toString"},{tur:"kariyer",devlet:"__proto__"},{tur:"elci",dev:"constructor",is:"hediye"},{tur:"imar",il:"__proto__",yapi:"sur"},{tur:"bekle",yerel:1},{tur:"sec",kim:{a:1}},null,[],{tur:5},{tur:"savasSonuc",zafer:true,kayip:0}]) { r = await emir(a,"s2",e); de(!r.sonuc.ok && r.s===200, "geçersiz emir kabul edildi: "+JSON.stringify(e)+" "+r.sonuc.mesaj); }
  // er sefer açamaz; birliğini yalnız kendisi görür (eski 1.5 sürümünün emirleri de aynı yoldan geçer)
  { const dd = await dunya(b,"s2"), ka = dd.karakterler[dd.benim], hh = M.seferHedefleri(Object.assign({yil:1300,ayBas:0},dd), ka); de(ka.birlik&&ka.birlik.kom&&ka.birlik.emir, "birlik gelmedi"); if (hh.length) { r = await emir(b,"s2",{tur:"sefer", il:hh[0]}); de(!r.sonuc.ok&&/hükümdar/.test(r.sonuc.mesaj)&&!r.sonuc.savas, "er sefer açtı: "+r.sonuc.mesaj); r = await emir(b,"s2",{tur:"seferArz", il:hh[0]}); de(!r.sonuc.ok, "er arz sundu"); } r = await emir(b,"s2",{tur:"birlik", is:"yakin", no:1}); de(r.sonuc.ok, "birlik hamlesi: "+r.sonuc.mesaj); r = await emir(b,"s2",{tur:"birlik", is:"yakin", no:"__proto__"}); de(typeof r.sonuc.mesaj==="string", "bozuk birlik isteği"); const gd = await dunya(a,"s2"); de(gd.karakterler[ka.id]&&!gd.karakterler[ka.id].birlik, "başkasının birliği görünüyor"); }
  r = await emir(b,"s2",{tur:"idam", kim:huk}); de(!r.sonuc.ok, "yetkisiz idam"); r = await emir(b,"s2",{tur:"bagimsizlik", ad:"Orospu Beyliği"}); de(!r.sonuc.ok&&/ad/.test(r.sonuc.mesaj), "kötü ad"); de((await ist("/api/v2/kayit", null, {ad:"SiKt1r"})).s===400, "kötü oyuncu adı");
  de((await ist("/api/v2/dunya?s=s2", a)).s===200, "dünya bozuldu");
  // savaş: sonucu sunucu kendisi hesaplar
  const ordu = {deste:{birlik:["solak","yeniceri","deli","top"],guc:["ok","buyruk"],kahraman:"fatih"}, kartlar:Object.fromEntries(["solak","yeniceri","deli","top","ok","buyruk","fatih"].map(k=>[k,{sv:999}])), bina:{kisla:99,saray:99,atolye:99,karargah:99}};
  d = await dunya(a,"s2"); if (d.benim) { const hed = M.seferHedefleri(Object.assign({yil:1451,ayBas:0},d), d.karakterler[d.benim]).sort((x,y)=>d.iller[x].kale-d.iller[y].kale||d.devletler[d.iller[x].sahip].ordu-d.devletler[d.iller[y].sahip].ordu); let il = hed[0];
    r = await emir(a,"s2",{tur:"sefer", il, ordu}); de(r.sonuc.savas&&r.sonuc.savas.ordum.kartlar.solak.sv===10, "sefer açılamadı: "+r.sonuc.mesaj); let s2 = await emir(a,"s2",{tur:"savasSonuc", zafer:true, kayip:0, log:[]}); de(!s2.sonuc.zafer&&s2.d.iller[il].sahip!=="osmanli", "oynanmadan zafer sayıldı");
    r = await emir(a,"s2",{tur:"sefer", il, ordu}); de(r.sonuc.savas, "ikinci sefer: "+r.sonuc.mesaj); const G = await oyna(r.sonuc.savas); console.log(`  savaş: ${G.zafer?"zafer":"yenilgi"}, ${G.t.toFixed(0)} sn, ${G.log.length} hamle, kale ${r.sonuc.savas.kale}`);
    db = await dunya(b,"s2"); de(!db.karakterler[huk].sefer, "başkasının süren savaşı görünüyor"); s2 = await emir(a,"s2",{tur:"savasSonuc", zafer:!G.zafer, kayip:0, log:G.log}); de(s2.sonuc.zafer===G.zafer, "sunucu farklı sonuç buldu: "+s2.sonuc.mesaj); de(G.zafer===(s2.d.iller[il].sahip==="osmanli"), "fetih işlenmedi: "+s2.sonuc.mesaj);
    db = await dunya(b,"s2"); de(db.iller[il].sahip===s2.d.iller[il].sahip && (await dunya(b,"s3")).iller[il].sahip!=="osmanli", "fetih yalnız bu dünyada olmalı"); if (G.zafer) { await bek(400); const sr = await ist("/api/v2/siralama?t=fetih", a); de(sr.liste.some(x=>x.ben&&x.fetih===1), "sıralamada yok"); } }
  // aynı anda çok istek: hiçbir emir kaybolmaz ya da iki kez sayılmaz
  d = await dunya(b,"s2"); const e0 = d.karakterler[d.benim].emir, hep = await Promise.all(Array.from({length:12},()=>emir(b,"s2",{tur:"hizmet",is:"talim"}))); de(hep.filter(x=>x.sonuc.ok).length===e0, `eşzamanlı emir: ${hep.filter(x=>x.sonuc.ok).length}/${e0}`);
  const l = await ist("/api/v2/sunucular"); de(l.liste.length===10 && l.liste.find(x=>x.id==="s2").oyuncu>=1, "sunucu listesi"); 
  // eski üç dünya eski adreslerinde
  const es = await ist("/api/sunucular"); de(es.liste && es.liste.some(x=>x.id==="fetih"), "eski dünyalar");
  // hız sınırı ve hesap silme
  const cok = await Promise.all(Array.from({length:95},()=>ist("/api/v2/dunya?s=s9&v=x", b).then(x=>x.s))); de(cok.includes(429), "hız sınırı"); 
  for (const o of [a,b]) de((await ist("/api/v2/hesapsil", o, {s:["s2"]})).ok, "hesap silinemedi"); const c = await kayit("Son"+ek); d = await dunya(c,"s2"); de(!Object.values(d.karakterler).some(k=>k.oyuncu&&(k.oyuncu.ad===a.ad||k.oyuncu.ad===b.ad)), "silinen hesap dünyada kaldı"); await ist("/api/v2/hesapsil", c, {s:[]});
  sure.sort((x,y)=>x-y); console.log(`${n} denetim, ${sayac} istek, ortanca ${sure[sure.length>>1].toFixed(0)} ms, %95 ${sure[sure.length*.95|0].toFixed(0)} ms`);
})().catch(e=>{ console.error(e); process.exit(1); });
