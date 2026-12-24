/* SALTANAT — ortak dünya mantığı (istemci + Cloudflare sunucusu aynı dosyayı kullanır) */
(function (kok) {
"use strict";
const AY_MS = 10 * 60 * 1000;          // 10 gerçek dakikada 1 emir dolar ve 1 oyun ayı geçer; çevrim içi dünyada d.yavas kadar dilim 1 ay eder
const EMIR_MAX = 8;
const AYLAR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];

const ILLER = {
  budin:{ad:"Budin",x:7,y:5,gelir:14,kale:6}, belgrad:{ad:"Belgrad",x:8,y:13,gelir:12,kale:8}, eflak:{ad:"Eflak",x:20,y:17,gelir:10,kale:4},
  kirim:{ad:"Kırım",x:44,y:11,gelir:9,kale:4}, kefe:{ad:"Kefe",x:53,y:13,gelir:12,kale:5,deniz:1}, sofya:{ad:"Sofya",x:11,y:22,gelir:9,kale:4},
  edirne:{ad:"Edirne",x:16,y:29,gelir:15,kale:6}, selanik:{ad:"Selanik",x:8,y:37,gelir:13,kale:5,deniz:1}, mora:{ad:"Mora",x:4,y:47,gelir:9,kale:5,deniz:1},
  gelibolu:{ad:"Gelibolu",x:18,y:36,gelir:8,kale:5,deniz:1}, istanbul:{ad:"Konstantiniyye",x:27,y:32,gelir:30,kale:12,deniz:1}, bursa:{ad:"Bursa",x:24,y:39,gelir:16,kale:6},
  karesi:{ad:"Karesi",x:17,y:42,gelir:8,kale:3}, sogut:{ad:"Söğüt",x:32,y:39,gelir:5,kale:2}, germiyan:{ad:"Germiyan",x:29,y:46,gelir:9,kale:4},
  aydin:{ad:"Aydın",x:15,y:49,gelir:10,kale:4,deniz:1}, teke:{ad:"Teke",x:33,y:55,gelir:8,kale:3,deniz:1}, karaman:{ad:"Karaman",x:43,y:50,gelir:12,kale:6},
  ankara:{ad:"Ankara",x:46,y:42,gelir:10,kale:5}, kastamonu:{ad:"Kastamonu",x:46,y:34,gelir:9,kale:4}, amasya:{ad:"Amasya",x:57,y:37,gelir:10,kale:5},
  trabzon:{ad:"Trabzon",x:72,y:33,gelir:12,kale:7,deniz:1}, erzurum:{ad:"Erzurum",x:78,y:41,gelir:8,kale:6}, diyarbakir:{ad:"Diyarbakır",x:74,y:49,gelir:11,kale:7},
  tebriz:{ad:"Tebriz",x:90,y:44,gelir:16,kale:6}, bagdat:{ad:"Bağdat",x:88,y:62,gelir:18,kale:7}, halep:{ad:"Halep",x:63,y:55,gelir:15,kale:7},
  sam:{ad:"Şam",x:68,y:67,gelir:16,kale:7}, kudus:{ad:"Kudüs",x:63,y:76,gelir:10,kale:6}, kahire:{ad:"Kahire",x:40,y:86,gelir:28,kale:9},
  rodos:{ad:"Rodos",x:22,y:57,gelir:8,kale:11,deniz:1}, kibris:{ad:"Kıbrıs",x:50,y:62,gelir:11,kale:6,deniz:1}
};
// komşuluk: yakınlık + deniz bağı
function komsular(id) {
  const a = ILLER[id], r = [];
  for (const k in ILLER) { if (k === id) continue; const b = ILLER[k];
    const d = Math.hypot(a.x - b.x, (a.y - b.y) * 1.78);
    if (d < 21 || (a.deniz && b.deniz && d < 34)) r.push(k); }
  return r;
}
const KOMSU = {}; for (const k in ILLER) KOMSU[k] = komsular(k);

const OKYANUS = {};           // 1492'den sonra açılan deniz yolları (cihan.js doldurur)
function sinir(d, il){ const o = OKYANUS[il]; return o && yil(d) >= 1492 ? (KOMSU[il]||[]).concat(o) : (KOMSU[il]||[]); }
const DEVLET_TANIM = {
  osmanli:{ad:"Osmanlı",renk:"#c0262d",din:"m",unvan:"Sultan"}, bizans:{ad:"Bizans",renk:"#7a3fa8",din:"h",unvan:"İmparator"},
  karesi:{ad:"Karesioğulları",renk:"#3f8f7a",din:"m",unvan:"Bey"}, germiyan:{ad:"Germiyanoğulları",renk:"#a0784a",din:"m",unvan:"Bey"},
  karaman:{ad:"Karamanoğulları",renk:"#2e7d4f",din:"m",unvan:"Bey"}, candar:{ad:"Candaroğulları",renk:"#6a8a3a",din:"m",unvan:"Bey"},
  ilhanli:{ad:"İlhanlı",renk:"#3a5fa8",din:"m",unvan:"Han"}, trabzon:{ad:"Trabzon Rum",renk:"#9a5fc0",din:"h",unvan:"İmparator"},
  bulgar:{ad:"Bulgar Çarlığı",renk:"#4f8f3a",din:"h",unvan:"Çar"}, sirp:{ad:"Sırp Krallığı",renk:"#3a6fb0",din:"h",unvan:"Kral"},
  macar:{ad:"Macar Krallığı",renk:"#5b8a2a",din:"h",unvan:"Kral"}, eflak:{ad:"Eflak",renk:"#b08a2a",din:"h",unvan:"Voyvoda"},
  altinordu:{ad:"Altın Orda",renk:"#d4a017",din:"m",unvan:"Han"}, ceneviz:{ad:"Ceneviz",renk:"#c8ccd6",din:"h",unvan:"Konsül"},
  memluk:{ad:"Memlük",renk:"#cf9a2a",din:"m",unvan:"Sultan"}, kibris:{ad:"Kıbrıs Krallığı",renk:"#5a7fbf",din:"h",unvan:"Kral"},
  rodos:{ad:"Rodos Şövalyeleri",renk:"#e6e6ea",din:"h",unvan:"Üstat"}, akkoyunlu:{ad:"Akkoyunlu",renk:"#e0d8c0",din:"m",unvan:"Bey"},
  karakoyunlu:{ad:"Karakoyunlu",renk:"#3a3a3a",din:"m",unvan:"Bey"}, kirimhan:{ad:"Kırım Hanlığı",renk:"#2a9dc0",din:"m",unvan:"Han"},
  safevi:{ad:"Safevî",renk:"#1f9a8a",din:"m",unvan:"Şah"}, venedik:{ad:"Venedik",renk:"#2f6fae",din:"h",unvan:"Doç"}
};
const ISIM = {
  m:{e:["Mehmed","Ahmed","Mustafa","Murad","Bayezid","Selim","Korkut","Cem","Orhan","Süleyman","Alaeddin","Halil","Yusuf","Mahmud","Kasım","Ali","Hasan","Ömer"],
     k:["Fatma","Hatice","Ayşe","Şah","Gevherhan","Mihrimah","Hafsa","Selçuk","Hundi","Nefise","Hümaşah","Esmahan","Kamer","Gülruh","Ayşe Hafsa"]},
  h:{e:["Konstantinos","Mihail","Andronikos","Ioannes","Manuel","Lajos","Matyas","Stefan","Andreas","Georgios","Nikolaos"],
     k:["Maria","Helena","Anna","Eirene","Katalin","Theodora","Sofia","Zoe","Eudokia"]}
};

/* ---------------- SUNUCULAR ---------------- */
function K(id,ad,cins,dogum,devlet,gorev,o){ return Object.assign({id,ad,cins,dogum,devlet,gorev,olum:null,baba:null,anne:null,es:[],nufuz:40,sadakat:70,savas:5,siyaset:5,portre:null,oyuncu:null,emir:4,il:null,olay:null,sefer:null},o||{}); }
const SUNUCULAR = {
  kurulus:{ad:"Kuruluş Sunucusu",yil:1299,ay:6,aciklama:"Söğüt'te küçük bir uç beyliği. Bizans'ın kapısında bir cihan devletinin tohumu.",resim:"p_osman",
    iller:{osmanli:["sogut"],bizans:["istanbul","bursa","gelibolu","selanik","edirne","mora"],karesi:["karesi"],germiyan:["germiyan","aydin"],karaman:["karaman","teke"],candar:["kastamonu"],
      ilhanli:["ankara","amasya","erzurum","diyarbakir","tebriz","bagdat"],trabzon:["trabzon"],bulgar:["sofya"],sirp:["belgrad"],macar:["budin"],eflak:["eflak"],altinordu:["kirim"],ceneviz:["kefe"],
      memluk:["halep","sam","kudus","kahire"],kibris:["kibris"],rodos:["rodos"]},
    baskent:{osmanli:"sogut",bizans:"istanbul",germiyan:"germiyan",karaman:"karaman",ilhanli:"tebriz",memluk:"kahire"},
    ordu:{osmanli:4000,bizans:30000,ilhanli:60000,memluk:50000},
    kisiler:[
      K("osman","Osman Gazi","e",1258,"osmanli","hukumdar",{portre:"p_osman",savas:9,siyaset:8,nufuz:80}),
      K("malhun","Malhun Hatun","k",1265,"osmanli","hatun",{nufuz:50}),
      K("rabia","Rabia Bala Hatun","k",1270,"osmanli","hatun",{nufuz:45,baba:"edebali"}),
      K("orhan","Orhan","e",1281,"osmanli","sehzade",{portre:"p_orhan",savas:8,siyaset:8,nufuz:55,baba:"osman",anne:"malhun"}),
      K("alaeddin","Alaeddin","e",1285,"osmanli","sehzade",{savas:4,siyaset:9,nufuz:40,baba:"osman",anne:"rabia"}),
      K("edebali","Şeyh Edebali","e",1236,"osmanli","seyh",{portre:"p_edebali",savas:2,siyaset:10,nufuz:75}),
      K("mihal","Köse Mihal","e",1265,"osmanli","serasker",{portre:"p_mihal",savas:8,siyaset:6,nufuz:45}),
      K("turgut","Turgut Alp","e",1262,"osmanli","bey",{portre:"p_malkoc",savas:8,siyaset:4,nufuz:40}),
      K("karahalil","Çandarlı Kara Halil","e",1290,"osmanli","vezir",{portre:"p_halil",savas:4,siyaset:9,nufuz:35}),
      K("andronikos","II. Andronikos","e",1259,"bizans","hukumdar",{savas:4,siyaset:7,nufuz:70}),
      K("mihail","IX. Mihail","e",1277,"bizans","sehzade",{savas:5,siyaset:5,nufuz:50,baba:"andronikos"}),
      K("maria","Prenses Maria","k",1284,"bizans","prenses",{nufuz:30,baba:"andronikos"}),
      K("yakup","Yakup Bey","e",1270,"germiyan","hukumdar",{savas:6,siyaset:6,nufuz:60}),
      K("mahmudk","Mahmud Bey","e",1268,"karaman","hukumdar",{savas:7,siyaset:6,nufuz:60}),
      K("gazan","Gazan Han","e",1271,"ilhanli","hukumdar",{savas:8,siyaset:8,nufuz:75}),
      K("nasir","Nâsır Muhammed","e",1285,"memluk","hukumdar",{savas:6,siyaset:8,nufuz:70})
    ]},
  fetih:{ad:"Fetih Sunucusu",yil:1451,ay:2,aciklama:"Genç Sultan Mehmed tahtta. Konstantiniyye surlarının ardında bin yıllık bir imparatorluk son nefesini veriyor.",resim:"p_fatih",
    iller:{osmanli:["edirne","bursa","gelibolu","sogut","karesi","germiyan","aydin","teke","ankara","amasya","selanik","sofya"],bizans:["istanbul","mora"],karaman:["karaman"],candar:["kastamonu"],
      trabzon:["trabzon"],akkoyunlu:["diyarbakir","erzurum"],karakoyunlu:["tebriz","bagdat"],macar:["budin"],sirp:["belgrad"],eflak:["eflak"],kirimhan:["kirim"],ceneviz:["kefe"],
      memluk:["halep","sam","kudus","kahire"],kibris:["kibris"],rodos:["rodos"]},
    baskent:{osmanli:"edirne",bizans:"istanbul",memluk:"kahire",akkoyunlu:"diyarbakir",karakoyunlu:"tebriz"},
    ordu:{osmanli:80000,bizans:8000,macar:40000,memluk:50000,akkoyunlu:30000,karakoyunlu:30000},
    kisiler:[
      K("fatih","II. Mehmed","e",1432,"osmanli","hukumdar",{portre:"p_fatih",savas:9,siyaset:9,nufuz:70}),
      K("gulbahar","Gülbahar Hatun","k",1432,"osmanli","hatun",{nufuz:45}),
      K("mara","Mara Hatun","k",1418,"osmanli","hatun",{nufuz:55}),
      K("bayezid","Şehzade Bayezid","e",1447,"osmanli","sehzade",{portre:"p_yildirim",savas:5,siyaset:6,nufuz:35,baba:"fatih",anne:"gulbahar"}),
      K("halil","Çandarlı Halil Paşa","e",1399,"osmanli","sadrazam",{portre:"p_halil",savas:4,siyaset:9,nufuz:75,sadakat:45}),
      K("zaganos","Zağanos Paşa","e",1415,"osmanli","vezir",{portre:"p_mihal",savas:8,siyaset:6,nufuz:55,sadakat:90}),
      K("aksemseddin","Akşemseddin","e",1390,"osmanli","seyh",{portre:"p_edebali",savas:1,siyaset:9,nufuz:70}),
      K("baltaoglu","Baltaoğlu Süleyman","e",1410,"osmanli","kaptan",{portre:"p_kemal",savas:6,siyaset:4,nufuz:35}),
      K("turahan","Turahan Bey","e",1390,"osmanli","serasker",{portre:"p_malkoc",savas:9,siyaset:5,nufuz:50}),
      K("mahmudp","Mahmud Paşa","e",1420,"osmanli","vezir",{portre:"p_murad",savas:7,siyaset:8,nufuz:45}),
      K("konstantinos","XI. Konstantinos","e",1405,"bizans","hukumdar",{savas:7,siyaset:7,nufuz:65}),
      K("notaras","Lukas Notaras","e",1402,"bizans","sadrazam",{savas:4,siyaset:7,nufuz:55}),
      K("helena","Prenses Helena","k",1431,"bizans","prenses",{nufuz:30}),
      K("hunyadi","Hunyadi Yanoş","e",1407,"macar","hukumdar",{savas:9,siyaset:7,nufuz:75}),
      K("ibrahimk","İbrahim Bey","e",1410,"karaman","hukumdar",{savas:6,siyaset:6,nufuz:55}),
      K("uzunhasan","Uzun Hasan","e",1423,"akkoyunlu","hukumdar",{savas:9,siyaset:8,nufuz:70}),
      K("vlad","Vlad Drakula","e",1431,"eflak","hukumdar",{savas:8,siyaset:5,nufuz:50}),
      K("seldjuk","Selçuk Hatun","k",1436,"karaman","prenses",{nufuz:25})
    ]},
  muhtesem:{ad:"Muhteşem Yüzyıl Sunucusu",yil:1520,ay:9,aciklama:"Kanuni Sultan Süleyman tahta çıktı. Üç kıtada cihan hâkimiyeti, divanda bitmeyen entrikalar.",resim:"p_kanuni",
    iller:{osmanli:["istanbul","edirne","bursa","gelibolu","sogut","karesi","germiyan","aydin","teke","karaman","ankara","kastamonu","amasya","trabzon","diyarbakir","selanik","sofya","mora","eflak","halep","sam","kudus","kahire","kefe"],
      macar:["belgrad","budin"],safevi:["tebriz","bagdat","erzurum"],kirimhan:["kirim"],rodos:["rodos"],venedik:["kibris"]},
    baskent:{osmanli:"istanbul",safevi:"tebriz",macar:"budin"},
    ordu:{osmanli:150000,safevi:70000,macar:45000,rodos:7000},
    kisiler:[
      K("kanuni","Kanuni Süleyman","e",1494,"osmanli","hukumdar",{portre:"p_kanuni",savas:8,siyaset:10,nufuz:80}),
      K("hafsa","Hafsa Sultan","k",1479,"osmanli","valide",{nufuz:75}),
      K("mahidevran","Mahidevran Hatun","k",1500,"osmanli","hatun",{nufuz:50}),
      K("hurrem","Hürrem","k",1502,"osmanli","hatun",{nufuz:40,siyaset:9}),
      K("mustafa","Şehzade Mustafa","e",1515,"osmanli","sehzade",{portre:"p_mustafa",savas:7,siyaset:7,nufuz:45,baba:"kanuni",anne:"mahidevran"}),
      K("pirimehmed","Piri Mehmed Paşa","e",1465,"osmanli","sadrazam",{portre:"p_halil",savas:5,siyaset:8,nufuz:65}),
      K("ibrahim","Pargalı İbrahim","e",1495,"osmanli","vezir",{portre:"p_malkoc",savas:7,siyaset:9,nufuz:55,sadakat:90}),
      K("ayas","Ayas Paşa","e",1482,"osmanli","vezir",{portre:"p_murad",savas:7,siyaset:6,nufuz:45}),
      K("barbaros","Barbaros Hayreddin","e",1478,"osmanli","kaptan",{portre:"p_barbaros",savas:10,siyaset:7,nufuz:60}),
      K("pirireis","Piri Reis","e",1465,"osmanli","bey",{portre:"p_piri",savas:6,siyaset:6,nufuz:40}),
      K("rustem","Rüstem","e",1500,"osmanli","bey",{portre:"p_kemal",savas:5,siyaset:8,nufuz:30}),
      K("yavuzsah","Şah İsmail","e",1487,"safevi","hukumdar",{savas:8,siyaset:7,nufuz:70}),
      K("tahmasb","Şehzade Tahmasb","e",1514,"safevi","sehzade",{savas:5,siyaset:6,nufuz:40,baba:"yavuzsah"}),
      K("lajos","II. Lajos","e",1506,"macar","hukumdar",{savas:4,siyaset:4,nufuz:50}),
      K("villiers","Villiers de l'Isle-Adam","e",1464,"rodos","hukumdar",{savas:8,siyaset:6,nufuz:60}),
      K("mehmedgiray","Mehmed Giray","e",1465,"kirimhan","hukumdar",{savas:7,siyaset:6,nufuz:55})
    ]}
};
// Bu sunucuya özel portreler (Osmanlı'nın başka dönemleri için kullanılmayan resimler)
const EK_PORTRE = { kurulus:{}, fetih:{}, muhtesem:{} };

/* ---------------- KARİYER ---------------- */
const RUTBE = {
  m:["Köylü Çocuğu","Acemi Oğlan","Yeniçeri","Orta Çorbacısı","Yeniçeri Ağası","Sancakbeyi","Beylerbeyi","Vezir","Sadrazam"],
  h:["Köylü Çocuğu","Seyis","Piyade","Yüzbaşı","Muhafız Komutanı","Kont","Dük","Vezir","Başvezir"]
};
const ESIK = [15,30,50,80,120,170,230,300];          // bir sonraki rütbe için gereken itibar
const BASLA_KOLAY = [1,1.3,1.6,1.9,2.2,1.5];          // 5 = derebeyi             // üst rütbeden başlayanın yükselme kolaylığı
const BASLA_KREDI = [0,60,150,300,500,700];              // oyun içi kredi (elmas) bedeli
const BASLA_YAS = [14,16,19,24,30,32];
const YENI_RENK = ["#8e3b8a","#2f8a5f","#b5651d","#4b5fa8","#a33b3b","#3b8fa3","#7a7a2a","#c2477a","#5a3fa0","#2a6a4a"];
function rutbeler(D){ return (D && RUTBE[D.kul]) || RUTBE[D && D.din==="h" ? "h":"m"]; }
function rutbeAd(d,k){ const D = d.devletler[k.devlet]; if (k.derebeyi && k.rutbe===5) return "Derebeyi"; return rutbeler(D)[k.rutbe|0]; }
function itibarVer(k, n){ if (k.rutbe == null) return 0; const a = Math.max(1, Math.round(n*(k.kolay||1))); k.itibar = (k.itibar||0) + a; return a; }
function temizAd(x, n){ return String(x||"").replace(/[<>&"'`\\]/g,"").replace(/\s+/g," ").trim().slice(0, n||20); }

/* ---------------- YARDIMCI ---------------- */
function rnd(a,b){ return a + Math.random()*(b-a); }
function sec(d){ return d[Math.random()*d.length|0]; }
function yil(d){ return d.yil + Math.floor((d.ayBas + d.ay)/12); }
function tarih(d){ const t = d.ayBas + d.ay; return AYLAR[t%12] + " " + (d.yil + Math.floor(t/12)); }
function yas(d,k){ return Math.floor((d.yil + (d.ayBas + d.ay)/12) - k.dogum); }
function canli(k){ return k && k.olum == null; }
function vaka(d, metin, tur){ d.vaka.unshift({t:tarih(d), m:metin.replace(/\.\.(?=\s|$)/g,"."), tur:tur||"genel"}); if (d.vaka.length > 150) d.vaka.length = 150; }
function mektup(d, oyuncuId, metin){ if(!oyuncuId) return; const l = d.mektup[oyuncuId] = d.mektup[oyuncuId] || []; l.unshift({t:tarih(d), m:metin}); if (l.length > 30) l.length = 30; }
function devletIlleri(d, dev){ return Object.keys(d.iller).filter(k => d.iller[k].sahip === dev); }
function unvan(d,k){
  const dev = d.devletler[k.devlet], ana = dev ? dev.unvan : "";
  if (k.rutbe != null && !["hukumdar","sehzade","vezir","sadrazam","kaptan","serasker"].includes(k.gorev)) return rutbeAd(d,k);
  switch(k.gorev){
    case "hukumdar": return ana;
    case "sehzade": return dev && dev.din==="m" ? "Şehzade" : "Prens";
    case "sultan": return "Sultan";
    case "prenses": return dev && dev.din==="m" ? "Hanım Sultan" : "Prenses";
    case "sadrazam": return rutbeler(dev)[8];
    case "vezir": return rutbeler(dev)[7];
    case "kaptan": return "Kaptan-ı Derya";
    case "serasker": return "Serasker";
    case "seyh": return "Şeyh";
    case "hatun": return dev && dev.din==="m" ? "Hatun" : "Hanımefendi";
    case "valide": return "Valide Sultan";
    default: return k.cins==="k" ? "Hanım" : (dev && dev.din==="m" ? "Bey" : "Asilzade");
  }
}

/* ---------------- DÜNYA KURULUŞU ---------------- */
function dunyaKur(sid, simdi){
  const s = SUNUCULAR[sid]; if (!s) throw new Error("sunucu yok");
  const d = {sunucu:sid, ad:s.ad, yil:s.yil, ayBas:s.ay, ay:0, t0:simdi, tSon:simdi, sonId:1, karakterler:{}, devletler:{}, iller:{}, teklifler:[], vaka:[], mektup:{}, surum:1};
  for (const dev in s.iller) {
    const T = (s.tanim||DEVLET_TANIM)[dev];
    d.devletler[dev] = {id:dev, ad:T.ad, renk:T.renk, din:T.din, unvan:T.unvan, kul:T.kul, hazine:3000 + s.iller[dev].length*800, ordu:(s.ordu&&s.ordu[dev]) || 6000 + s.iller[dev].length*3000, hukumdar:null, baskent:(s.baskent&&s.baskent[dev]) || s.iller[dev][0], ittifak:{}};
    for (const il of s.iller[dev]) d.iller[il] = {sahip:dev, vali:null, kale:ILLER[il].kale};
  }
  for (const k of s.kisiler) { const c = JSON.parse(JSON.stringify(k)); d.karakterler[c.id] = c; if (c.gorev==="hukumdar") d.devletler[c.devlet].hukumdar = c.id; }
  // evlilikler / çocuk bağları
  const es = (a,b)=>{ const A=d.karakterler[a],B=d.karakterler[b]; if(A&&B){A.es.push(b);B.es.push(a);} };
  if (sid==="kurulus"){ es("osman","malhun"); es("osman","rabia"); }
  if (sid==="fetih"){ es("fatih","gulbahar"); }
  if (sid==="muhtesem"){ es("kanuni","mahidevran"); es("kanuni","hurrem"); }
  (s.es||[]).forEach(([a,b])=>es(a,b));
  // hükümdarı olmayan devletlere kurgusal hükümdar + aile
  for (const dev in d.devletler) {
    const D = d.devletler[dev];
    if (!D.hukumdar) { const k = yeniKisi(d, dev, "e", s.yil - Math.floor(rnd(28,55)), "hukumdar"); k.nufuz = 60; D.hukumdar = k.id; }
    const h = d.karakterler[D.hukumdar];
    if (!h.es.length && Math.random()<.9) { const e = yeniKisi(d, dev, "k", h.dogum + Math.floor(rnd(2,12)), "hatun"); h.es.push(e.id); e.es.push(h.id); }
    if (!Object.values(d.karakterler).some(c=>c.baba===h.id)) {
      const n = Math.floor(rnd(1,3.5));
      for (let i=0;i<n;i++){ const c = yeniKisi(d, dev, Math.random()<.55?"e":"k", Math.min(s.yil-2, h.dogum + 22 + i*3), null); c.baba = h.id; c.anne = h.es[0]||null; c.gorev = c.cins==="e"?"sehzade":"prenses"; }
    }
  }
  // dünya haritalı sunucularda her devlette farklı seviyelerde seçilebilir kişiler bulunur
  if (s.cihan) for (const dev in d.devletler) { const var_ = g => Object.values(d.karakterler).some(c=>c.devlet===dev&&c.gorev===g);
    if (!var_("sadrazam")) yeniKisi(d, dev, "e", s.yil-Math.floor(rnd(38,58)), "sadrazam").siyaset = Math.ceil(rnd(6,9));
    if (!var_("serasker")) yeniKisi(d, dev, "e", s.yil-Math.floor(rnd(30,48)), "serasker").savas = Math.ceil(rnd(6,9));
    for (const [r,yasi] of [[5,34],[4,29],[2,20],[0,14]]) { const k = yeniKisi(d, dev, "e", s.yil-yasi-Math.floor(rnd(0,4)), r===5?"bey":"asker"); k.rutbe = r; k.itibar = 0; k.kolay = BASLA_KOLAY[r]; k.kese = [50,100,300,800,2000,3000][r]; k.nufuz = [5,8,15,25,40,45][r]; } }
  vaka(d, `${s.ad} açıldı. ${tarih(d)} yılında tarih yeniden yazılıyor.`, "buyuk");
  return d;
}
function yeniKisi(d, dev, cins, dogum, gorev){
  const D = d.devletler[dev], liste = ((D && ISIM[D.kul]) || ISIM[D ? D.din : "m"])[cins];
  const kok = sec(liste), ROMA = ["","","II.","III.","IV.","V.","VI.","VII.","VIII."];
  const ayni = Object.values(d.karakterler).filter(k=>k.devlet===dev && (k.ad===kok || k.ad.startsWith(kok+" "))).length;
  const ad = ayni ? kok + " " + ROMA[Math.min(8, ayni+1)] : kok;
  const k = K("k"+(d.sonId++), ad, cins, dogum, dev, gorev||"bey", {nufuz:Math.floor(rnd(15,45)), savas:Math.ceil(rnd(1,9)), siyaset:Math.ceil(rnd(1,9)), sadakat:Math.floor(rnd(50,85))});
  d.karakterler[k.id] = k; return k;
}

/* ---------------- ZAMAN ---------------- */
function ilerlet(d, simdi){
  let n = Math.floor((simdi - d.tSon) / AY_MS);
  if (n <= 0) return 0;
  const y = d.yavas||1, en = 240*y; if (n > en) { d.tSon = simdi - en*AY_MS; n = en; }
  for (let i=0;i<n;i++){ if (y === 1) birAy(d); else { emirDol(d); d.dilim = (d.dilim||0)+1; if (d.dilim >= y) { d.dilim = 0; birAy(d, true); } } d.tSon += AY_MS; }
  return n;
}
// çevrim içi: yıllar yavaş akar, emir hakları aynı hızda dolar. Süren dünyada yıl ve kişiler olduğu gibi kalır
function yavaslat(d, y){ if (d.yavas === y) return; d.yavas = y; d.dilim = 0; }
function emirDol(d){ for (const id in d.karakterler) { const k = d.karakterler[id]; if (canli(k)) k.emir = Math.min(EMIR_MAX, (k.emir||0)+1); } }
function ayKalan(d, simdi){ return Math.max(0, AY_MS*((d.yavas||1)-(d.dilim||0)) - (simdi - d.tSon)); }
function birAy(d, emirsiz){
  d.ay++;
  const ks = Object.values(d.karakterler);
  const grup = {}, toprak = {}; for (const k of ks) if (canli(k)) (grup[k.devlet] = grup[k.devlet]||[]).push(k);
  for (const il in d.iller) { const s = d.iller[il].sahip; (toprak[s] = toprak[s]||[]).push(il); }
  // emir ve yaşam
  for (const k of ks) { if (!canli(k)) continue; if (!emirsiz) k.emir = Math.min(EMIR_MAX, (k.emir||0)+1);
    const y = yas(d,k);
    let p = y < 45 ? 0.0006 : 0.0006 + Math.pow(y-45,2)*0.000045; if (y < 5) p = 0.003;
    if (Math.random() < p) olum(d, k, "eceliyle");
    if (k.gorev==="sehzade" && k.il) k.nufuz = Math.min(100, k.nufuz + 0.6);
  }
  // doğumlar
  for (const k of ks) { if (!canli(k) || k.cins!=="k") continue; const y = yas(d,k); if (y<18||y>42) continue;
    const es = k.es.map(e=>d.karakterler[e]).find(canli); if (!es) continue;
    const ED = d.devletler[es.devlet]; const ebeveyn = es.baba && d.karakterler[es.baba];
    const onemli = es.oyuncu || k.oyuncu || es.portre || (ED && ED.hukumdar===es.id) || (ebeveyn && ED && ED.hukumdar===ebeveyn.id);
    if (!onemli && (grup[es.devlet]||[]).length > (cihanMi(d)?11:18)) continue;
    if (Math.random() < (onemli ? 0.02 : 0.004)) dogum(d, es, k); }
  // eski ölüleri arşivden düş (veri büyümesin)
  if (d.ay % 12 === 0) { const y = yil(d); for (const k of ks) if (k.olum != null && y - k.olum > (cihanMi(d)?10:30) && !k.portre) delete d.karakterler[k.id]; }
  // devletler
  for (const D of Object.values(d.devletler)) {
    if (!toprak[D.id]) continue; const iller = toprak[D.id].filter(i=>d.iller[i].sahip===D.id); if (!iller.length) continue;
    D.hazine += Math.round(iller.reduce((t,il)=>t+gelir(d,il),0) * 25);
    for (const il of iller) { const y = d.iller[il].yapi; if (y && y.kisla) D.ordu += y.kisla * 45; }
    for (const a in D.ittifak) if (D.ittifak[a] <= d.ay) delete D.ittifak[a];
    const h = d.karakterler[D.hukumdar];
    if (!canli(h)) { veraset(d, D); continue; }
    if (!h.oyuncu) yzDevlet(d, D, iller, grup[D.id]||[]);
  }
  // yz evlilikleri
  if (Math.random() < 0.25) yzEvlilik(d);
  // olaylar
  for (const k of ks) if (canli(k) && k.oyuncu && !k.olay && Math.random() < 0.07) k.olay = olayUret(d, k);
  // hükümdarın iki ay cevaplamadığı sefer tekliflerine divan karar verir
  if (d.arz && d.arz.length) d.arz = d.arz.filter(a=>{ const k = d.karakterler[a.kim]; if (!canli(k) || !d.iller[a.il] || d.iller[a.il].sahip===k.devlet) return false; if (d.ay-a.ay < 2) return true; const ol = Math.random() < arzSans(d,k,a.il); ol ? arzKabul(d,k,a.il) : arzRed(d,k); mektup(d, k.oyuncu&&k.oyuncu.id, ol ? `Divan ${ILLER[a.il].ad} seferine izin verdi. Ordu seni bekliyor.` : "Divan sefer teklifini reddetti."); return false; });
  // eski teklifler
  d.teklifler = d.teklifler.filter(t => t.durum==="bekliyor" && d.ay - t.ay < 12);
}
function dogum(d, baba, anne){
  const cins = Math.random()<.5 ? "e" : "k";
  const c = yeniKisi(d, baba.devlet, cins, yil(d), null);
  c.baba = baba.id; c.anne = anne.id; c.nufuz = 10;
  const D = d.devletler[baba.devlet];
  c.gorev = D && D.hukumdar===baba.id ? (cins==="e"?"sehzade":(D.din==="m"?"sultan":"prenses")) : (cins==="e"?"bey":"prenses");
  if (D && D.hukumdar===baba.id) vaka(d, `${D.ad} hanedanında ${c.ad} dünyaya geldi. Babası ${baba.ad}, annesi ${anne.ad}.`, "hanedan");
  mektup(d, baba.oyuncu&&baba.oyuncu.id, `Bir ${cins==="e"?"oğlun":"kızın"} oldu: ${c.ad}.`);
  mektup(d, anne.oyuncu&&anne.oyuncu.id, `Bir ${cins==="e"?"oğlun":"kızın"} oldu: ${c.ad}.`);
}
function olum(d, k, sebep){
  if (!canli(k)) return;
  k.olum = yil(d); k.olumSebep = sebep;
  const D = d.devletler[k.devlet];
  if (k.il && d.iller[k.il] && d.iller[k.il].vali===k.id) d.iller[k.il].vali = null;
  const onemli = k.gorev==="hukumdar" || k.oyuncu || k.portre;
  if (onemli) vaka(d, sebep==="idam" ? `${unvan(d,k)} ${k.ad} idam edildi. Kellesi saray kapısına kondu.` : sebep==="savas" ? `${unvan(d,k)} ${k.ad} savaş meydanında şehit düştü.` : `${unvan(d,k)} ${k.ad} ${yas(d,k)} yaşında vefat etti.`, sebep==="idam"?"kelle":"olum");
  if (k.oyuncu) { const o = k.oyuncu; k.oyuncu = null; mirasa(d, k, o); }
  if (D && D.hukumdar===k.id) veraset(d, D);
}
function mirasa(d, k, o){
  const cocuk = Object.values(d.karakterler).filter(c=>canli(c)&&c.baba===k.id&&!c.oyuncu&&yas(d,c)>=12).sort((a,b)=>(a.cins===b.cins?0:a.cins==="e"?-1:1)||a.dogum-b.dogum)[0];
  if (cocuk) { cocuk.oyuncu = o; mektup(d, o.id, `${k.ad} öldü. Artık soyunun devamı ${cocuk.ad} olarak oynuyorsun.`); }
  else mektup(d, o.id, `${k.ad} öldü ve geride oynanabilir bir varis kalmadı. Yeni bir karakter seç.`);
}
function veraset(d, D){
  const eski = d.karakterler[D.hukumdar];
  const aday = Object.values(d.karakterler).filter(c=>canli(c)&&c.devlet===D.id&&c.cins==="e"&&yas(d,c)>=12&&(c.baba===(eski&&eski.id)||c.gorev==="sehzade"))
    .map(c=>({c, p:c.nufuz + c.savas*3 + c.siyaset*2 + rnd(0,25) + (yas(d,c)>16?10:0)})).sort((a,b)=>b.p-a.p);
  let yeni = aday[0] && aday[0].c;
  if (!yeni) yeni = Object.values(d.karakterler).filter(c=>canli(c)&&c.devlet===D.id&&c.cins==="e"&&yas(d,c)>=16).sort((a,b)=>b.nufuz-a.nufuz)[0];
  if (!yeni) { yeni = yeniKisi(d, D.id, "e", yil(d)-30, "hukumdar"); vaka(d, `${D.ad} tahtına yabancı bir soydan ${yeni.ad} çıktı. Hanedan değişti.`, "taht"); }
  D.hukumdar = yeni.id; yeni.gorev = "hukumdar"; yeni.nufuz = Math.max(yeni.nufuz, 55); if (yeni.il) { d.iller[yeni.il].vali = null; yeni.il = null; }
  // yeni hükümdarın çocukları şehzade olur
  for (const c of Object.values(d.karakterler)) if (canli(c)&&c.baba===yeni.id&&c.devlet===D.id) c.gorev = c.cins==="e"?"sehzade":(D.din==="m"?"sultan":"prenses");
  // eski şehzadeler kardeş olur
  for (const a of aday.slice(1)) { const c=a.c; if (c.gorev==="sehzade" && c.baba!==yeni.id) c.gorev="bey"; }
  vaka(d, `${D.ad} tahtına ${yeni.ad} oturdu.`, "taht");
  mektup(d, yeni.oyuncu&&yeni.oyuncu.id, `Taht senin! ${D.ad} ${D.unvan}ı oldun.`);
  // taht kavgası
  const rakip = aday.slice(1).map(a=>a.c).filter(c=>c.nufuz>=55);
  for (const r of rakip) {
    if (r.oyuncu) { r.olay = {id:"taht"+d.ay, baslik:"Taht Kavgası", metin:`Kardeşin ${yeni.ad} tahta çıktı. Taraftarların seni isyana çağırıyor.`, secenek:[{ad:"İsyan bayrağını aç (savaş)",etki:{isyan:1}},{ad:"Biat et",etki:{nufuz:-10,sadakat:25}}]}; continue; }
    if (yeni.oyuncu) continue;
    if (Math.random()<.35) { const kazan = Math.random() < r.nufuz/(r.nufuz+yeni.nufuz+20);
      if (kazan) { vaka(d, `${r.ad} kardeşine isyan etti ve tahtı ele geçirdi!`, "taht"); olum(d, yeni, "idam"); }
      else { vaka(d, `${r.ad} isyan etti ama yenildi.`, "taht"); olum(d, r, "idam"); }
      return; }
  }
  if (yeni.oyuncu && rakip.length===0) {
    const kardes = aday.slice(1).map(a=>a.c).filter(canli);
    if (kardes.length) yeni.olay = {id:"kardes"+d.ay, baslik:"Nizam-ı Âlem", metin:`Tahta çıktın. ${kardes.length} kardeşin hâlâ hayatta ve her biri bir gün tahta göz dikebilir.`, secenek:[{ad:"Kardeşlerin kellesini al",etki:{kardesKatli:1,nufuz:8}},{ad:"Bağışla, sancağa gönder",etki:{nufuz:-4}}]};
  }
}

/* ---------------- YAPAY ZEKÂ ---------------- */
function yzDevlet(d, D, iller, grup){
  // ordu besle
  if (D.hazine > 6000) { const h = Math.floor((D.hazine-4000)/2); D.hazine -= h; D.ordu += Math.floor(h/2); }
  // zaman zaman imar eder
  if (D.hazine > 5000 && Math.random() < 0.015) { const il = sec(iller), y = d.iller[il].yapi = d.iller[il].yapi||{}, t = Math.random()<.6?"carsi":"kisla"; if ((y[t]||0) < 3) { y[t] = (y[t]||0)+1; D.hazine -= 1500*y[t]; } }
  // boş makamları doldur
  const kisiler = grup.filter(c=>canli(c)&&c.devlet===D.id);
  if (!kisiler.some(c=>c.gorev==="sadrazam")) {
    const a = kisiler.filter(c=>c.cins==="e"&&yas(d,c)>=20&&["bey","vezir","serasker"].includes(c.gorev)&&!c.oyuncu).sort((x,y)=>y.siyaset-x.siyaset)[0];
    if (a) a.gorev="sadrazam"; else if (Math.random()<.2 && D.din) { const k = yeniKisi(d, D.id, "e", yil(d)-35, "sadrazam"); k.siyaset = Math.ceil(rnd(5,9)); }
  }
  for (const c of kisiler) if (c.gorev==="sehzade" && !c.il && yas(d,c)>=15) { const bos = iller.find(i=>!d.iller[i].vali && i!==D.baskent); if (bos){ c.il=bos; d.iller[bos].vali=c.id; } }
  // fetih
  const oyuncuHedef = il => { const S = d.devletler[d.iller[il].sahip]; const h = S && d.karakterler[S.hukumdar]; return h && h.oyuncu; };
  if (Math.random() < (cihanMi(d) ? 0.006 : 0.012) * (D.id==="osmanli" ? 2.2 : 1)) {
    const hedefler = [];
    for (const il of iller) for (const k of sinir(d,il)) { const s = d.iller[k]; if (!s || s.sahip===D.id || D.ittifak[s.sahip] || (d.devletler[s.sahip].koruma||0) > d.ay) continue; hedefler.push(k); }
    if (!hedefler.length) return;
    const h = sec(hedefler), S = d.devletler[d.iller[h].sahip];
    if (oyuncuHedef(h) && Math.random() < 0.65) return;
    const sav = S.ordu * (1 + d.iller[h].kale*0.1) * (S.id==="osmanli" ? 1.5 : 1), sal = D.ordu * 0.6;
    if (sal < 3000 || sal < sav*0.6) return;
    const sans = sal/(sal+sav);
    const kazan = Math.random() < sans;
    D.ordu -= Math.floor(sal*rnd(.1,.3)); S.ordu -= Math.floor(Math.min(S.ordu, sal)*rnd(.1,.3)); D.ordu=Math.max(0,D.ordu); S.ordu=Math.max(0,S.ordu);
    if (kazan) ilDegis(d, h, D.id, `${D.ad} ordusu ${ILLER[h].ad} vilayetini ${S.ad} elinden aldı.`);
    else if (Math.random()<.4) vaka(d, `${D.ad}, ${ILLER[h].ad} kuşatmasında geri püskürtüldü.`, "savas");
  }
}
function ilDegis(d, il, yeniSahip, metin){
  const eski = d.iller[il].sahip; const E = d.devletler[eski];
  if (d.iller[il].vali) { const v = d.karakterler[d.iller[il].vali]; if (v) v.il = null; d.iller[il].vali = null; }
  d.iller[il].sahip = yeniSahip;
  vaka(d, metin, "fetih");
  const kalan = devletIlleri(d, eski);
  if (!kalan.length) { vaka(d, `${E.ad} tarih sahnesinden çekildi!`, "buyuk"); }
  else if (E.baskent === il) { E.baskent = kalan[0]; }
  for (const c of Object.values(d.karakterler)) if (canli(c)&&c.oyuncu&&c.devlet===eski) mektup(d, c.oyuncu.id, `${ILLER[il].ad} düşman eline geçti!`);
}
function yzEvlilik(d){
  const bekar = Object.values(d.karakterler).filter(c=>canli(c)&&!c.oyuncu&&!c.es.some(e=>canli(d.karakterler[e]))&&yas(d,c)>=18&&yas(d,c)<=45);
  const e = bekar.filter(c=>c.cins==="e"), k = bekar.filter(c=>c.cins==="k");
  if (!e.length || !k.length) return;
  const a = sec(e); const b = k.sort((x,y)=>(x.devlet===a.devlet?0:1)-(y.devlet===a.devlet?0:1) + rnd(-1,1))[0];
  evlen(d, a, b);
}
function evlen(d, a, b){
  a.es.push(b.id); b.es.push(a.id);
  const kiz = b.baba && Object.values(d.devletler).some(X=>X.hukumdar===b.baba);
  if (kiz && a.rutbe != null && d.devletler[a.devlet].hukumdar !== a.id) { a.nufuz = Math.min(100, a.nufuz+12); itibarVer(a, 25);
    vaka(d, `${unvan(d,a)} ${a.ad}, ${d.devletler[b.devlet].ad} hükümdarının kızı ${b.ad} ile evlenerek damat oldu!`, "evlilik"); mektup(d, a.oyuncu&&a.oyuncu.id, "Hükümdar damadı oldun! Nüfuz +12, itibar arttı."); }
  const A = d.devletler[a.devlet], B = d.devletler[b.devlet];
  if (a.devlet !== b.devlet) {
    A.ittifak[b.devlet] = d.ay + 120; B.ittifak[a.devlet] = d.ay + 120;
    b.devlet = a.devlet; if (b.gorev==="prenses"||b.gorev==="sultan") b.gorev = "hatun";
    vaka(d, `Siyasi evlilik: ${unvan(d,a)} ${a.ad} (${A.ad}) ile ${b.ad} (${B.ad}) evlendi. İki devlet on yıllık ittifak kurdu.`, "evlilik");
  } else { if (b.gorev==="prenses"||b.gorev==="sultan") b.gorev = "hatun"; if (a.portre||a.oyuncu||b.oyuncu||A.hukumdar===a.id) vaka(d, `${a.ad} ile ${b.ad} evlendi.`, "evlilik"); }
}

/* ---------------- OLAYLAR ---------------- */
const OLAY_H = [
  {baslik:"Yeniçeri Bahşişi",metin:"Ocak ağaları cülus bahşişi istiyor. Kazanlar devrilebilir.",secenek:[{ad:"Bahşiş dağıt (-3000 akçe)",etki:{hazine:-3000,nufuz:4}},{ad:"Reddet",etki:{nufuz:-8,ordu:-2000}}]},
  {baslik:"Veba Salgını",metin:"Liman şehirlerinde veba görüldü.",secenek:[{ad:"Karantina kur (-1500 akçe)",etki:{hazine:-1500}},{ad:"Görmezden gel",etki:{ordu:-5000,nufuz:-5}}]},
  {baslik:"Elçi Geldi",metin:"Yabancı bir elçi değerli hediyelerle ticaret ahitnamesi istiyor.",secenek:[{ad:"Ahitname ver",etki:{hazine:4000,nufuz:-2}},{ad:"Elçiyi geri çevir",etki:{nufuz:3}}]},
  {baslik:"Kıtlık",metin:"Kuraklık yüzünden reaya vergisini ödeyemiyor.",secenek:[{ad:"Vergiyi affet",etki:{hazine:-2000,nufuz:6}},{ad:"Vergiyi zorla topla",etki:{hazine:2500,nufuz:-7}}]},
  {baslik:"Ulema Fetvası",metin:"Şeyhülislam yeni bir sefer için fetva vermeye hazır.",secenek:[{ad:"Fetvayı al",etki:{nufuz:5,emir:2}},{ad:"Zamanı değil",etki:{}}]},
  {baslik:"Mimar Sinan'ın Çırağı",metin:"Genç bir mimar başkente büyük bir külliye yapmak istiyor.",secenek:[{ad:"Külliyeyi yaptır (-5000 akçe)",etki:{hazine:-5000,nufuz:12}},{ad:"Hazine buna elvermez",etki:{}}]},
  {baslik:"Celali Ayaklanması",metin:"Anadolu'da işsiz levendler eşkıyalığa başladı.",secenek:[{ad:"Ordu gönder",etki:{ordu:-3000,nufuz:4}},{ad:"Affet, orduya yaz",etki:{ordu:4000,nufuz:-3}}]},
  {baslik:"Sefer Hazırlığı",metin:"Tımarlı sipahiler sefere çağrılmayı bekliyor.",secenek:[{ad:"Sancak çek (+asker)",etki:{ordu:6000,hazine:-2000}},{ad:"Beklesinler",etki:{}}]}
];
const OLAY_K = [
  {baslik:"Divan Dedikodusu",metin:"Saray koridorlarında senin aleyhine sözler dolaşıyor.",secenek:[{ad:"Hükümdara hediye sun",etki:{nufuz:3,sadakat:6}},{ad:"Dedikoducuyu bul",etki:{nufuz:-2,emir:1}}]},
  {baslik:"Dervişin Kehaneti",metin:"Bir derviş rüyanda bir ağacın üç kıtayı gölgelediğini gördüğünü söylüyor.",secenek:[{ad:"Dervişi himaye et",etki:{nufuz:6}},{ad:"Gönder gitsin",etki:{}}]},
  {baslik:"Av Kazası",metin:"Avda atından düştün, ama ayağa kalktın.",secenek:[{ad:"Dinlen",etki:{emir:-1}},{ad:"Avlanmaya devam",etki:{nufuz:3}}]},
  {baslik:"Gizli Mektup",metin:"Bir rakibinin düşmanla yazıştığını gösteren bir mektup ele geçirdin.",secenek:[{ad:"Divana sun",etki:{nufuz:8}},{ad:"Sakla, ileride kullan",etki:{emir:2}}]},
  {baslik:"Hazine Bulundu",metin:"Sancağında eski bir defineye rastlandı.",secenek:[{ad:"Devlet hazinesine ver",etki:{hazine:2500,sadakat:8}},{ad:"Taraftarlara dağıt",etki:{nufuz:7}}]}
];
const OLAY_R = [
  {baslik:"Devşirme Kafilesi",metin:"Köye devşirme memurları geldi. Ocağa alınmak için gönüllü arıyorlar.",secenek:[{ad:"Gönüllü ol",etki:{itibar:8}},{ad:"Köyde kal, tarlana bak",etki:{kese:40}}]},
  {baslik:"Kışla Kavgası",metin:"Bir ocak arkadaşın seni herkesin önünde aşağıladı.",secenek:[{ad:"Hesabını sor",etki:{itibar:5,savas:1,nufuz:-2}},{ad:"Sabret",etki:{sadakat:5}}]},
  {baslik:"Ağanın Gözüne Girdin",metin:"Talimde gösterdiğin cesaret ağanın dikkatini çekti.",secenek:[{ad:"Hizmetine gir",etki:{itibar:10}},{ad:"Mütevazı kal",etki:{nufuz:3}}]},
  {baslik:"Ganimet Payı",metin:"Akından dönen bölüğün ganimeti paylaşılıyor.",secenek:[{ad:"Payını al",etki:{kese:150}},{ad:"Ortaya bırak, nam kazan",etki:{itibar:7}}]},
  {baslik:"Kazan Kaldırma",metin:"Ulufeler gecikti; ocak kazan kaldırmaya hazırlanıyor.",secenek:[{ad:"Ayaklanmaya katıl",etki:{nufuz:6,sadakat:-15}},{ad:"Ağaya haber ver",etki:{itibar:9,nufuz:-3}}]},
  {baslik:"Tımar Fırsatı",metin:"Boşalan bir tımar için kâtibe hediye vermen yetecek gibi.",secenek:[{ad:"Hediye ver (-120 akçe)",etki:{kese:-120,itibar:12}},{ad:"Hakkımla kazanırım",etki:{itibar:2}}]}
];
function olayUret(d, k){ const D = d.devletler[k.devlet]; const L = D && D.hukumdar===k.id ? OLAY_H : (k.rutbe!=null && k.rutbe<=5 && Math.random()<.65) ? OLAY_R : OLAY_K; const o = JSON.parse(JSON.stringify(sec(L))); o.id = "o"+d.ay+"_"+(Math.random()*1e4|0); return o; }

/* ---------------- İMAR VE ELÇİLİK ---------------- */
const YAPI = {
  carsi:{ad:"Çarşı",  en:5, bedel:n=>1500*(n+1), etki:"Vilayetin geliri +%20"},
  kisla:{ad:"Kışla",  en:5, bedel:n=>2000*(n+1), etki:"Her ay +45 asker"},
  sur:  {ad:"Surlar", en:12, bedel:n=>700*(n+1), etki:"Kale bir kademe güçlenir"}
};
function gelir(d, il){ const y = (d.iller[il]||{}).yapi; return ILLER[il].gelir * (1 + .2*((y&&y.carsi)||0)); }
// hükümdar hazineden, sancak sahibi kendi kesesinden (dörtte bir bedelle) yaptırır
function imarDurum(d, k, il, tur){ const s = d.iller[il], Y = YAPI[tur], D = d.devletler[k.devlet]; if (!s || !Y || s.sahip!==D.id) return null; const huk = D.hukumdar===k.id; if (!huk && k.il!==il) return null;
  const n = tur==="sur" ? s.kale : ((s.yapi||{})[tur]||0), b = Y.bedel(n), bedel = huk ? b : Math.round(b/4); return {n, en:Y.en, dolu:n>=Y.en, bedel, kasa:huk?"hazine":"kese", yeter:(huk?D.hazine:(k.kese||0))>=bedel, ad:Y.ad, etki:Y.etki}; }
const ELCI_BEDEL = 1500;
function elciDurum(d, k, id){ const D = d.devletler[k.devlet], S = d.devletler[id]; if (!S || S===D || !devletIlleri(d,id).length) return null;
  const dost = (D.dost||{})[id]||0, ben_ = devletIlleri(d,D.id).length, o = devletIlleri(d,id).length, h = d.karakterler[S.hukumdar];
  return {dost, muttefik:(D.ittifak[id]||0)>d.ay, ittifakSans:Math.max(.03, Math.min(.92, .1 + dost*.011 + (D.din===S.din?.12:-.04) + Math.min(.15,(ben_-o)*.012) + k.siyaset*.015)), haracSans:D.ordu < S.ordu*1.5 ? 0 : Math.min(.85, .15 + (D.ordu/(S.ordu+3000)-1.5)*.14 + k.siyaset*.01), oyuncu:!!(h&&h.oyuncu)}; }

/* ---------------- EYLEMLER ---------------- */
const YETKI = {
  sefer:["hukumdar","sadrazam","vezir","kaptan","serasker"],
  vergi:["hukumdar","sadrazam","vezir"],
  asker:["hukumdar","sadrazam","serasker"],
};
/* ---------------- BİRLİK: komutan, yoldaşlar, rakip ve günlük emirler ---------------- */
// hükümdar olmayan her oyuncunun çevresi. Yalnız kendisine gönderilir; alt rütbelerde kişiler birliğe özeldir, üst rütbelerde devletin gerçek kişileridir
const GOREV_RUTBE = {sadrazam:8, vezir:7, serasker:7, kaptan:7, bey:5};
const HANEDAN = ["sehzade","sultan","prenses","hatun","valide","seyh"];
function hukMu(d,k){ const D = d.devletler[k.devlet]; return !!D && D.hukumdar===k.id; }
function duzey(k){ return k.rutbe != null ? Math.max(k.rutbe, ["sadrazam","vezir","serasker","kaptan"].includes(k.gorev) ? GOREV_RUTBE[k.gorev] : 0) : k.cins==="e" && !HANEDAN.includes(k.gorev) && GOREV_RUTBE[k.gorev] != null ? GOREV_RUTBE[k.gorev] : null; }
// kimin neye yetkisi var: seferi yalnız hükümdar açar; makam ve sancak sahipleri ona arz eder, akına birlik komutanı karar verir
function yetki(d,k){ const huk = hukMu(d,k), r = duzey(k), sancak = !!(k.il && d.iller[k.il] && d.iller[k.il].sahip===k.devlet);
  return {huk, duzey:r, sancak, sefer:huk ? "karar" : YETKI.sefer.includes(k.gorev) || sancak ? "arz" : "", akin:!huk && r != null && r >= 4 ? "karar" : !huk && r != null && r >= 2 ? "emir" : "",
    vergi:YETKI.vergi.includes(k.gorev) || sancak, asker:YETKI.asker.includes(k.gorev), elci:YETKI.vergi.includes(k.gorev), atama:huk, isyan:!huk}; }
const EMIRLER = {
  koy:[["hasat","Hasadı kaldır","Ekin yağmurdan önce ambara girecek.","savas",1,4,20],["kervan","Kervana yol göster","Tüccar kervanı geçitte rehber arıyor.","siyaset",2,6,45],["bekci","Köyün bekçisi ol","Geceleri sürüye dadanan hırsızlar var.","savas",2,7,10],["haber","Kaleye haber götür","Köy ağasının mektubu sabaha kaleye ulaşmalı.","savas",1,5,15]],
  kisla:[["nobet","Sur nöbeti tut","Bu gece batı burcu senin.","savas",1,4,10],["kesif","Keşfe çık","Komutan düşman ordugâhının yerini öğrenmek istiyor.","savas",3,9,25],["erzak","Erzak konvoyunu koru","Un ve arpa yüklü arabalar kışlaya varmalı.","savas",2,6,30],["istihkam","Siper kazdır","Hendekler yağmurdan önce bitecek.","siyaset",2,6,15],["talim","Acemilere talim yaptır","Yeni gelenler mızrak tutmayı bilmiyor.","siyaset",1,5,15]],
  komuta:[["denetim","Kışlayı denetle","Defterdeki asker sayısı ile meydandaki birbirini tutmuyor.","siyaset",2,8,60],["devriye","Sınır devriyesine çık","Uç köylerden duman yükseldiği söyleniyor.","savas",2,9,70],["eskiya","Eşkıyanın peşine düş","Dağ geçidini tutan çete kervanları soyuyor.","savas",3,13,120],["ulufe","Ulufe dağıtımını yönet","Askerin maaşı eksiksiz ve kavgasız dağıtılacak.","siyaset",2,9,50]],
  makam:[["ordu","Ordu raporu hazırla","Hükümdar askerin gerçek hâlini bilmek istiyor.","savas",2,12,150],["hazine","Hazine defterini düzelt","Gelirlerle giderler arasında bir açık var.","siyaset",2,12,200],["elci","Yabancı elçiyi ağırla","Elçi hem dostluk hem haber arıyor.","siyaset",3,16,180],["teftis","Vilayetleri teftiş et","Beylerden şikâyet mektupları birikti.","siyaset",2,13,160]],
  saray:[["divan","Divanı izle","Kafes arkasından konuşulanları dinle.","siyaset",1,0,0],["hayrat","Hayrat yaptır","Şehir halkı bir çeşme bekliyor.","siyaset",2,0,0],["ulema","Bilginlerle görüş","Onların sözü halkın sözüdür.","siyaset",2,0,0]]
};
const kume = r => r == null ? "saray" : r === 0 ? "koy" : r <= 3 ? "kisla" : r <= 6 ? "komuta" : "makam";
const emirBul = (r,t) => EMIRLER[kume(r)].find(x=>x[0]===t);
function erAdi(D){ return sec(((D && ISIM[D.kul]) || ISIM[D && D.din==="h" ? "h":"m"]).e); }
function birlikAdi(d,k,r,no){ const D = d.devletler[k.devlet], os = D.id==="osmanli"; return r == null ? "Saray" : r === 0 ? `${ILLER[k.il||D.baskent].ad} köyleri` : r === 1 ? (D.din==="m" ? "Acemi Ocağı" : "Talim Bölüğü") : r <= 3 ? `${no}. ${os?"Orta":"Bölük"}` : r === 4 ? `${no}. ${os?"Cemaat":"Alay"}` : r <= 6 ? (k.il ? `${ILLER[k.il].ad} sancağı` : `${D.ad} beyleri`) : `${D.ad} divanı`; }
function ustu(d,k,r){ const D = d.devletler[k.devlet], hk = d.karakterler[D.hukumdar], g = Object.values(d.karakterler).filter(c=>canli(c)&&c.devlet===k.devlet&&c.id!==k.id&&(c.gorev==="sadrazam"||c.gorev==="serasker")), sd = g.find(c=>c.gorev==="sadrazam"), sr = g.find(c=>c.gorev==="serasker");
  return r == null || r >= 8 ? hk : r === 7 ? sd||hk : r === 6 ? sd||sr||hk : sr||sd||hk; }
function hazirla(d, k){
  if (!k || !k.oyuncu || !canli(k)) return false; if (hukMu(d,k)) { if (!k.birlik) return false; k.birlik = null; return true; }
  let deg = false; const D = d.devletler[k.devlet], r = duzey(k); if (!D) return false;
  if (k.rutbe == null && r != null) { k.rutbe = r; k.itibar = k.itibar||0; if (k.kese == null) k.kese = 300+r*250; deg = true; }
  if (k.birlik && k.birlik.kom.id && (r == null || r >= 4)) { const u = ustu(d,k,r); if (u && u.id !== k.birlik.kom.id) { k.birlik.kom = {id:u.id, mem:50}; deg = true; } }      // makam el değiştirince amir de değişir
  const eski = k.birlik, var_ = x => x && (!x.id || (canli(d.karakterler[x.id]) && d.karakterler[x.id].devlet===k.devlet && x.id!==k.id));
  if (eski && eski.r===r && eski.dev===k.devlet && var_(eski.kom) && eski.yol.every(var_) && var_(eski.rak)) { if (!eski.emir) { emirVerildi(d,k); return true; } return deg; }
  const cevre = Object.values(d.karakterler).filter(c=>canli(c)&&c.devlet===k.devlet&&c.id!==k.id&&yas(d,c)>=14), er = (R,x)=>Object.assign({ad:erAdi(D), r:R, y:yil(d)-Math.floor(rnd(17,24)+R*3)}, x), n = Math.floor(rnd(2,96));
  const no = eski && eski.r != null && r != null && r > 1 && eski.r > 1 && eski.dev===k.devlet ? eski.no : n, dostlar = eski && eski.dev===k.devlet ? eski.yol.filter(y=>var_(y)&&y.dost>=50&&!y.id).slice(0,1) : [];
  let kom, yol, rak; const it0 = Math.max(4, (ESIK[r|0]||60)*rnd(.22,.4), (k.itibar||0)*.75);
  if (r != null && r <= 3) { kom = er(r===0?4:Math.max(3,r+1), {mem:50}); yol = [er(r,{dost:Math.floor(rnd(25,45)), savas:Math.ceil(rnd(2,7))}), er(Math.max(0,r-(Math.random()<.5?1:0)),{dost:Math.floor(rnd(15,40)), savas:Math.ceil(rnd(2,7))}), er(r,{dost:Math.floor(rnd(10,35)), savas:Math.ceil(rnd(2,8))})]; }
  else { const ust = ustu(d,k,r); kom = {id:ust.id, mem:50};
    const es = cevre.filter(c=>c.id!==ust.id&&c.id!==D.hukumdar&&!c.oyuncu&&(r == null ? true : c.cins==="e"&&!HANEDAN.includes(c.gorev))).sort((a,b)=>Math.abs((duzey(a)??5)-(r??5))-Math.abs((duzey(b)??5)-(r??5))||b.nufuz-a.nufuz); const ra = r == null ? es.filter(c=>c.gorev===k.gorev)[0]||es[0] : es[0];
    rak = ra ? {id:ra.id, iti:Math.round(it0)} : null; yol = es.filter(c=>c!==ra).slice(0,3).map(c=>({id:c.id, dost:Math.floor(rnd(15,40))})); while (yol.length<2) yol.push(er(r==null?5:Math.min(r,4),{dost:30, savas:Math.ceil(rnd(3,8))})); }
  if (!rak) rak = er(r==null?5:Math.min(r,5), {iti:Math.round(it0), savas:Math.min(10,Math.max(2,k.savas+Math.floor(rnd(-2,2)))), siyaset:Math.min(10,Math.max(2,k.siyaset+Math.floor(rnd(-2,2))))});
  if (dostlar.length) yol[yol.length-1] = dostlar[0];
  k.birlik = {r, dev:k.devlet, no, ad:birlikAdi(d,k,r,no), kom, yol, rak, emir:null}; emirVerildi(d,k); return true;
}
function emirVerildi(d,k){ const b = k.birlik, r = b.r, D = d.devletler[k.devlet], hk = d.karakterler[D.hukumdar], L = EMIRLER[kume(r)].filter(x=>x[0]!==b.son); let e = {tur:sec(L)[0]};
  if ((r===2||r===3) && (b.akinAy||0) <= d.ay && Math.random()<.3 && seferHedefleri(d,k).length) e = {tur:"akin"};
  if (r != null && r >= 5 && YETKI.sefer.includes(k.gorev) && hk && !hk.oyuncu && (b.akinAy||0) <= d.ay && Math.random()<.22 && D.ordu >= 5000) { const h = seferHedefleri(d,k).filter(il=>{ const S = d.devletler[d.iller[il].sahip]; return S.ordu*(1+d.iller[il].kale*.06) < D.ordu*1.05 && (S.koruma||0) <= d.ay; }); if (h.length) e = {tur:"sefer", il:sec(h)}; }
  b.emir = e; }
function kisiDeger(d,x,a){ const c = x.id && d.karakterler[x.id]; return c ? c[a] : x[a] != null ? x[a] : 5; }
const kisiAdi = (d,x) => x.id ? (d.karakterler[x.id]||{ad:"?"}).ad : x.ad;
// hamlelerin tutma ihtimali; ekranda da bu gösterilir
function birlikSans(d,k,is,no){ const b = k.birlik; if (!b) return 0; const kk = (x,a,c)=>Math.max(a,Math.min(c,x)), des = b.yol.filter(y=>y.dost>=50).length*.05;
  switch(is){ case "emir": { const E = emirBul(b.r,b.emir&&b.emir.tur); return E ? kk(.62+(k[E[3]]-5)*.06-(E[4]-1)*.1+(b.kom.mem-50)*.002,.2,.95) : 1; }
    case "gorus": return kk(.45+k.siyaset*.045,.2,.92); case "sikayet": return kk(.12+k.siyaset*.045+k.nufuz*.003+des,.1,.75);
    case "duello": return kk(.5+(k.savas-kisiDeger(d,b.rak,"savas"))*.07,.1,.9); case "kuyu": return kk(.4+(k.siyaset-kisiDeger(d,b.rak,"siyaset"))*.06+des,.1,.85); case "baris": return kk(.18+k.siyaset*.045,.15,.7); } return 1; }
function terfiEsik(k){ const e = ESIK[k.rutbe|0]; return k.birlik && k.birlik.kom.mem >= 80 ? Math.round(e*.85) : e; }
function yeniRakip(d,k,oran){ const b = k.birlik, D = d.devletler[k.devlet], r = b.r; b.rak = {ad:erAdi(D), r:r==null?5:Math.min(r,5), y:yil(d)-Math.floor(rnd(18,30)), iti:Math.round(Math.max(3,(k.itibar||0)*(oran||.6))), savas:Math.min(10,Math.max(2,k.savas+Math.floor(rnd(-2,2)))), siyaset:Math.min(10,Math.max(2,k.siyaset+Math.floor(rnd(-2,2))))}; }
// oyuncu her emir harcadığında rakibi de boş durmaz
function rakipYuru(d,k,n){ const b = k.birlik; if (!b || !b.rak || k.rutbe == null || k.rutbe>=8) return; b.rak.iti = Math.min(ESIK[k.rutbe]*1.15, b.rak.iti + n*rnd(1,3.2)*(1+k.rutbe*.12)); }
function birlikEmri(d, k, e, harca, oyuncu, simdi){
  const b = k.birlik; if (!b) return hata("Artık devletin başındasın; emirleri sen verirsin."); const D = d.devletler[k.devlet], S = birlikSans(d,k,e.is), tut = Math.random() < S, mem = n => { b.kom.mem = Math.max(0, Math.min(100, Math.round(b.kom.mem+n))); }, ka = kisiAdi(d,b.kom), ra = kisiAdi(d,b.rak), YOK = "Emir hakkın yok.", y = b.yol[e.no|0], nuf = n => { k.nufuz = Math.max(0, Math.min(100, k.nufuz+n)); }, R = b.rak.id && d.karakterler[b.rak.id];
  switch (e.is) {
    case "emir": { const t = b.emir && b.emir.tur;
      if (t === "akin") { const s = akinAc(d, k, harca, simdi); if (s.ok) { b.akinAy = d.ay+2; b.son = t; mem(3); emirVerildi(d,k); } return s; }
      if (t === "sefer") { k.izin = {il:b.emir.il, ay:d.ay+1}; const s = emir(d, oyuncu, {tur:"sefer", il:b.emir.il}, simdi); if (s.ok) { b.akinAy = d.ay+4; b.son = t; } if (s.ok || (k.emir||0) >= 2) emirVerildi(d,k); if (!s.ok) k.izin = null; return s; }
      const E = emirBul(b.r, t); if (!E) { emirVerildi(d,k); return hata("Bu emir geri alındı, yeni emrine bak."); } if (!harca(1)) return hata(YOK); b.son = t; emirVerildi(d,k);
      if (!tut) { mem(-5); itibarVer(k,1); return {ok:true, mesaj:`${E[1]}: işler ters gitti. ${ka} memnun kalmadı.`}; }
      mem(6); const a = E[5] ? itibarVer(k, E[5]*rnd(.8,1.2)) : 0; if (E[6]) k.kese = (k.kese||0)+E[6]; if (b.r == null || b.r >= 5) nuf(b.r == null ? 3 : 1); if (Math.random()<.12 && k[E[3]]<10) k[E[3]]++;
      return {ok:true, mesaj:`${E[1]}: başardın! ${a?`İtibar +${a}`:"Nüfuz +3"}${E[6]?`, +${E[6]} akçe`:""}. ${ka} senden memnun.`}; }
    case "baska": mem(-4); b.son = b.emir && b.emir.tur; emirVerildi(d,k); return {ok:true, mesaj:`${ka} yüzünü buruşturdu ama başka bir iş verdi.`};
    case "gorus": if (!harca(1)) return hata(YOK); if (!tut) { mem(-3); return {ok:true, mesaj:`${ka} seni dinledi ama etkilenmedi.`}; } { const n = Math.round(rnd(7,11)); mem(n); return {ok:true, mesaj:`${ka} ile uzun uzun konuştun. Memnuniyeti +${n}.`}; }
    case "sikayet": if (b.kom.mem >= 45) return hata("Komutanınla aran bozuk değil; şikâyet yalnız seni küçük düşürür."); if (b.kom.id === D.hukumdar) return hata("Hükümdarı şikâyet edeceğin bir makam yok."); if (!harca(1)) return hata(YOK);
      if (!tut) { mem(-8); k.itibar = Math.max(0,Math.floor((k.itibar||0)*.9)); return {ok:true, mesaj:`Şikâyetin ${ka} tarafından öğrenildi. İtibar kaybettin.`}; }
      if (b.kom.id) { const C = d.karakterler[b.kom.id]; if (C) C.nufuz = Math.max(0, C.nufuz-8); mem(12); return {ok:true, mesaj:`${ka} uyarıldı; sana daha ölçülü davranıyor.`}; }
      b.kom = {ad:erAdi(D), r:b.kom.r, y:yil(d)-Math.floor(rnd(30,45)), mem:58}; return {ok:true, mesaj:`${ka} görevden alındı. Yeni komutanın ${b.kom.ad}.`};
    case "yakin": if (!y) return hata("Geçersiz kişi."); if (!harca(1)) return hata(YOK); { const n = Math.round(9+k.siyaset+rnd(0,4)); y.dost = Math.min(100, y.dost+n); return {ok:true, mesaj:`${kisiAdi(d,y)} ile dostluğun +${n}.${y.dost>=50&&y.dost-n<50?" Artık senin adamın!":""}`}; }
    case "omuz": if (!y) return hata("Geçersiz kişi."); if (!harca(1)) return hata(YOK); { y.dost = Math.min(100, y.dost+6); const a = k.rutbe != null ? itibarVer(k, rnd(2,4)) : 0; let ek = ""; if (k.savas<10 && Math.random()<.32) { k.savas++; ek = " Savaş becerin arttı!"; } return {ok:true, mesaj:`${kisiAdi(d,y)} ile talim yaptın.${a?` İtibar +${a}.`:""}${ek}`}; }
    case "destek": if (!y || y.dost < 50) return hata("Bunu ancak yakın bir dostundan isteyebilirsin (dostluk 50)."); if (!harca(1)) return hata(YOK); { y.dost -= 20; mem(9); const a = k.rutbe != null ? itibarVer(k, 6) : 0; if (!a) nuf(3); return {ok:true, mesaj:`${kisiAdi(d,y)} ${ka} önünde seni övdü. Memnuniyet +9${a?`, itibar +${a}`:""}.`}; }
    case "duello": if (b.r == null || b.r > 4) return hata("Bu makamda kılıç değil söz konuşur."); if (!harca(1)) return hata(YOK);
      if (tut) { b.rak.iti *= .75; const a = itibarVer(k, 7); nuf(2); return {ok:true, mesaj:`${ra} meydanda yenildi! İtibar +${a}, rakibin geriledi.`}; }
      k.itibar = Math.max(0,(k.itibar||0)-5); b.rak.iti += 4; return {ok:true, mesaj:`${ra} seni herkesin önünde yendi. İtibar -5.`};
    case "kuyu": if (!harca(1)) return hata(YOK); if (tut) { b.rak.iti *= .8; if (R) R.nufuz = Math.max(0,R.nufuz-7); mem(2); return {ok:true, mesaj:`${ra} hakkındaki söylentiler ${ka} kulağına gitti. Rakibin geriledi.`}; }
      mem(-7); k.itibar = Math.max(0,(k.itibar||0)-3); return {ok:true, mesaj:`Oyunun ortaya çıktı. ${ka} sana kızgın.`};
    case "baris": if (!harca(1)) return hata(YOK); if (!tut) { b.rak.iti += 2; return {ok:true, mesaj:`${ra} uzattığın eli geri çevirdi.`}; }
      { const i = b.yol.reduce((m,x,j)=>x.dost<b.yol[m].dost?j:m,0), r_ = b.rak; b.yol[i] = r_.id ? {id:r_.id, dost:40} : {ad:r_.ad, r:r_.r, y:r_.y, savas:r_.savas, dost:40}; yeniRakip(d,k,.6); return {ok:true, mesaj:`${ra} ile barıştın; artık yanında. Ama ${b.rak.ad} sivrilmeye başladı.`}; }
  }
  return hata("Bilinmeyen hamle."); }
function akinAc(d, k, harca, simdi){ const D = d.devletler[k.devlet], hed = seferHedefleri(d, k); if (!hed.length) return hata("Sınırda akın yapılacak düşman yok."); if (!harca(2)) return hata("Akın için 2 emir gerekir.");
  const il = sec(hed), S = d.devletler[d.iller[il].sahip]; k.sefer = {il, t:simdi, tur:"akin"};
  return {ok:true, mesaj:"Akıncılar atlandı!", savas:{il, ad:ILLER[il].ad, akin:true, dusman:S.ad, renk:S.renk, ordu:Math.min(Math.floor(S.ordu*0.05), 2500+k.rutbe*600)+800, kale:2, bizOrdu:1500+k.rutbe*900+k.savas*200+(k.asker||0), deniz:false}}; }
/* sefer teklifi: karar hükümdarındır. Oyuncu hükümdar iki ay cevap vermezse divan karar verir */
function arzSans(d,k,il){ const D = d.devletler[k.devlet], s = d.iller[il], S = d.devletler[s.sahip]; return Math.max(.05, Math.min(.92, .22+k.nufuz*.004+k.siyaset*.015+(D.ordu >= S.ordu*(1+s.kale*.05)*1.1 ? .22 : -.16)+(k.birlik&&k.birlik.kom.id===D.hukumdar?(k.birlik.kom.mem-50)*.004:0))); }
function arzKabul(d,k,il){ k.izin = {il, ay:d.ay+6}; const D = d.devletler[k.devlet]; vaka(d, `${D.ad} divanı ${ILLER[il].ad} üzerine sefere karar verdi. Ordunun başında ${k.ad} var.`, "divan"); }
function arzRed(d,k){ k.arzAy = d.ay+2; }

function cihanMi(d){ return !!(SUNUCULAR[d.sunucu]||{}).cihan; }
function hata(m){ return {ok:false, mesaj:m}; }
function oyuncuKarakteri(d, oid){ return Object.values(d.karakterler).find(k=>canli(k)&&k.oyuncu&&k.oyuncu.id===oid); }
function seferHedefleri(d, k){
  const D = d.devletler[k.devlet], r = new Set();
  for (const il of devletIlleri(d, D.id)) for (const n of sinir(d,il)) { const s=d.iller[n]; if (s && s.sahip!==D.id && !D.ittifak[s.sahip]) r.add(n); }
  return [...r];
}
function seferGucu(d, il){ const s = d.iller[il], S = d.devletler[s.sahip]; return {ordu:S.ordu, kale:s.kale, devlet:S.id}; }

/* savaşın kuralları burada belirlenir; telefon da sunucu da aynı savaşı aynı ayarla yürütür */
const COL_ = ["sam","kahire","kudus","bagdat","halep","diyarbakir"], KAR_ = ["erzurum","tebriz","kirim","kefe"];
function savasAyar(sv){
  const I = ILLER[sv.il]||{}, rz = Math.random(), oran = Math.max(.3, Math.min(3, (sv.ordu+2000)/(sv.bizOrdu+2000)));
  return {can:Math.round(500 + sv.kale*90 + Math.sqrt(sv.ordu)*3), guc:Math.max(.8, Math.min(2.8, .7 + oran*.6 + sv.kale*.04)), kale:sv.kale>=6, deniz:!!sv.deniz,
    vakit:sv.darbe||rz<.2 ? "gece" : rz<.42 ? "yagmur" : "", arazi:I.dunya ? I.arazi||"" : COL_.includes(sv.il) ? "col" : KAR_.includes(sv.il) ? "kar" : "", bizCanCarpan:Math.max(.7, Math.min(1.6, 1/Math.sqrt(oran)))};
}
function eylem(d, oyuncu, e, simdi){
  const o = oyuncuKarakteri(d, oyuncu.id); if (o) hazirla(d, o); const e0 = o ? o.emir : 0, s = emir(d, oyuncu, e, simdi), y = oyuncuKarakteri(d, oyuncu.id); if (o && o===y && o.emir < e0) rakipYuru(d, o, e0-o.emir); if (y) hazirla(d, y);
  if (s.savas) { const k = oyuncuKarakteri(d, oyuncu.id); s.savas.ayar = savasAyar(s.savas); s.savas.tohum = Math.random()*4294967296>>>0; k.sefer.ayar = s.savas.ayar; k.sefer.tohum = s.savas.tohum; if (e.ordu) k.sefer.ordu = s.savas.ordum = e.ordu; }
  return s;
}
function emir(d, oyuncu, e, simdi){
  if (!e || !e.tur) return hata("Geçersiz emir");
  if (e.tur === "sec") return karakterSec(d, oyuncu, e.kim);
  if (e.tur === "kariyer") return kariyerBasla(d, oyuncu, e);
  const k = oyuncuKarakteri(d, oyuncu.id);
  if (!k) return hata("Önce bir karakter seç.");
  const D = d.devletler[k.devlet], hk = d.karakterler[D.hukumdar];
  const harca = n => { if ((k.emir||0) < n) return false; k.emir -= n; return true; };
  const hedef = e.kim ? d.karakterler[e.kim] : null;
  switch (e.tur) {
    case "birak": k.oyuncu = null; k.sefer = null; k.birlik = null; vaka(d, `${oyuncu.ad}, ${k.ad} karakterini bıraktı.`); return {ok:true, mesaj:"Karakter bırakıldı."};
    case "arz": { if (!harca(1)) return hata("Emir hakkın yok.");
      const art = Math.round(2 + k.siyaset*0.6 + rnd(0,3)); k.nufuz = Math.min(100, k.nufuz + art); k.sadakat = Math.min(100, k.sadakat+3);
      return {ok:true, mesaj:`Divana arz sundun. Nüfuzun +${art}.`}; }
    case "vergi": { const vali = k.il && d.iller[k.il] && d.iller[k.il].sahip===D.id;
      if (!YETKI.vergi.includes(k.gorev) && !vali) return hata("Vergi toplamaya yetkin yok.");
      if (!harca(1)) return hata("Emir hakkın yok.");
      const iller = YETKI.vergi.includes(k.gorev) ? devletIlleri(d, D.id) : [k.il];
      const m = Math.round(iller.reduce((t,i)=>t+gelir(d,i),0) * (8 + k.siyaset));
      D.hazine += m; k.nufuz = Math.max(0, k.nufuz-1);
      return {ok:true, mesaj:`${m.toLocaleString("tr-TR")} akçe vergi toplandı.`}; }
    case "imar": { const y = imarDurum(d, k, e.il, e.yapi); if (!y) return hata("Bu vilayette imar yetkin yok.");
      if (y.dolu) return hata(`${y.ad} en üst kademede.`);
      if (!y.yeter) return hata(`${y.kasa==="hazine"?"Hazinede":"Kesende"} yeterli akçe yok (${y.bedel.toLocaleString("tr-TR")}).`);
      if (!harca(1)) return hata("Emir hakkın yok.");
      if (y.kasa==="hazine") D.hazine -= y.bedel; else k.kese -= y.bedel; const s = d.iller[e.il];
      if (e.yapi==="sur") s.kale++; else { s.yapi = s.yapi||{}; s.yapi[e.yapi] = y.n+1; }
      k.nufuz = Math.min(100, k.nufuz+2); if (k.rutbe!=null && D.hukumdar!==k.id) itibarVer(k, 4);
      if (y.n+1===y.en) vaka(d, `${ILLER[e.il].ad} şehrinin ${y.ad.toLocaleLowerCase("tr")} yapısı ${k.ad} eliyle tamamlandı.`, "divan");
      return {ok:true, mesaj:`${ILLER[e.il].ad}: ${y.ad} ${y.n+1}. kademe. ${y.etki}.`}; }
    case "elci": { if (!YETKI.vergi.includes(k.gorev)) return hata("Elçiyi hükümdar, sadrazam ya da vezir gönderir.");
      const y = elciDurum(d, k, e.dev), S = d.devletler[e.dev]; if (!y) return hata("Bu devlete elçi gönderilemez.");
      if (y.oyuncu) return hata("Bu devletin başında bir oyuncu var; evlilik teklifiyle yakınlaşabilirsin.");
      D.dost = D.dost||{}; const kay = n => { D.dost[S.id] = Math.max(-50, Math.min(80, y.dost+n)); };
      if (e.is==="hediye") { if (D.hazine < ELCI_BEDEL) return hata(`Hediye için hazinede ${ELCI_BEDEL} akçe gerekir.`); if (!harca(1)) return hata("Emir hakkın yok.");
        const n = Math.round(12 + k.siyaset + rnd(0,8)); D.hazine -= ELCI_BEDEL; S.hazine += ELCI_BEDEL; kay(n); return {ok:true, mesaj:`${S.ad} hediyeni kabul etti. Dostluk +${n}.`}; }
      if (e.is==="ittifak") { if (y.muttefik) return hata("Zaten müttefiksiniz."); if (!harca(1)) return hata("Emir hakkın yok.");
        if (Math.random() < y.ittifakSans) { D.ittifak[S.id] = d.ay+60; S.ittifak[D.id] = d.ay+60; kay(10); vaka(d, `${D.ad} ile ${S.ad} beş yıllık ittifak imzaladı.`, "divan"); return {ok:true, mesaj:`${S.ad} ittifakı kabul etti! Beş yıl birbirinize saldırmazsınız.`}; }
        kay(-4); return {ok:true, mesaj:`${S.ad} ittifakı şimdilik istemiyor. Hediyeyle gönüllerini al.`}; }
      if (e.is==="harac") { if (y.muttefik) return hata("Müttefikinden haraç isteyemezsin."); if (!y.haracSans) return hata("Haraç istemek için ordun onlarınkinin en az bir buçuk katı olmalı."); if ((S.haracAy||0) > d.ay) return hata("Bu devlet yakın zamanda haraç ödedi."); if (!harca(1)) return hata("Emir hakkın yok.");
        kay(-15); if (Math.random() < y.haracSans) { const g = Math.round(Math.max(800, S.hazine*.4)); S.hazine = Math.max(0, S.hazine-g); S.haracAy = d.ay+12; D.hazine += g; k.nufuz = Math.min(100, k.nufuz+4); vaka(d, `${S.ad}, ${D.ad} devletine haraç ödedi.`, "divan"); return {ok:true, mesaj:`${S.ad} boyun eğdi: ${g.toLocaleString("tr-TR")} akçe haraç geldi. Nüfuz +4.`}; }
        k.nufuz = Math.max(0, k.nufuz-2); return {ok:true, mesaj:`${S.ad} haraç istediğini reddetti. Nüfuz -2.`}; }
      return hata("Elçiye ne söyleyeceğini seç."); }
    case "asker": { if (!YETKI.asker.includes(k.gorev)) return hata("Asker toplamaya yetkin yok.");
      if (D.hazine < 2000) return hata("Hazinede yeterli akçe yok (2.000).");
      if (!harca(1)) return hata("Emir hakkın yok.");
      D.hazine -= 2000; const a = 1500 + k.savas*150; D.ordu += a; return {ok:true, mesaj:`${a.toLocaleString("tr-TR")} asker yazıldı.`}; }
    case "seferArz": { const Y = yetki(d,k); if (Y.huk) return hata("Sefer kararı zaten senin."); if (Y.sefer!=="arz") return hata("Sefer teklifini paşalar ve sancak sahipleri sunar.");
      if (!seferHedefleri(d, k).includes(e.il)) return hata("Bu vilayet sınırında değil ya da müttefik."); if (D.ordu < 3000) return hata("Ordu çok zayıf (en az 3.000 asker).");
      if (k.izin && k.izin.ay >= d.ay) return hata(`${ILLER[k.izin.il].ad} seferi için iznin var; önce onu tamamla.`); if ((k.arzAy||0) > d.ay) return hata("Hükümdar teklifini yeni reddetti. Biraz bekle, nüfuz topla."); d.arz = d.arz||[]; if (d.arz.some(a=>a.kim===k.id)) return hata("Bekleyen bir sefer teklifin var.");
      if (!harca(1)) return hata("Emir hakkın yok.");
      if (hk && hk.oyuncu) { d.arz.push({id:"a"+(d.sonId++), kim:k.id, il:e.il, ay:d.ay}); mektup(d, hk.oyuncu.id, `${k.ad}, ${ILLER[e.il].ad} üzerine sefer teklif ediyor. Kararın bekleniyor.`); return {ok:true, mesaj:"Teklifin hükümdara iletildi. Kararı bekle."}; }
      if (Math.random() < arzSans(d,k,e.il)) { arzKabul(d,k,e.il); return {ok:true, mesaj:`Hükümdar onay verdi! ${ILLER[e.il].ad} seferinin komutanı sensin.`}; }
      arzRed(d,k); return {ok:true, mesaj:"Hükümdar bu seferi uygun görmedi."}; }
    case "arzCevap": { if (D.hukumdar!==k.id) return hata("Sefere yalnız hükümdar karar verir."); const a = (d.arz||[]).find(x=>x.id===e.teklif), G = a && d.karakterler[a.kim]; if (!a || !canli(G) || G.devlet!==k.devlet) return hata("Bu teklif artık geçerli değil.");
      d.arz = d.arz.filter(x=>x!==a); if (e.kabul && d.iller[a.il].sahip!==D.id) { arzKabul(d,G,a.il); mektup(d, G.oyuncu&&G.oyuncu.id, `Hükümdar ${ILLER[a.il].ad} seferine izin verdi. Ordu seni bekliyor.`); return {ok:true, mesaj:`${G.ad} ${ILLER[a.il].ad} seferine çıkacak.`}; }
      arzRed(d,G); mektup(d, G.oyuncu&&G.oyuncu.id, "Hükümdar sefer teklifini reddetti."); return {ok:true, mesaj:"Teklif reddedildi."}; }
    case "birlik": return birlikEmri(d, k, e, harca, oyuncu, simdi);
    case "sefer": { const izin = k.izin && k.izin.il===e.il && k.izin.ay >= d.ay;
      if (D.hukumdar!==k.id && !izin) return hata(yetki(d,k).sefer ? "Sefere hükümdar karar verir. Önce sefer teklifini ona arz et." : "Sefere hükümdar karar verir. Birliğinde yüksel, sözün divanda geçsin.");
      if (!seferHedefleri(d, k).includes(e.il)) return hata("Bu vilayet sınırında değil ya da müttefik.");
      if (D.ordu < 3000) return hata("Ordu çok zayıf (en az 3.000 asker).");
      if (!harca(2)) return hata("Sefer için 2 emir gerekir.");
      k.izin = null; const g = seferGucu(d, e.il); k.sefer = {il:e.il, t:simdi, tur:"sefer", savunan:g.devlet};
      return {ok:true, mesaj:"Ordu yola çıktı!", savas:{il:e.il, ad:ILLER[e.il].ad, dusman:d.devletler[g.devlet].ad, renk:d.devletler[g.devlet].renk, ordu:g.ordu, kale:g.kale, bizOrdu:D.ordu, deniz:ILLER[e.il].dunya ? !sinir(d,e.il).some(i=>d.iller[i]&&d.iller[i].sahip===D.id&&ILLER[i].ada===ILLER[e.il].ada) : !!ILLER[e.il].deniz, dusDev:g.devlet}}; }
    case "isyan": { if (k.gorev==="hukumdar") return hata("Zaten hükümdarsın.");
      if (k.nufuz < 60) return hata("İsyan için en az 60 nüfuz gerekir.");
      if (!harca(2)) return hata("İsyan için 2 emir gerekir.");
      k.sefer = {tur:"isyan", t:simdi};
      return {ok:true, mesaj:"İsyan bayrağı açıldı!", savas:{isyan:true, ad:D.ad+" tahtı", dusman:`${hk?hk.ad:"Hükümdar"} sadıkları`, renk:"#5a1a1a", ordu:Math.floor(D.ordu*0.5), kale:6, bizOrdu:Math.floor(D.ordu*k.nufuz/150)}}; }
    case "savasSonuc": { const s = k.sefer; if (!s) return hata("Süren bir savaş yok.");
      k.sefer = null; if (simdi - s.t < 15000) return hata("Savaş geçersiz sayıldı.");
      const zafer = !!e.zafer, kayip = Math.max(0, Math.min(1, +e.kayip||0.3));
      if (s.tur === "akin") {
        if (zafer) { const g = Math.round((ILLER[s.il]?ILLER[s.il].gelir:8) * rnd(15,30)); k.kese = (k.kese||0)+g; const a = itibarVer(k, rnd(14,22)); k.nufuz = Math.min(100,k.nufuz+3);
          if (Math.random()<.25) k.savas = Math.min(10,k.savas+1);
          return {ok:true, mesaj:`Akın başarılı! ${g} akçe ganimet, itibar +${a}.`}; }
        k.itibar = Math.max(0,(k.itibar||0)-3);
        if (Math.random()<0.06) { olum(d, k, "savas"); return {ok:true, mesaj:"Akında şehit düştün..."}; }
        return {ok:true, mesaj:"Akın püskürtüldü. İtibar -3."}; }
      if (s.tur === "bagimsizlik") {
        if (zafer && d.iller[s.il] && d.iller[s.il].sahip===D.id && D.hukumdar!==k.id) { const Y = devletKur(d, k, s.il, s.ad); return {ok:true, mesaj:`${Y.ad} kuruldu! Taht artık senin.`}; }
        if (zafer) return {ok:true, mesaj:"Durum değişti; bağımsızlık ilan edilemedi."};
        if (Math.random()<0.45) { vaka(d, `${k.ad} bağımsızlık ilan etti ama yenildi ve idam edildi.`, "kelle"); olum(d, k, "idam"); return {ok:true, mesaj:"Ayaklanma bastırıldı. Kellen alındı..."}; }
        if (k.il && d.iller[k.il]) d.iller[k.il].vali = null; k.il = null; if (k.rutbe!=null) k.rutbe = Math.min(k.rutbe, 4); k.nufuz = Math.max(0,k.nufuz-20);
        vaka(d, `${k.ad} bağımsızlık ilan etti ama yenildi; affedildi, sancağı elinden alındı.`, "taht");
        return {ok:true, mesaj:"Yenildin ama affedildin. Sancağın elinden alındı."}; }
      if (s.tur === "isyan") {
        if (zafer) { const eski = hk; vaka(d, `${k.ad} isyan edip tahtı ele geçirdi! ${eski?eski.ad:""} tahttan indirildi.`, "taht");
          if (eski) { eski.gorev = "bey"; if (eski.oyuncu) mektup(d, eski.oyuncu.id, `${k.ad} isyanla tahtını aldı!`); }
          D.hukumdar = k.id; k.gorev = "hukumdar"; if (k.il){ d.iller[k.il].vali=null; k.il=null; } k.nufuz = Math.min(100,k.nufuz+15);
          if (s.darbe) vaka(d, `Darbe! ${k.ad} ${D.ad} tahtına oturdu.`, "buyuk");
          for (const c of Object.values(d.karakterler)) if (canli(c)&&c.baba===k.id&&c.devlet===D.id) c.gorev = c.cins==="e"?"sehzade":"sultan";
          D.ordu = Math.floor(D.ordu*0.8);
          return {ok:true, mesaj:"Taht senin!"}; }
        vaka(d, `${k.ad} isyan etti ama yenildi ve yakalandı.`, "taht");
        olum(d, k, "idam"); return {ok:true, mesaj:"İsyan bastırıldı. Kellen alındı..."}; }
      const S = d.devletler[d.iller[s.il].sahip];
      D.ordu = Math.max(0, Math.floor(D.ordu*(1-kayip*0.35)));
      if (zafer && d.iller[s.il].sahip !== D.id) {
        S.ordu = Math.max(0, Math.floor(S.ordu*0.7));
        ilDegis(d, s.il, D.id, `${unvan(d,k)} ${k.ad} komutasındaki ${D.ad} ordusu ${ILLER[s.il].ad} vilayetini fethetti!`);
        k.nufuz = Math.min(100, k.nufuz+10); D.hazine += ILLER[s.il].gelir*150;
        return {ok:true, mesaj:`${ILLER[s.il].ad} fethedildi! Nüfuz +10.`}; }
      vaka(d, `${k.ad}, ${ILLER[s.il].ad} önlerinde yenildi.`, "savas"); k.nufuz = Math.max(0, k.nufuz-5);
      if (Math.random()<0.08) { olum(d, k, "savas"); return {ok:true, mesaj:"Savaşta şehit düştün..."}; }
      return {ok:true, mesaj:"Sefer başarısız. Nüfuz -5."}; }
    case "ata": { if (D.hukumdar!==k.id) return hata("Atamayı yalnız hükümdar yapar.");
      if (!hedef || !canli(hedef) || hedef.devlet!==D.id || hedef.id===k.id) return hata("Geçersiz kişi.");
      if (!["sadrazam","vezir","kaptan","serasker"].includes(e.gorev)) return hata("Geçersiz makam.");
      if (hedef.cins!=="e" || yas(d,hedef)<16) return hata("Bu makama atanamaz.");
      if (!harca(1)) return hata("Emir hakkın yok.");
      if (e.gorev==="sadrazam"||e.gorev==="kaptan") for (const c of Object.values(d.karakterler)) if (canli(c)&&c.devlet===D.id&&c.gorev===e.gorev) c.gorev="vezir";
      hedef.gorev = e.gorev; if (hedef.rutbe!=null) hedef.rutbe = Math.max(hedef.rutbe, e.gorev==="sadrazam"?8:7); hedef.sadakat = Math.min(100, hedef.sadakat+15); hedef.nufuz = Math.min(100, hedef.nufuz+8);
      vaka(d, `${k.ad}, ${hedef.ad} için ${unvan(d,hedef)} beratı verdi.`, "divan");
      mektup(d, hedef.oyuncu&&hedef.oyuncu.id, `${unvan(d,hedef)} makamına atandın!`);
      return {ok:true, mesaj:`${hedef.ad} artık ${unvan(d,hedef)}.`}; }
    case "azlet": { if (D.hukumdar!==k.id) return hata("Azli yalnız hükümdar yapar.");
      if (!hedef || hedef.devlet!==D.id || !["sadrazam","vezir","kaptan","serasker"].includes(hedef.gorev)) return hata("Bu kişi azledilemez.");
      if (!harca(1)) return hata("Emir hakkın yok.");
      hedef.gorev="bey"; if (hedef.rutbe!=null) hedef.rutbe = Math.min(hedef.rutbe, 6); hedef.sadakat = Math.max(0,hedef.sadakat-30); hedef.nufuz = Math.max(0,hedef.nufuz-10);
      vaka(d, `${hedef.ad} makamından azledildi.`, "divan"); mektup(d, hedef.oyuncu&&hedef.oyuncu.id, "Makamından azledildin!");
      return {ok:true, mesaj:`${hedef.ad} azledildi.`}; }
    case "sancak": { if (D.hukumdar!==k.id) return hata("Sancağı yalnız hükümdar verir.");
      if (!hedef || !canli(hedef) || hedef.devlet!==D.id || hedef.cins!=="e" || hedef.id===k.id) return hata("Geçersiz kişi.");
      if (!d.iller[e.il] || d.iller[e.il].sahip!==D.id || e.il===D.baskent) return hata("Bu vilayet verilemez.");
      if (!harca(1)) return hata("Emir hakkın yok.");
      if (hedef.il && d.iller[hedef.il]) d.iller[hedef.il].vali=null;
      const eskiV = d.iller[e.il].vali && d.karakterler[d.iller[e.il].vali]; if (eskiV) eskiV.il=null;
      d.iller[e.il].vali = hedef.id; hedef.il = e.il; hedef.nufuz=Math.min(100,hedef.nufuz+5);
      vaka(d, `${hedef.ad}, ${ILLER[e.il].ad} sancağına gönderildi.`, "divan"); mektup(d, hedef.oyuncu&&hedef.oyuncu.id, `${ILLER[e.il].ad} sancağı sana verildi.`);
      return {ok:true, mesaj:`${hedef.ad} artık ${ILLER[e.il].ad} sancakbeyi.`}; }
    case "idam": { if (D.hukumdar!==k.id) return hata("Kelle almaya yalnız hükümdar karar verir.");
      if (!hedef || !canli(hedef) || hedef.devlet!==D.id || hedef.id===k.id) return hata("Geçersiz kişi.");
      if (!harca(2)) return hata("Ferman için 2 emir gerekir.");
      olum(d, hedef, "idam"); k.nufuz = Math.max(0, k.nufuz - (hedef.nufuz>50?8:2));
      for (const c of Object.values(d.karakterler)) if (canli(c)&&c.devlet===D.id&&c.id!==k.id) c.sadakat=Math.max(0,c.sadakat-4);
      return {ok:true, mesaj:`${hedef.ad} idam edildi.`}; }
    case "entrika": { if (!hedef || !canli(hedef) || hedef.devlet!==D.id || hedef.id===k.id) return hata("Geçersiz hedef.");
      if (!harca(1)) return hata("Emir hakkın yok.");
      const sans = 0.35 + (k.siyaset - hedef.siyaset)*0.06 + (k.nufuz-hedef.nufuz)*0.004;
      if (Math.random() < sans) { hedef.nufuz = Math.max(0, hedef.nufuz-12); hedef.sadakat = Math.max(0,hedef.sadakat-5);
        let ek = "";
        if (["sadrazam","vezir","kaptan"].includes(hedef.gorev) && hk && !hk.oyuncu && Math.random()<.35) { hedef.gorev="bey"; ek=` ${hedef.ad} makamından azledildi!`; vaka(d, `Entrikalar sonucu ${hedef.ad} azledildi.`, "divan"); }
        mektup(d, hedef.oyuncu&&hedef.oyuncu.id, "Sarayda aleyhine kuyu kazılıyor; nüfuzun azaldı.");
        return {ok:true, mesaj:`Entrika işe yaradı. ${hedef.ad} nüfuz kaybetti.${ek}`}; }
      k.nufuz = Math.max(0, k.nufuz-8); mektup(d, hedef.oyuncu&&hedef.oyuncu.id, `${k.ad} sana karşı entrika çevirdi ama yakalandı.`);
      return {ok:true, mesaj:"Entrika ortaya çıktı! Nüfuz -8."}; }
    case "himaye": { if (!hedef || !canli(hedef) || hedef.id===k.id) return hata("Geçersiz kişi.");
      if (!harca(1)) return hata("Emir hakkın yok.");
      const a = 4 + Math.round(k.nufuz/15); hedef.nufuz = Math.min(100, hedef.nufuz+a); k.nufuz=Math.max(0,k.nufuz-2);
      return {ok:true, mesaj:`${hedef.ad} himayende. Nüfuzu +${a}.`}; }
    case "evlilik": { const kimin = e.kimin ? d.karakterler[e.kimin] : k;
      if (!kimin || !canli(kimin) || (kimin.id!==k.id && kimin.baba!==k.id && kimin.anne!==k.id)) return hata("Yalnız kendini ya da çocuğunu evlendirebilirsin.");
      if (!hedef || !canli(hedef) || hedef.cins===kimin.cins) return hata("Geçersiz eş adayı.");
      if (yas(d,kimin)<18 || yas(d,hedef)<18) return hata("Evlilik için yaş küçük.");
      if (hedef.es.some(x=>canli(d.karakterler[x])) && hedef.cins==="k") return hata("Aday zaten evli.");
      if (kimin.es.some(x=>canli(d.karakterler[x])) && kimin.cins==="k") return hata("Zaten evli.");
      if (d.teklifler.some(t=>t.kime===hedef.id&&t.durum==="bekliyor")) return hata("Bu adaya bekleyen bir teklif var.");
      if (!harca(1)) return hata("Emir hakkın yok.");
      const karar = hedef.oyuncu ? hedef : (()=>{ const HD = d.devletler[hedef.devlet]; const ana = hedef.baba && d.karakterler[hedef.baba]; return (ana&&canli(ana)&&ana.oyuncu)?ana:(d.karakterler[HD.hukumdar]&&d.karakterler[HD.hukumdar].oyuncu?d.karakterler[HD.hukumdar]:null); })();
      if (karar) { const t = {id:"t"+(d.sonId++), tur:"evlilik", kimden:k.id, kimin:kimin.id, kime:hedef.id, karar:karar.id, durum:"bekliyor", ay:d.ay};
        d.teklifler.push(t); mektup(d, karar.oyuncu.id, `${k.ad}, ${kimin.ad} ile ${hedef.ad} arasında evlilik teklif ediyor.`);
        return {ok:true, mesaj:"Teklif iletildi; cevap bekleniyor."}; }
      const HD = d.devletler[hedef.devlet];
      let sans = 0.3 + kimin.nufuz*0.004 + k.nufuz*0.003 + (devletIlleri(d,D.id).length - devletIlleri(d,HD.id).length)*0.03 + (D.din===HD.din?0.15:-0.05);
      if (kimin.rutbe != null && D.hukumdar !== kimin.id) sans += (kimin.rutbe-5)*0.07 - (HD.hukumdar===hedef.baba ? 0.08 : 0);
      if (Math.random() < sans) { kimin.cins==="e" ? evlen(d, kimin, hedef) : evlen(d, hedef, kimin); return {ok:true, mesaj:"Teklif kabul edildi! Düğün davulları çalıyor."}; }
      return {ok:true, mesaj:`${HD.ad} teklifi reddetti.`}; }
    case "cevap": { const t = d.teklifler.find(x=>x.id===e.teklif && x.durum==="bekliyor"); if (!t || t.karar!==k.id) return hata("Teklif bulunamadı.");
      if (t.tur==="terfi") { t.durum = e.kabul ? "kabul" : "ret"; const G = d.karakterler[t.kimden];
        if (!canli(G) || G.rutbe !== t.rutbe-1 || G.devlet !== k.devlet) return {ok:true, mesaj:"Bu dilekçe artık geçersiz."};
        if (e.kabul) { rutbeUygula(d, G, t.rutbe); return {ok:true, mesaj:`${G.ad} terfi etti.`}; }
        mektup(d, G.oyuncu&&G.oyuncu.id, "Terfi dilekçen hükümdar tarafından reddedildi."); return {ok:true, mesaj:"Dilekçe reddedildi."}; }
      t.durum = e.kabul ? "kabul" : "ret"; const A = d.karakterler[t.kimin], B = d.karakterler[t.kime], G = d.karakterler[t.kimden];
      if (e.kabul && canli(A) && canli(B)) { A.cins==="e" ? evlen(d, A, B) : evlen(d, B, A); mektup(d, G&&G.oyuncu&&G.oyuncu.id, `Evlilik teklifin kabul edildi: ${A.ad} ve ${B.ad}.`); return {ok:true, mesaj:"Evlilik kabul edildi."}; }
      mektup(d, G&&G.oyuncu&&G.oyuncu.id, `Evlilik teklifin reddedildi.`); return {ok:true, mesaj:"Teklif reddedildi."}; }
    case "olay": { const o = k.olay; if (!o || o.id!==e.id) return hata("Bu karar artık geçerli değil.");
      const s = o.secenek[e.secim|0]; if (!s) return hata("Geçersiz seçim."); k.olay = null; const f = s.etki||{};
      if (f.hazine) { if (f.hazine<0 && D.hazine < -f.hazine) { k.olay = o; return hata("Hazinede yeterli akçe yok."); } D.hazine += f.hazine; }
      if (f.ordu) D.ordu = Math.max(0, D.ordu + f.ordu);
      if (f.nufuz) k.nufuz = Math.max(0, Math.min(100, k.nufuz + f.nufuz));
      if (f.sadakat) k.sadakat = Math.max(0, Math.min(100, k.sadakat + f.sadakat));
      if (f.emir) k.emir = Math.max(0, Math.min(EMIR_MAX+2, k.emir + f.emir));
      if (f.kese) { if (f.kese<0 && (k.kese||0) < -f.kese) { k.olay = o; return hata("Kesende yeterli akçe yok."); } k.kese = (k.kese||0) + f.kese; }
      if (f.itibar) itibarVer(k, f.itibar);
      if (f.savas) k.savas = Math.min(10, k.savas + f.savas);
      if (f.kardesKatli) { const ks = Object.values(d.karakterler).filter(c=>canli(c)&&c.devlet===D.id&&c.cins==="e"&&c.baba&&c.baba===k.baba&&c.id!==k.id);
        ks.forEach(c=>olum(d, c, "idam")); vaka(d, `${k.ad} nizam-ı âlem için ${ks.length} kardeşinin kellesini aldırdı.`, "kelle"); }
      if (f.isyan) { k.emir = Math.max(k.emir, 2); return emir(d, oyuncu, {tur:"isyan"}, simdi); }
      return {ok:true, mesaj:"Karar verildi."}; }
    case "hizmet": { if (k.rutbe == null) return hata("Bu karakterin bir rütbe yolu yok.");
      const is = e.is;
      if (is === "calis") { if (!harca(1)) return hata("Emir hakkın yok.");
        const g = Math.round(25 + k.rutbe*35*rnd(.8,1.3)); k.kese = (k.kese||0)+g; const a = itibarVer(k, rnd(3,5));
        return {ok:true, mesaj:`${k.rutbe<=1?"Alın teriyle":"Görevinde"} çalıştın. +${g} akçe, itibar +${a}.`}; }
      if (is === "talim") { if (!harca(1)) return hata("Emir hakkın yok.");
        const a = itibarVer(k, rnd(2,4)); let ek = ""; if (k.savas < 10 && Math.random() < .3) { k.savas++; ek = " Savaş becerin arttı!"; }
        return {ok:true, mesaj:`Talim yaptın. İtibar +${a}.${ek}`}; }
      if (is === "hediye") { const b = 100 + k.rutbe*80; if ((k.kese||0) < b) return hata(`Hediye için ${b} akçe gerekir.`);
        if (!harca(1)) return hata("Emir hakkın yok.");
        k.kese -= b; const a = itibarVer(k, rnd(8,12)); k.sadakat = Math.min(100, k.sadakat+3); if (k.birlik) k.birlik.kom.mem = Math.min(100, k.birlik.kom.mem+10);
        return {ok:true, mesaj:`Amirine hediye sundun (-${b} akçe). İtibar +${a}.`}; }
      if (is === "harac") { if (!k.il || !d.iller[k.il] || d.iller[k.il].sahip!==D.id) return hata("Haraç için kendi toprağın olmalı.");
        if (!harca(1)) return hata("Emir hakkın yok.");
        const g = Math.round(ILLER[k.il].gelir * rnd(18,28) * (k.derebeyi?1.4:1)); k.kese = (k.kese||0)+g; k.nufuz = Math.max(0, k.nufuz-1); k.sadakat = Math.max(0, k.sadakat-2); const a = itibarVer(k, 2);
        return {ok:true, mesaj:`${ILLER[k.il].ad} reayasından ${g} akçe topladın. İtibar +${a}.`}; }
      if (is === "besle") { if (!k.il) return hata("Asker beslemek için toprağın olmalı."); if ((k.kese||0) < 500) return hata("Asker beslemek için 500 akçe gerekir.");
        if (!harca(1)) return hata("Emir hakkın yok.");
        k.kese -= 500; const a = 500 + k.savas*60; k.asker = (k.asker||0) + a; k.nufuz = Math.min(100, k.nufuz+1);
        return {ok:true, mesaj:`${a} sekban kapına yazıldı. Askerin: ${k.asker}.`}; }
      if (is === "akin") { if (k.rutbe < 2) return hata("Akına çıkmak için en az asker olmalısın.");
        if (k.rutbe < 4) return k.birlik && k.birlik.emir && k.birlik.emir.tur==="akin" ? birlikEmri(d, k, {is:"emir"}, harca, oyuncu, simdi) : hata("Akına birlik komutanı karar verir. Emir gelince çıkarsın.");
        return akinAc(d, k, harca, simdi); }
      return hata("Bilinmeyen görev."); }
    case "terfi": { if (k.rutbe == null) return hata("Bu karakterin bir rütbe yolu yok.");
      if (k.rutbe >= 8 || D.hukumdar===k.id) return hata("Çıkılacak daha yüksek bir rütbe yok.");
      const esik = terfiEsik(k), b = k.birlik, r0 = k.rutbe; if ((k.itibar||0) < esik) return hata(`Terfi için ${esik} itibar gerekir.`);
      if (b && r0 < 6 && b.kom.mem < 40) return hata(`${kisiAdi(d,b.kom)} seni önermiyor. Önce gözüne gir (memnuniyet en az 40).`);
      if (yas(d,k) < 15 && k.rutbe >= 1) return hata("Terfi için yaşın küçük.");
      if (!harca(1)) return hata("Emir hakkın yok.");
      const yeni = k.rutbe + 1;
      if (b && r0 < 6 && b.rak && b.rak.iti > k.itibar && Math.random() < .5) { const ra = kisiAdi(d,b.rak); k.itibar = Math.floor(k.itibar*.88); yeniRakip(d,k,.6); return {ok:true, mesaj:`${kisiAdi(d,b.kom)} bu kez öndeki rakibin ${ra} için berat yazdı. Sıra sende, yılma.`}; }
      if (yeni >= 7) {
        if (hk && hk.oyuncu && hk.id !== k.id) { if (d.teklifler.some(t=>t.tur==="terfi"&&t.kimden===k.id&&t.durum==="bekliyor")) return hata("Bekleyen bir dilekçen var.");
          d.teklifler.push({id:"t"+(d.sonId++), tur:"terfi", kimden:k.id, karar:hk.id, rutbe:yeni, durum:"bekliyor", ay:d.ay});
          mektup(d, hk.oyuncu.id, `${k.ad} ${rutbeler(D)[yeni]} olmak için dilekçe sundu.`);
          return {ok:true, mesaj:"Dilekçen hükümdara iletildi."}; }
        const sans = Math.min(.92, .35 + k.sadakat*0.003 + k.nufuz*0.004 + k.siyaset*0.02);
        if (Math.random() > sans) { k.itibar = Math.floor(k.itibar*0.85); return {ok:true, mesaj:"Hükümdar bu kez terfini uygun görmedi. Nüfuz topla, yeniden dene."}; }
      }
      rutbeUygula(d, k, yeni); return {ok:true, mesaj:`Tebrikler! Yeni rütben: ${unvan(d,k)}.`}; }
    case "darbe": { if (D.hukumdar===k.id) return hata("Zaten hükümdarsın.");
      if (!((k.rutbe!=null && k.rutbe>=4) || ["vezir","sadrazam","serasker","kaptan"].includes(k.gorev))) return hata("Darbe için en az "+rutbeler(D)[4]+" ya da vezir olmalısın.");
      if (k.nufuz < 40) return hata("Darbe için en az 40 nüfuz gerekir.");
      if (!harca(2)) return hata("Darbe için 2 emir gerekir.");
      k.sefer = {tur:"isyan", t:simdi, darbe:1};
      vaka(d, `${D.ad} başkentinde kazanlar kalktı! ${k.ad} darbe başlattı.`, "taht");
      return {ok:true, mesaj:"Darbe başladı!", savas:{isyan:true, darbe:true, ad:D.ad+" sarayı", dusman:`${hk?hk.ad:"Hükümdar"} muhafızları`, renk:"#5a1a1a", ordu:Math.floor(D.ordu*0.3)+2000, kale:7, bizOrdu:Math.floor(D.ordu*(0.2+0.05*(k.rutbe||5))*(0.5+k.nufuz/100))}}; }
    case "bagimsizlik": { if (D.hukumdar===k.id) return hata("Zaten hükümdarsın.");
      if (!k.il || !d.iller[k.il] || d.iller[k.il].sahip!==D.id) return hata("Bağımsızlık için bir sancağın olmalı.");
      if (k.il === D.baskent) return hata("Başkentte bağımsızlık ilan edilemez.");
      if (k.nufuz < 35) return hata("Bağımsızlık için en az 35 nüfuz gerekir.");
      if (!harca(2)) return hata("Bağımsızlık için 2 emir gerekir.");
      const ad = temizAd(e.ad, 24) || (k.ad.split(" ")[0] + (D.din==="h" ? " Prensliği" : "oğulları"));
      k.sefer = {tur:"bagimsizlik", il:k.il, t:simdi, ad};
      return {ok:true, mesaj:"Bağımsızlık ilan edildi! Cezalandırma ordusu geliyor.", savas:{il:k.il, ad:ILLER[k.il].ad, bagimsizlik:true, dusman:D.ad+" ordusu", renk:D.renk, ordu:Math.floor(D.ordu*0.18)+2000, kale:Math.max(3, d.iller[k.il].kale), bizOrdu:ILLER[k.il].gelir*500 + (k.rutbe||5)*1200 + k.nufuz*60 + (k.asker||0)*1.5, deniz:false}}; }
    case "bekle": { if (!e.yerel) return hata("Yalnız tek kişilik dünyada."); birAy(d); d.tSon = simdi; return {ok:true, mesaj:"Bir ay geçti."}; }
  }
  return hata("Bilinmeyen emir.");
}
const KOKEN = { asker:k=>{ k.savas = Math.min(10,k.savas+2); }, tuccar:k=>{ k.kese = Math.round(k.kese*2+150); }, alim:k=>{ k.siyaset = Math.min(10,k.siyaset+2); }, soylu:k=>{ k.nufuz = Math.min(100,k.nufuz+8); } };
function kariyerBasla(d, oyuncu, e){
  const D = d.devletler[e.devlet]; if (!D || !devletIlleri(d, D.id).length) return hata("Bu devlet artık yok.");
  const r = Math.max(0, Math.min(5, e.rutbe|0));
  const ad = temizAd(e.ad, 18) || sec((ISIM[D.kul]||ISIM[D.din==="h"?"h":"m"]).e);
  const k = K("k"+(d.sonId++), ad, "e", yil(d) - BASLA_YAS[r] - Math.floor(rnd(0,2)), D.id, "asker",
    {nufuz:[5,8,15,25,40,45][r], savas:Math.min(10,Math.ceil(rnd(2,5))+r), siyaset:Math.ceil(rnd(2,6))+(r===5?2:0), sadakat:r===5?45:70, rutbe:r, itibar:0, kolay:BASLA_KOLAY[r], kese:[50,100,300,800,2000,3000][r], asker:r===5?2500:0, emir:4});
  if (r === 5) { const bos = devletIlleri(d, D.id).filter(i=>{ const v = d.iller[i].vali && d.karakterler[d.iller[i].vali]; return i!==D.baskent && !(v && canli(v) && v.oyuncu && v.oyuncu.id!==oyuncu.id); }); if (!bos.length) return hata("Bu devlette derebeyiliğe uygun bir toprak yok.");
    const il = bos.filter(i=>!d.iller[i].vali)[0] || sec(bos); const eV = d.iller[il].vali && d.karakterler[d.iller[il].vali]; if (eV) eV.il = null;
    d.iller[il].vali = k.id; k.il = il; k.gorev = "bey"; k.derebeyi = 1; }
  if (KOKEN[e.koken]) KOKEN[e.koken](k);
  const eski = oyuncuKarakteri(d, oyuncu.id); if (eski) { eski.oyuncu = null; eski.sefer = null; }
  k.oyuncu = {id:oyuncu.id, ad:oyuncu.ad}; d.karakterler[k.id] = k;
  vaka(d, `${oyuncu.ad}, ${D.ad} topraklarında ${rutbeAd(d,k).toLowerCase()} ${k.ad} olarak yola çıktı.`, "oyuncu");
  mektup(d, oyuncu.id, r===5 ? `${ILLER[k.il].ad} senin toprağın. Kalen, hazinen ve ${k.asker} kişilik kendi askerin var. Haraç topla, asker besle; ister devlete hizmet et, ister bağımsızlığını ilan et.` : r===0 ? "Bir köyde doğdun. Çalış, talim yap, ocağa gir; belki bir gün paşa, belki sultan olursun." : `${rutbeAd(d,k)} olarak göreve başladın. Yükselişin daha hızlı olacak.`);
  return {ok:true, mesaj:`Yolun başladı: ${rutbeAd(d,k)} ${k.ad}.`};
}
function rutbeUygula(d, k, yeni){
  const D = d.devletler[k.devlet], m = D.din!=="h";
  k.itibar = Math.max(0, (k.itibar||0) - (k.rutbe<8?terfiEsik(k):0)); k.rutbe = yeni; if (yeni !== 5) k.derebeyi = 0; k.nufuz = Math.min(100, k.nufuz + 3 + yeni*2);
  if (yeni <= 4) k.gorev = "asker";
  else if (yeni <= 6) { k.gorev = "bey";
    if (!k.il) { const bos = devletIlleri(d, D.id).filter(i=>i!==D.baskent && !d.iller[i].vali); const il = bos.length ? sec(bos) : null; if (il) { d.iller[il].vali = k.id; k.il = il; } }
    if (yeni === 6 && m && !/ Paşa$/.test(k.ad)) k.ad += " Paşa"; }
  else if (yeni >= 7 && k.il && d.iller[k.il]) { d.iller[k.il].vali = null; k.il = null; }
  if (yeni === 7) { k.gorev = "vezir"; if (m && !/ Paşa$/.test(k.ad)) k.ad += " Paşa"; }
  else if (yeni === 8) { for (const c of Object.values(d.karakterler)) if (canli(c)&&c.devlet===D.id&&c.gorev==="sadrazam") c.gorev = "vezir"; k.gorev = "sadrazam"; }
  if (yeni >= 4) vaka(d, `${k.ad}, ${unvan(d,k)} rütbesine yükseldi.${k.il&&yeni<=6?" "+ILLER[k.il].ad+" sancağı ona verildi.":""}`, "divan");
  mektup(d, k.oyuncu&&k.oyuncu.id, `Terfi ettin. Yeni rütben: ${unvan(d,k)}.${k.il&&yeni===5?" Sancağın: "+ILLER[k.il].ad+".":""}`);
}
function devletKur(d, k, il, ad){
  const E = d.devletler[k.devlet], id = "y"+(d.sonId++);
  const kullan = new Set(Object.values(d.devletler).map(x=>x.renk)); const renk = YENI_RENK.find(r=>!kullan.has(r)) || sec(YENI_RENK);
  const ordu = Math.floor(ILLER[il].gelir*900 + k.nufuz*150 + (k.rutbe||4)*1500 + (k.asker||0)); k.asker = 0;
  d.devletler[id] = {id, ad, renk, kul:E.kul, din:E.din, unvan:E.din==="h"?"Prens":"Bey", hazine:2000 + ILLER[il].gelir*200, ordu, hukumdar:k.id, baskent:il, ittifak:{}, yeni:1, koruma:d.ay+36};
  E.ordu = Math.max(0, Math.floor(E.ordu*0.85));
  const eskiDev = k.devlet; k.devlet = id; k.gorev = "hukumdar";
  ilDegis(d, il, id, `${k.ad}, ${ILLER[il].ad}'da bağımsızlığını ilan etti. ${ad} kuruldu!`); k.il = null; k.nufuz = Math.min(100, k.nufuz+10);
  for (const c of Object.values(d.karakterler)) if (canli(c) && c.devlet===eskiDev && (k.es.includes(c.id) || ((c.baba===k.id||c.anne===k.id) && !c.oyuncu))) { c.devlet = id; if (c.baba===k.id||c.anne===k.id) c.gorev = c.cins==="e"?"sehzade":(E.din==="h"?"prenses":"sultan"); }
  const hk = d.karakterler[E.hukumdar]; mektup(d, hk&&hk.oyuncu&&hk.oyuncu.id, `${k.ad} ${ILLER[il].ad}'da isyan edip ${ad} devletini kurdu!`);
  return d.devletler[id];
}
function karakterSec(d, oyuncu, kim){
  const k = d.karakterler[kim];
  if (!k || !canli(k)) return hata("Bu karakter yaşamıyor.");
  if (k.oyuncu && k.oyuncu.id !== oyuncu.id) return hata(`Bu karakter ${k.oyuncu.ad} tarafından oynanıyor.`);
  if (yas(d,k) < 12) return hata("Bu karakter henüz çocuk.");
  const eski = oyuncuKarakteri(d, oyuncu.id); if (eski && eski.id!==k.id) { eski.oyuncu = null; eski.sefer = null; } if (!k.oyuncu) k.sefer = null;
  k.oyuncu = {id:oyuncu.id, ad:oyuncu.ad}; if (k.emir == null) k.emir = 4;
  vaka(d, `${oyuncu.ad}, ${unvan(d,k)} ${k.ad} olarak tarihe adım attı.`, "oyuncu");
  return {ok:true, mesaj:`Artık ${k.ad} sensin.`};
}
// istemciye gönderilecek görünüm. Ortak kısım herkese aynıdır; başkasının kimliği, süren savaşı ve karar anı içinde yer almaz
function kamu(d){ const ks = {}; for (const id in d.karakterler) { const k = d.karakterler[id]; ks[id] = k.oyuncu||k.sefer||k.olay||k.birlik||k.izin ? Object.assign({}, k, {sefer:null, olay:null, birlik:undefined, izin:undefined, arzAy:undefined, oyuncu:k.oyuncu?{ad:k.oyuncu.ad,id:k.oyuncu.id}:null}) : k; }
  return {sunucu:d.sunucu, ad:d.ad, tarih:tarih(d), yilNow:d.yil + (d.ayBas+d.ay)/12, ay:d.ay, karakterler:ks, devletler:d.devletler, iller:d.iller, vaka:d.vaka.slice(0,80)}; }
function ozel(d, oid, simdi){ const b = oyuncuKarakteri(d, oid), id = b ? b.id : null;
  return {ayKalan:ayKalan(d, simdi||Date.now()), teklifler:d.teklifler.filter(t=>t.durum==="bekliyor"&&id&&(t.karar===id||t.kimden===id)), arz:id ? (d.arz||[]).filter(a=>a.kim===id || (d.karakterler[a.kim]||{}).devlet===b.devlet && d.devletler[b.devlet].hukumdar===id) : [], mektup:(d.mektup[oid]||[]).slice(0,30), benim:id, kendim:b?Object.assign({}, b, {oyuncu:{ad:b.oyuncu.ad}}):null}; }
function birlestir(o, z){ const g = Object.assign({}, o, z); if (z.kendim) g.karakterler = Object.assign({}, o.karakterler, {[z.benim]:z.kendim}); delete g.kendim; return g; }
function gorunum(d, oyuncuId){ return birlestir(kamu(d), ozel(d, oyuncuId)); }
function ozet(d){ const ks = Object.values(d.karakterler); return {ad:d.ad, tarih:tarih(d), oyuncu:ks.filter(k=>canli(k)&&k.oyuncu).length, karakter:ks.filter(canli).length}; }

const M = {hazirla:(d,oid)=>hazirla(d, oyuncuKarakteri(d,oid)), yetki, duzey, EMIRLER, emirBul:(r,t)=>emirBul(r,t), birlikSans, terfiEsik, arzSans, yavaslat, ayKalan, kamu, ozel, birlestir, savasAyar, hata, vaka, mektup, KOKEN, YAPI, ELCI_BEDEL, gelir, imarDurum, elciDurum, OKYANUS, sinir, ISIM, rutbeler, cihanMi, AY_MS, EMIR_MAX, RUTBE, ESIK, BASLA_KOLAY, BASLA_KREDI, rutbeAd, ILLER, KOMSU, SUNUCULAR, DEVLET_TANIM, dunyaKur, ilerlet, birAy, eylem, gorunum, ozet, tarih, yas, unvan, canli, seferHedefleri, devletIlleri, oyuncuKarakteri};
kok.Mantik = M;
if (typeof module !== "undefined" && module.exports) module.exports = M;
})(typeof globalThis !== "undefined" ? globalThis : this);
