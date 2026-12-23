// Dünya kurallarının hızlı denetimi: node test/kurallar.js
global.window = global; const M = require("../www/js/mantik.js"); require("../www/js/cihan.js"); let n = 0;
const de = (a, m) => { n++; if (!a) { console.error("HATA: "+m); process.exitCode = 1; } };
const o = {id:"yerel", ad:"Deneme"};
for (const sid of ["s1","s4","s5","s10"]) {
  const d = M.dunyaKur(sid, Date.now()), D = Object.values(d.devletler).filter(x=>M.devletIlleri(d,x.id).length>2)[0];
  de(M.eylem(d,o,{tur:"sec",kim:D.hukumdar},Date.now()).ok, "hükümdar seçilemedi"); const k = d.karakterler[D.hukumdar], il = M.devletIlleri(d,D.id)[1];
  // imar
  const g0 = M.gelir(d,il), kale0 = d.iller[il].kale; D.hazine = 1e6; k.emir = 8;
  for (const y of ["carsi","kisla","sur"]) { const h = D.hazine, r = M.eylem(d,o,{tur:"imar",il,yapi:y},Date.now()); de(r.ok, "imar "+y+": "+r.mesaj); de(D.hazine < h, "imar bedelsiz"); }
  de(M.gelir(d,il) > g0*1.19, "çarşı geliri artırmadı"); de(d.iller[il].kale === kale0+1 || kale0 >= 12, "sur yükselmedi"); de(d.iller[il].yapi.kisla === 1, "kışla yapılmadı");
  k.emir = 40; for (let i=0;i<9;i++) M.eylem(d,o,{tur:"imar",il,yapi:"carsi"},Date.now()); de(d.iller[il].yapi.carsi === 5, "çarşı sınırı aşıldı");
  D.hazine = 0; k.emir = 8; de(!M.eylem(d,o,{tur:"imar",il,yapi:"kisla"},Date.now()).ok && k.emir === 8, "parasız imar oldu");
  const yab = Object.values(d.devletler).find(x=>x.id!==D.id && M.devletIlleri(d,x.id).length); de(!M.eylem(d,o,{tur:"imar",il:M.devletIlleri(d,yab.id)[0],yapi:"sur"},Date.now()).ok, "yabancı vilayette imar oldu");
  // elçi
  D.hazine = 1e5; k.emir = 500; for (let i=0;i<8;i++) M.eylem(d,o,{tur:"elci",dev:yab.id,is:"hediye"},Date.now()); de(D.dost[yab.id] > 60, "dostluk artmadı");
  let ok = 0; for (let i=0;i<60&&!ok;i++) { M.eylem(d,o,{tur:"elci",dev:yab.id,is:"ittifak"},Date.now()); ok = D.ittifak[yab.id] > d.ay; } de(ok, "ittifak kurulamadı"); de(!M.eylem(d,o,{tur:"elci",dev:yab.id,is:"harac"},Date.now()).ok, "müttefikten haraç alındı");
  const zay = Object.values(d.devletler).find(x=>x.id!==D.id&&x.id!==yab.id&&M.devletIlleri(d,x.id).length); D.ordu = 1; de(!M.eylem(d,o,{tur:"elci",dev:zay.id,is:"harac"},Date.now()).ok, "zayıf orduyla haraç alındı"); D.ordu = 900000; zay.hazine = 9000; ok = 0; for (let i=0;i<30&&!ok;i++) { const r = M.eylem(d,o,{tur:"elci",dev:zay.id,is:"harac"},Date.now()); ok = /boyun/.test(r.mesaj); } de(ok, "haraç gelmedi");
  // yirmi yıl akıt: dünya bozulmasın
  for (let i=0;i<240;i++) M.birAy(d); for (const x of Object.values(d.devletler)) de(Number.isFinite(x.hazine)&&Number.isFinite(x.ordu)&&x.ordu>=0, x.ad+" sayıları bozuk"); de(JSON.stringify(d).length < 1.6e6, "kayıt çok büyüdü: "+JSON.stringify(d).length);
}
// çevrim içi zaman: yıl sıçramaz, günde 3 yıl geçer, emir on dakikada bir dolar
{ const t = 1e12, d = M.dunyaKur("s5", t); M.ilerlet(d, t+25*M.AY_MS); const yil = M.tarih(d), kisi = Object.keys(d.karakterler).join(), ay = d.ay; M.eylem(d, {id:"o1",ad:"x"}, {tur:"sec",kim:d.devletler.osmanli.hukumdar}, t); const k = M.oyuncuKarakteri(d,"o1"); k.emir = 0; k.dogum = 1440;
  M.yavaslat(d, 4); const g = JSON.parse(JSON.stringify(d)); de(M.tarih(g) === yil && Object.keys(g.karakterler).join() === kisi && M.oyuncuKarakteri(g,"o1").id === k.id, "yavaşlatma dünyayı değiştirdi"); de(M.ayKalan(g, g.tSon) === 4*M.AY_MS, "kalan süre yanlış");
  M.ilerlet(g, g.tSon+3*M.AY_MS+5); de(g.ay === ay && M.oyuncuKarakteri(g,"o1").emir === 3, "emir hızı değişti: "+M.oyuncuKarakteri(g,"o1").emir); de(M.ayKalan(g, g.tSon) === M.AY_MS, "son dilim yanlış"); M.yavaslat(g, 4); M.ilerlet(g, g.tSon+M.AY_MS); de(g.ay === ay+1 && (M.oyuncuKarakteri(g,"o1")||{emir:4}).emir === 4, "ay geçişinde emir iki kez doldu");
  const a0 = g.ay; M.ilerlet(g, g.tSon+864e5); de(g.ay-a0 === 36, "günde 3 yıl değil: "+(g.ay-a0)); const a1 = g.ay; M.ilerlet(g, g.tSon+3*864e5); de(g.ay-a1 === 108, "üç günde 9 yıl değil"); const e = M.dunyaKur("s1", t); M.ilerlet(e, t+864e5/2); de(e.ay === 72, "tek kişilik hız değişti"); }
console.log(n+" denetim bitti");
