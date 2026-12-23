/* SALTANAT — oyun verileri ve oyuncu profili */
"use strict";
// Public builds start offline unless an operator configures a dedicated HTTPS server.
const SUNUCU_URL = (() => {
  const ayar = document.querySelector('meta[name="akinci-sunucu"]')?.content?.trim();
  if (!ayar) return "";
  try {
    const u = new URL(ayar);
    if (u.protocol === "https:" && !u.username && !u.password && u.pathname === "/" && !u.search && !u.hash) return u.origin;
  } catch (_) {}
  return "";
})();

const NADIR = {s:{ad:"Sıradan",renk:"#9aa3b5",y:1}, e:{ad:"Ender",renk:"#3d8fe0",y:2}, d:{ad:"Destansı",renk:"#a855f7",y:3}, f:{ad:"Efsanevi",renk:"#f2b33d",y:4}};

const SINIF = {h:"Hükümdarlar", k:"Komutanlar", b:"Bilginler"};

const SEVIYE_KOPYA = [0,2,4,8,12,20,30,50,80,120];
const SEVIYE_ALTIN = [0,100,250,500,900,1500,2500,4000,6000,9000];
const MAX_SEVIYE = 10;

// Sefer aşamaları (sefer haritası)
const SEFER = [
  {ad:"Koyunhisar",yil:1302,dusman:"Bizans Ordusu",renk:"#7a3fa8",x:46.8,y:58.3,can:600,guc:1.0,deniz:0,anlat:"Osman Bey'in akıncıları Bizans tekfurlarının birleşik ordusunu karşılıyor."},
  {ad:"Bursa",yil:1326,dusman:"Bursa Tekfuru",renk:"#7a3fa8",x:37.6,y:60.9,can:700,guc:1.1,kale:1,anlat:"Yıllardır süren kuşatma bitiyor; Orhan Gazi şehre giriyor."},
  {ad:"Sırpsındığı",yil:1364,dusman:"Haçlı Birliği",renk:"#3a6fb0",x:31.5,y:44.2,can:780,guc:1.2,anlat:"Gece baskınıyla Haçlılar Meriç kıyısında dağılıyor."},
  {ad:"Kosova",yil:1389,dusman:"Sırp İttifakı",renk:"#3a6fb0",x:16.8,y:42.2,can:860,guc:1.3,anlat:"Murad Hüdavendigâr Balkanların kaderini Kosova Ovası'nda çiziyor."},
  {ad:"Niğbolu",arazi:"kar",yil:1396,dusman:"Haçlı Ordusu",renk:"#c8ccd6",x:24.8,y:33.5,can:950,guc:1.42,anlat:"Avrupa'nın şövalyeleri Yıldırım'a karşı Tuna kıyısında."},
  {ad:"Varna",arazi:"kar",yil:1444,dusman:"Macar-Haçlı Ordusu",renk:"#5b8a2a",x:35.6,y:34.8,can:1050,guc:1.55,anlat:"II. Murad, ahdi bozan Haçlılara Karadeniz kıyısında karşı koyuyor."},
  {ad:"İstanbul",yil:1453,dusman:"Bizans Surları",renk:"#7a3fa8",x:41.2,y:48.2,can:1400,guc:1.7,kale:1,anlat:"Şahi toplar Theodosius surlarını dövüyor. Bir çağ kapanıyor.",etkinlik:1},
  {ad:"Belgrad",yil:1521,dusman:"Macar Kalesi",renk:"#5b8a2a",x:14.8,y:26.4,can:1300,guc:1.82,kale:1,anlat:"Kanuni'nin ilk seferi: Macaristan'ın kilidi Belgrad."},
  {ad:"Çaldıran",arazi:"col",yil:1514,dusman:"Safevî Kızılbaşları",renk:"#1f9a8a",x:84.5,y:62.3,can:1250,guc:1.95,anlat:"Yavuz'un topları Şah İsmail'in süvarilerini karşılıyor."},
  {ad:"Mercidabık",arazi:"col",yil:1516,dusman:"Memlük Ordusu",renk:"#cf9a2a",x:65,y:78.4,can:1300,guc:2.1,anlat:"Halep ovasında Memlük saltanatının sonu başlıyor."},
  {ad:"Mohaç",yil:1526,dusman:"Macar Krallığı",renk:"#5b8a2a",x:11,y:12.7,can:1400,guc:2.25,anlat:"İki saatte bir krallık yıkılıyor."},
  {ad:"Preveze",yil:1538,dusman:"Haçlı Donanması",renk:"#2f6fae",x:16,y:65.6,can:1550,guc:2.45,deniz:1,anlat:"Barbaros, Andrea Doria'nın donanmasını Akdeniz'de karşılıyor."}
];

// Başkent binaları
const BINA = {
  kisla:   {ad:"Kışla",   x:22,y:40, ac:"Birlik canı +%4 / seviye"},
  saray:   {ad:"Saray",   x:50,y:30, ac:"En çok enerji +1 (3., 6., 9. seviyede)"},
  atolye:  {ad:"Atölye",  x:79,y:40, ac:"Birlik saldırısı +%4 / seviye"},
  karargah:{ad:"Karargâh",x:24,y:62, ac:"Otağ canı +%6 / seviye"},
  hazine:  {ad:"Hazine",  x:50,y:66, ac:"Savaş altını +%8 / seviye"},
  akademi: {ad:"Akademi", x:78,y:62, ac:"Kart geliştirme %5 ucuz / seviye"}
};
function binaFiyat(sv){ return {altin:600*sv*sv, elmas:sv>=3?20*sv:0}; }

