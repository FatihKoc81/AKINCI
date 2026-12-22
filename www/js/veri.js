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

// Birlik kartları
const BIRLIK = {
  solak:   {ad:"Solak Mızrakçı", resim:"u_solak",   n:"s", cls:"inf", enerji:2, can:150, hasar:12, menzil:20,  hiz:19, bekle:1.0, karsi:{cav:2.4}, r:9,  yetenek:"Süvariye karşı mızrak duvarı (×2,4)."},
  yeniceri:{ad:"Yeniçeri",       resim:"u_yeniceri",n:"e", cls:"inf", enerji:3, can:200, hasar:17, menzil:20,  hiz:20, bekle:0.95,karsi:{cav:1.5,inf:1.2}, r:10, yetenek:"Kapıkulu askeri. Dayanıklı ve güçlü."},
  akinci:  {ad:"Akıncı Okçu",    resim:"u_akinci",  n:"s", cls:"rng", enerji:3, can:85,  hasar:13, menzil:118, hiz:34, bekle:1.15,karsi:{inf:1.8}, r:9,  okcu:1, yetenek:"Atlı okçu. Piyadeye ölümcül (×1,8)."},
  deli:    {ad:"Deli Süvari",    resim:"u_deli",    n:"d", cls:"cav", enerji:4, can:215, hasar:25, menzil:22,  hiz:52, bekle:1.0, karsi:{rng:2.3}, r:11, yetenek:"Kanatlı deliler. Okçuları dağıtır (×2,3)."},
  top:     {ad:"Şahi Topu",      resim:"u_top",     n:"d", cls:"sie", enerji:5, can:210, hasar:44, menzil:150, hiz:12, bekle:2.7, karsi:{inf:1.3,kale:2.2}, r:12, okcu:1, gulle:1, alan:16, yetenek:"Kale yıkar (×2,2). Gülle çevresine de vurur."},
  boru:    {ad:"Börü Akıncıları",resim:"u_boru",    n:"f", cls:"eli", enerji:6, can:330, hasar:31, menzil:22,  hiz:46, bekle:0.85,karsi:{}, r:12, yetenek:"Gök Börü'nün çocukları. Hızlı ve yıkıcı."}
};
// Güç kartları
const GUC = {
  sancak: {ad:"Sancak Emri",       resim:"g_sancak", n:"s", enerji:2, bekle:18, yetenek:"Otağ canını %10 onarır, birliklere kalkan verir."},
  mehter: {ad:"Mehter Hücumu",     resim:"g_mehter", n:"e", enerji:3, bekle:20, yetenek:"8 sn boyunca tüm birlikler +%40 saldırı ve hız."},
  ok:     {ad:"Ok Yağmuru",        resim:"g_ok",     n:"e", enerji:3, bekle:14, yetenek:"Seçili yoldaki düşmanlara ok yağdırır."},
  buyruk: {ad:"Hükümdar Buyruğu",  resim:"g_buyruk", n:"f", enerji:5, bekle:28, yetenek:"En güçlü 5 düşmana yıldırım iner, düşman kalesi sarsılır."}
};
// Kahramanlar (komutan kartları)
const KAHRAMAN = {
  osman:   {ad:"Osman Gazi",            resim:"p_osman",    sinif:"h", n:"e", yetenek:"Kuruluş Ruhu: otağ canı +%20.",              b:{otag:.2}},
  orhan:   {ad:"Orhan Gazi",            resim:"p_orhan",    sinif:"h", n:"e", yetenek:"Teşkilatçı: enerji dolumu +%12.",            b:{enerji:.12}},
  murad:   {ad:"Murad Hüdavendigâr",    resim:"p_murad",    sinif:"h", n:"d", yetenek:"Kosova: piyade canı +%25.",                  b:{infCan:.25}},
  yildirim:{ad:"Yıldırım Bayezid",      resim:"p_yildirim", sinif:"h", n:"d", yetenek:"Yıldırım: tüm birlikler +%18 hız.",          b:{hiz:.18}},
  fatih:   {ad:"Fatih Sultan Mehmed",   resim:"p_fatih",    sinif:"h", n:"f", yetenek:"Fetih: Şahi Topu 1 enerji ucuz, top hasarı +%30.", b:{top:1}},
  yavuz:   {ad:"Yavuz Sultan Selim",    resim:"p_yavuz",    sinif:"h", n:"f", yetenek:"Kılıç: tüm birliklerin saldırısı +%18.",     b:{hasar:.18}},
  kanuni:  {ad:"Kanuni Sultan Süleyman",resim:"p_kanuni",   sinif:"h", n:"f", yetenek:"Kanun: savaşa +3 enerjiyle başla, en çok +1.", b:{basEnerji:3,maxEnerji:1}},
  barbaros:{ad:"Barbaros Hayreddin",    resim:"p_barbaros", sinif:"k", n:"f", yetenek:"Deniz Kurdu: okçu ve top hasarı +%25.",      b:{okcu:.25}},
  oruc:    {ad:"Oruç Reis",             resim:"p_oruc",     sinif:"k", n:"d", yetenek:"Akdeniz Aslanı: süvari canı +%25.",          b:{cavCan:.25}},
  malkoc:  {ad:"Malkoçoğlu Bali Bey",   resim:"p_malkoc",   sinif:"k", n:"e", yetenek:"Akıncı Beyi: Akıncı ve Deli 1 enerji ucuz.",  b:{akinci:1}},
  mihal:   {ad:"Köse Mihal",            resim:"p_mihal",    sinif:"k", n:"s", yetenek:"Gazi: düşman kulesi %35 zayıf.",            b:{kule:.35}},
  mustafa: {ad:"Şehzade Mustafa",       resim:"p_mustafa",  sinif:"k", n:"d", yetenek:"Halkın Sevgilisi: zafer ödülü +%25, Deli +%20 hasar.", b:{odul:.25,deli:.2}},
  kemal:   {ad:"Kemal Reis",            resim:"p_kemal",    sinif:"k", n:"e", yetenek:"Kadırga: okçu menzili +20.",                b:{menzil:20}},
  edebali: {ad:"Şeyh Edebali",          resim:"p_edebali",  sinif:"b", n:"d", yetenek:"Bilgelik: güç kartı bekleme süresi -%30.",    b:{gucBekle:.3}},
  halil:   {ad:"Çandarlı Halil Paşa",   resim:"p_halil",    sinif:"b", n:"e", yetenek:"Vezir: zafer altını +%30.",                 b:{odul:.3}},
  piri:    {ad:"Piri Reis",             resim:"p_piri",     sinif:"b", n:"d", yetenek:"Haritacı: kendi kulen +%40 hasar.",         b:{bizKule:.4}}
};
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
function carpanlar(){
  const b = P.bina, h = KAHRAMAN[P.deste.kahraman] || KAHRAMAN.osman, hb = h.b, hs = (P.kartlar[P.deste.kahraman]||{sv:1}).sv;
  return {can:1+(b.kisla-1)*.04, hasar:1+(b.atolye-1)*.04, otag:1+(b.karargah-1)*.06 + (hb.otag||0) + (hs-1)*.03,
    maxEnerji:10 + Math.floor(b.saray/3) + (hb.maxEnerji||0), basEnerji:4 + (hb.basEnerji||0), enerjiHiz:1 + (hb.enerji||0),
    altin:1+(b.hazine-1)*.08 + (hb.odul||0), gelistirIndirim:1-(b.akademi-1)*.05, h:hb};
}
/* Kabartma simgeler (www/img/ui) */
function Sim(ad, stil){ return `<img class="sm" src="img/ui/i_${ad}.webp" alt=""${stil?` style="${stil}"`:""}>`; }
function Yildiz(dolu, toplam){ let s = ""; for (let i=0;i<Math.max(dolu,toplam||0);i++) s += i<dolu ? Sim("yildiz") : `<img class="sm bos_" src="img/ui/i_yildiz.webp" alt="">`; return s; }