const GOREV = {
  gunluk:[{id:"g_zafer",ad:"3 savaş kazan",hedef:3,altin:500,elmas:30},{id:"g_gelistir",ad:"2 kart geliştir",hedef:2,altin:800,elmas:40},{id:"g_sandik",ad:"Pazar'dan 1 sandık aç",hedef:1,altin:500,elmas:30},{id:"g_saltanat",ad:"Saltanat dünyasında 3 emir ver",hedef:3,altin:600,elmas:40}],
  haftalik:[{id:"h_zafer",ad:"15 savaş kazan",hedef:15,altin:3000,elmas:150},{id:"h_sefer",ad:"3 sefer aşaması geç",hedef:3,altin:2500,elmas:120},{id:"h_bina",ad:"Başkentte 2 bina yükselt",hedef:2,altin:2000,elmas:100}],
  basarim:[{id:"b_ilk",ad:"İlk zaferini kazan",hedef:1,altin:500,elmas:50},{id:"b_istanbul",ad:"İstanbul'u fethet",hedef:1,altin:5000,elmas:300},{id:"b_kahraman",ad:"8 kahraman topla",hedef:8,altin:3000,elmas:200},{id:"b_yildiz",ad:"Seferde 30 yıldız topla",hedef:30,altin:8000,elmas:500},{id:"b_seviye",ad:"Bir kartı 6. seviyeye çıkar",hedef:1,altin:4000,elmas:250}]
};
const SANDIK = [
  {id:"osmanli",ad:"Osmanlı Sandığı",fiyat:{altin:1200},kart:6,sans:{s:.62,e:.3,d:.07,f:.01},renk:"#3d8fe0"},
  {id:"efsane",ad:"Efsane Sandık",fiyat:{elmas:180},kart:14,sans:{s:.3,e:.38,d:.22,f:.1},renk:"#f2b33d"},
  {id:"kahraman",ad:"Kahraman Paketi",fiyat:{elmas:260},kart:8,kahraman:1,sans:{s:.2,e:.4,d:.28,f:.12},renk:"#c0262d"}
];
const GIRIS_ODUL = [{altin:300},{elmas:20},{altin:600},{kart:"osmanli"},{elmas:50},{altin:1500},{kart:"efsane"}];

/* ---------------- PROFİL ---------------- */
const PKEY = "saltanat_profil_v1";
function yeniProfil(){
  const kartlar = {}; ["solak","yeniceri","akinci","deli"].forEach(k=>kartlar[k]={sv:1,kopya:0}); ["sancak","ok"].forEach(k=>kartlar[k]={sv:1,kopya:0}); ["osman","mihal"].forEach(k=>kartlar[k]={sv:1,kopya:0});
  return {v:1, ad:"", altin:1500, elmas:120, xp:0, kartlar, deste:{birlik:["solak","yeniceri","akinci","deli"],guc:["sancak","ok"],kahraman:"osman"},
    yildiz:[], bina:{kisla:1,saray:1,atolye:1,karargah:1,hazine:1,akademi:1}, gorev:{gun:"",hafta:"",ilerle:{},alindi:{}}, giris:{gun:"",seri:0,alindi:-1},
    ayar:{ses:true,muzik:true}, oyuncu:null, sonSunucu:null, zafer:0};
}
let P = (function(){ try { const p = JSON.parse(localStorage.getItem(PKEY)); if (p && p.v===1) { const y = yeniProfil(); for (const k in y) if (p[k]===undefined) p[k]=y[k]; return p; } } catch(e){} return yeniProfil(); })();
function kaydet(){ try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch(e){} }
function kartTanim(id){ return BIRLIK[id] || GUC[id] || KAHRAMAN[id]; }
function kartTur(id){ return BIRLIK[id] ? "birlik" : GUC[id] ? "guc" : "kahraman"; }
function seviye(){ return 1 + Math.floor(Math.sqrt(P.xp/60)); }
function gucPuani(){ let g = 0; for (const k in P.kartlar) g += P.kartlar[k].sv * (NADIR[kartTanim(k).n].y) * 40; for (const b in P.bina) g += P.bina[b]*120; g += P.yildiz.reduce((t,y)=>t+(y||0),0)*60; return g; }
function bugun(){ const d = new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
function buHafta(){ const d = new Date(); const j = new Date(d.getFullYear(),0,1); return d.getFullYear()+"-H"+Math.ceil(((d-j)/864e5 + j.getDay()+1)/7); }
function gorevSifirla(){
  const g = P.gorev; if (g.gun !== bugun()) { g.gun = bugun(); GOREV.gunluk.forEach(x=>{ g.ilerle[x.id]=0; delete g.alindi[x.id]; }); }
  if (g.hafta !== buHafta()) { g.hafta = buHafta(); GOREV.haftalik.forEach(x=>{ g.ilerle[x.id]=0; delete g.alindi[x.id]; }); }
}
function gorevArt(id, n){ gorevSifirla(); P.gorev.ilerle[id] = (P.gorev.ilerle[id]||0) + (n||1); }
function gorevAyarla(id, v){ P.gorev.ilerle[id] = Math.max(P.gorev.ilerle[id]||0, v); }
const carpanlar = () => Motor.carpan(Motor.ordu(P));   // hesap motor.js içinde: sunucu da aynısını kullanır
/* Kabartma simgeler (www/img/ui) */
function Sim(ad, stil){ return `<img class="sm" src="img/ui/i_${ad}.webp" alt=""${stil?` style="${stil}"`:""}>`; }
function Yildiz(dolu, toplam){ let s = ""; for (let i=0;i<Math.max(dolu,toplam||0);i++) s += i<dolu ? Sim("yildiz") : `<img class="sm bos_" src="img/ui/i_yildiz.webp" alt="">`; return s; }
