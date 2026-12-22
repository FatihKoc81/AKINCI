/* SALTANAT — çevrim içi dünya (sunucu bağlantısı + ekranlar) */
"use strict";
const Net = (function(){
  let sonMektup = false;
  async function istek(yol, govde, zaman){
    if (!SUNUCU_URL) throw new Error("Çevrim içi sunucu bu derlemede yapılandırılmadı. Tek kişilik oyun kullanılabilir.");
    const ctl = new AbortController(), z = setTimeout(()=>ctl.abort(), zaman||12000);
    try {
      const h = {"Content-Type":"application/json"}; if (P.oyuncu) h["X-Oyuncu"] = P.oyuncu.id+":"+P.oyuncu.anahtar;
      const r = await fetch(SUNUCU_URL+yol, {method:govde?"POST":"GET", headers:h, body:govde?JSON.stringify(govde):undefined, signal:ctl.signal});
      const j = await r.json(); if (!r.ok) throw new Error(j.hata||("Sunucu hatası "+r.status)); return j;
    } finally { clearTimeout(z); }
  }
  async function hesap(){ if (P.oyuncu || !P.ad) return P.oyuncu; const j = await istek("/api/kayit", {ad:P.ad}); P.oyuncu = {id:j.id, anahtar:j.anahtar}; kaydet(); return P.oyuncu; }
  return {
    istek, hesap,
    skor: async()=>{ await hesap(); return istek("/api/skor", {ad:P.ad, guc:gucPuani(), zafer:P.zafer, sv:seviye()}); },
    siralama: t=>istek("/api/siralama?t="+t),
    mektupVar: ()=>sonMektup, mektupAyarla: v=>{ sonMektup = v; }
  };
})();

// Tek kişilik dünya: aynı mantık, cihazda saklanır
const Yerel = {
  anahtar: s=>"saltanat_yerel_"+s,
  bellek:{},
  yukle(s){ let d = this.bellek[s]; if (!d) { try { d = JSON.parse(localStorage.getItem(this.anahtar(s))); } catch(e){} } if (!d) d = Mantik.dunyaKur(s, Date.now()); Mantik.ilerlet(d, Date.now()); this.bellek[s] = d; return d; },
  sakla(s,d){ this.bellek[s] = d; try { localStorage.setItem(this.anahtar(s), JSON.stringify(d)); } catch(e){} },
  oyuncu(){ return {id:"yerel", ad:P.ad||"Oyuncu"}; }
};

const Saltanat = (function(){
const $ = id => document.getElementById(id), fmt = n => Math.floor(n).toLocaleString("tr-TR");
let durum = {mod:null, sid:null, d:null, sekme:"harita", il:null, zam:null};
const M = Mantik;

async function dunyaAl(mod, sid){
  if (mod==="yerel") { const d = Yerel.yukle(sid); Yerel.sakla(sid, d); return M.gorunum(d, "yerel"); }
  await Net.hesap(); return Net.istek("/api/dunya?s="+sid);
}
async function emirVer(e){
  const {mod, sid} = durum; let r;
  if (mod==="yerel") { const d = Yerel.yukle(sid); if (e.tur==="bekle") e.yerel = 1; const s = M.eylem(d, Yerel.oyuncu(), e, Date.now()); Yerel.sakla(sid, d); r = {sonuc:s, dunya:M.gorunum(d,"yerel")}; }
  else r = await Net.istek("/api/eylem", {s:sid, e});
  durum.d = r.dunya; Net.mektupAyarla((r.dunya.mektup||[]).length>0 || (r.dunya.teklifler||[]).some(t=>t.karar===r.dunya.benim));
  if (r.sonuc.ok && !["sec","cevap","olay","birak","bekle","savasSonuc"].includes(e.tur)) { gorevArt("g_saltanat"); kaydet(); }
  return r.sonuc;
}
function ben(){ const d = durum.d; return d && d.benim ? d.karakterler[d.benim] : null; }
function yas(k){ return Math.floor(durum.d.yilNow - k.dogum); }
function canli(k){ return k && k.olum == null; }
function dev(id){ return durum.d.devletler[id]; }
function unvanOf(k){ const D = dev(k.devlet); const din = D?D.din:"m";
  if (k.rutbe != null && !["hukumdar","sehzade","vezir","sadrazam","kaptan","serasker"].includes(k.gorev)) return k.derebeyi&&k.rutbe===5 ? "Derebeyi" : M.RUTBE[din==="h"?"h":"m"][k.rutbe];
  return ({hukumdar:D?D.unvan:"",sehzade:din==="m"?"Şehzade":"Prens",sultan:"Sultan",prenses:din==="m"?"Hanım Sultan":"Prenses",sadrazam:din==="m"?"Sadrazam":"Başvezir",vezir:"Vezir",kaptan:"Kaptan-ı Derya",serasker:"Serasker",seyh:"Şeyh",hatun:din==="m"?"Hatun":"Hanımefendi",valide:"Valide Sultan"})[k.gorev] || (k.cins==="k"?"Hanım":(din==="m"?"Bey":"Asilzade")); }
function yuz(k, b){ b = b||52; const D = dev(k.devlet);
  return k.portre ? `<div class="portre" style="width:${b}px;height:${b}px;background-image:url(img/${k.portre}.jpg)${canli(k)?"":";filter:grayscale(1)"}"></div>`
    : `<div class="madalya" style="width:${b}px;height:${b}px;font-size:${b*.38}px;background:radial-gradient(circle at 35% 30%,${D?D.renk:"#666"},#1a1010)${canli(k)?"":";filter:grayscale(1)"}">${k.cins==="k"?"♛":k.ad[0]}</div>`; }
function kisiSatir(k, sag){ const D = dev(k.devlet);
  return `<div class="satir">${yuz(k)}<div class="bilgi"><div class="bas">${k.ad}</div><div class="alt">${unvanOf(k)} • ${D?D.ad:""} • ${canli(k)?yas(k)+" yaş":"vefat"}</div>
    <div>${k.oyuncu?`<span class="etiket oy">Oyuncu: ${k.oyuncu.ad}</span>`:""}<span class="etiket">Nüfuz ${Math.round(k.nufuz)}</span>${k.il?`<span class="etiket">${M.ILLER[k.il].ad} sancağı</span>`:""}</div></div>${sag||""}</div>`; }

/* ---------- sunucu seçimi ---------- */
UI.EKRAN.saltanatAna = function(){
  const ana = $("scr-ana");
  ana.innerHTML = `<div class="arka acik" style="background-image:url(img/bg_divan.jpg)"></div>${UI.ust("Saltanat",false)}<div class="icerik">
   <div class="satir"><div class="bilgi"><div class="bas serif">Tarihî bir karakter seç ya da köylü çocuğu olarak başla</div><div class="alt">Ocağa gir, paşa ol, darbe yap, kendi devletini kur. Her sunucu ayrı bir dünya. Her karakteri bir sunucuda yalnız bir oyuncu oynayabilir. Her 10 dakikada bir oyun ayı geçer; kararların, evliliklerin, fetihlerin ve kellelerin kalıcıdır.</div></div></div>
   <div class="bolum">Çevrim içi sunucular</div><div id="sunListe"><p class="bos">Sunuculara bağlanılıyor…</p></div>
   <div class="bolum">Tek kişilik dünya (internetsiz)</div>
   ${Object.entries(M.SUNUCULAR).map(([id,s])=>`<div class="satir"><div class="portre" style="background-image:url(img/${s.resim}.jpg)"></div><div class="bilgi"><div class="bas">${s.ad.replace(" Sunucusu","")} • ${s.yil}</div><div class="alt">Cihazında saklanır, zamanı sen ilerletebilirsin.</div></div><button class="kbtn gr" data-a="sunGir:yerel:${id}">Gir</button></div>`).join("")}
  </div>`;
  Net.hesap().then(()=>Net.istek("/api/sunucular")).then(j=>{ const el = $("sunListe"); if (!el) return;
    el.innerHTML = j.liste.map(s=>`<div class="satir"><div class="portre" style="background-image:url(img/${M.SUNUCULAR[s.id].resim}.jpg)"></div><div class="bilgi"><div class="bas">${s.ad}</div><div class="alt">${M.SUNUCULAR[s.id].aciklama}</div>
      <div><span class="etiket">${s.tarih}</span><span class="etiket oy">${s.oyuncu} oyuncu</span><span class="etiket">${s.karakter} karakter</span>${P.sonSunucu===s.id?`<span class="etiket kr">Son oynadığın</span>`:""}</div></div><button class="kbtn" data-a="sunGir:cevrim:${s.id}">Gir</button></div>`).join("");
  }).catch(()=>{ const el = $("sunListe"); if (el) el.innerHTML = `<p class="bos">Sunucuya şu an ulaşılamıyor. İnternet bağlantını kontrol et ya da tek kişilik dünyada oyna.</p>`; });
};
async function sunGir(mod, sid){
  UI.toast("Dünya yükleniyor…", 900);
  try { durum = {mod, sid, d:await dunyaAl(mod, sid), sekme:null, il:null}; if (mod==="cevrim") { P.sonSunucu = sid; kaydet(); } }
  catch(e){ UI.toast("Bağlanılamadı: "+e.message, 2200); return; }
  if (!durum.d.benim) UI.git("karakterSec"); else UI.git("saltanatOyun");
}
UI.EKRAN.karakterSec = function(f){
  const d = durum.d; f = f || "osmanli";
  const ks = Object.values(d.karakterler).filter(k=>canli(k)&&yas(k)>=12);
  const devs = [...new Set(ks.map(k=>k.devlet))].sort((a,b)=>(a==="osmanli"?-1:b==="osmanli"?1:0)||ks.filter(k=>k.devlet===b).length-ks.filter(k=>k.devlet===a).length);
  const liste = ks.filter(k=>k.devlet===f).sort((a,b)=>(b.gorev==="hukumdar")-(a.gorev==="hukumdar")||(!!b.portre)-(!!a.portre)||b.nufuz-a.nufuz);
  $("scr-ana").innerHTML = `<div class="arka acik" style="background-image:url(img/bg_divan.jpg)"></div>${UI.ust("Karakter Seç",false)}
   <div class="sekmeler">${devs.map(x=>`<button class="sekme ${x===f?"on":""}" data-a="git:karakterSec:${x}" style="flex:none">${dev(x).ad}</button>`).join("")}</div>
   <div class="icerik"><p class="bos" style="padding:4px 0 10px">${d.ad} • ${d.tarih}</p>
   <div class="satir" style="box-shadow:0 0 0 2px var(--altin)"><div class="portre" style="background-image:url(img/u_yeniceri.jpg)"></div><div class="bilgi"><div class="bas serif">Kendi yolunu çiz</div><div class="alt">Köylü çocuğu olarak doğ; ocağa gir, ağa ol, paşa ol. Darbeyle tahta çık ya da sancağında kendi devletini kur.</div></div><button class="kbtn" data-a="kariyerAc">Başla</button></div>
   <div class="bolum">Tarihî karakterler</div>
   ${liste.map(k=>kisiSatir(k, k.oyuncu?`<span class="etiket">Dolu</span>`:`<button class="kbtn" data-a="kSec:${k.id}">Seç</button>`)).join("")}</div>`;
};
function kSec(id){ const k = durum.d.karakterler[id], D = dev(k.devlet);
  UI.modal(`<div style="display:flex;justify-content:center;margin-bottom:8px">${yuz(k,96)}</div><h3>${k.ad}</h3><p>${unvanOf(k)} • ${D.ad} • ${yas(k)} yaş</p>
   <div class="stat">Savaş <span>${k.savas}/10</span></div><div class="stat">Siyaset <span>${k.siyaset}/10</span></div><div class="stat">Nüfuz <span>${Math.round(k.nufuz)}</span></div>
   <p style="font-size:13px">${k.gorev==="hukumdar"?"Devletin başısın: atama, azil, sancak, ferman ve sefer senin elinde.":k.gorev==="sehzade"?"Tahtın adaylarındansın. Nüfuz topla, sancağa çık; vakti gelince taht senin olabilir.":k.cins==="k"?"Harem ve divan entrikaları, siyasi evlilikler ve çocuklarının geleceği senin elinde.":"Divanda yüksel, seferlerde nam kazan."}</p>
   <button class="btn" id="kOnay">Bu karakterle oyna</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
  $("kOnay").onclick = async () => { UI.modalKapat(); try { const s = await emirVer({tur:"sec", kim:id}); UI.toast(s.mesaj, 1800); if (s.ok) { durum.sekme = "harita"; UI.git("saltanatOyun"); } else UI.yenile(); } catch(e){ UI.toast("Hata: "+e.message, 2000); } };
}

/* ---------- oyun ---------- */
UI.EKRAN.saltanatOyun = function(){
  const d = durum.d, k = ben();
  if (!k) { UI.git("karakterSec"); return; }
  if (!durum.sekme || (durum.sekme==="kariyer" && k.rutbe==null)) durum.sekme = k.rutbe!=null && d.devletler[k.devlet].hukumdar!==k.id ? "kariyer" : "harita";
  const sekme = durum.sekme;
  const D = dev(k.devlet), bekleyen = d.teklifler.filter(t=>t.karar===k.id).length + (d.mektup||[]).length;
  $("scr-ana").innerHTML = `<div class="arka acik" style="background-image:url(img/bg_divan.jpg)"></div>
   <div class="ust"><button class="geri" data-a="geri">‹</button>
    <div class="profil">${yuz(k,44)}<div style="min-width:0"><b>${k.ad}</b><small>${unvanOf(k)} • ${D.ad}</small></div></div>
    <div style="text-align:right;font-size:11.5px"><b class="serif" style="color:var(--altin);font-size:13px">${d.tarih}</b><div class="emir">${Array.from({length:M.EMIR_MAX},(_,i)=>`<i class="${i<k.emir?"d":""}"></i>`).join("")}</div><div style="color:var(--soluk)">Emir ${k.emir}/${M.EMIR_MAX}</div></div></div>
   <div class="sekmeler">${(k.rutbe!=null?[["kariyer","Yükseliş"]]:[]).concat([["harita","Harita"],["divan","Divan"],["hanedan","Hanedan"],["vaka","Vakayiname"],["mektup","Mektuplar"]]).map(([a,b])=>`<button class="sekme ${sekme===a?"on":""}" data-a="sSekme:${a}">${b}${a==="mektup"&&bekleyen?` <b style="color:#ff6b6b">●</b>`:""}</button>`).join("")}</div>
   <div class="icerik" id="sIcerik">${({kariyer,harita,divan,hanedan,vaka,mektup})[sekme](d,k,D)}</div>`;
  clearInterval(durum.zam);
  durum.zam = setInterval(async ()=>{ if (!$("sIcerik")) { clearInterval(durum.zam); return; } if (!document.getElementById("modal").classList.contains("gizli")) return;
    try { durum.d = await dunyaAl(durum.mod, durum.sid); const sc = $("sIcerik").scrollTop; UI.EKRAN.saltanatOyun(); $("sIcerik").scrollTop = sc; } catch(e){} }, durum.mod==="cevrim"?25000:60000);
  if (k.olay && sekme!=="divan") setTimeout(()=>olayGoster(), 300);
};
function kariyer(d,k,D){
  const din = D.din==="h"?"h":"m", R = M.RUTBE[din], r = k.rutbe|0, esik = M.ESIK[r], it = Math.floor(k.itibar||0);
  const huk = D.hukumdar===k.id, terfiOk = !huk && r < 8 && it >= esik;
  const darbeOk = !huk && (r>=4 || ["vezir","sadrazam","serasker","kaptan"].includes(k.gorev));
  const bagOk = !huk && k.il && d.iller[k.il] && d.iller[k.il].sahip===D.id && k.il!==D.baskent;
  const b = (a,t,ok,cls)=>`<button class="kbtn ${cls||"gr"}" data-a="${a}" ${ok===false?"disabled":""}>${t}</button>`;
  return `<div class="satir">${yuz(k,64)}<div class="bilgi"><div class="ust-y">${huk?"HÜKÜMDAR":"RÜTBE "+(r+1)+"/9"}</div><div class="bas serif">${huk?D.unvan:unvanOf(k)}</div>
     ${huk?`<div class="alt">Tahta çıktın. Artık devleti Harita ve Divan sekmelerinden yönetiyorsun.</div>`:r<8?`<div class="alt">Sonraki: ${R[r+1]}</div><div class="bar"><i style="width:${Math.min(100,it/esik*100)}%;background:linear-gradient(90deg,#c9962e,#f0c45a)"></i><span>İtibar ${it} / ${esik}</span></div>`:`<div class="alt">Devletin en yüksek makamındasın.</div>`}
     <div><span class="etiket">Kese ${fmt(k.kese||0)} akçe</span><span class="etiket">Savaş ${k.savas}</span><span class="etiket">Nüfuz ${Math.round(k.nufuz)}</span>${k.asker?`<span class="etiket">Askerin ${fmt(k.asker)}</span>`:""}${k.kolay>1?`<span class="etiket kr">Hızlı yükseliş ×${k.kolay}</span>`:""}${k.il?`<span class="etiket">${M.ILLER[k.il].ad} sancağı</span>`:""}</div></div></div>
   ${k.olay?`<div class="satir" style="box-shadow:0 0 0 2px var(--altin)"><div class="bilgi"><div class="ust-y">KARAR ANI</div><div class="bas serif">${k.olay.baslik}</div><div class="alt">${k.olay.metin}</div>
     <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${k.olay.secenek.map((s,i)=>`<button class="kbtn ${i?"gr":""}" data-a="olay:${i}">${s.ad}</button>`).join("")}</div></div></div>`:""}
   ${huk?"":`<div class="bolum">Görevler</div>
   <div class="izgara" style="grid-template-columns:repeat(2,1fr);gap:8px">
     ${b("hizmet:calis", r<=1?"Tarlada çalış (1)":"Görevini yap (1)")}${b("hizmet:talim","Talim yap (1)")}
     ${b("hizmet:hediye",`Amirine hediye (1)`, (k.kese||0) >= 100+r*80)}${b("hizmet:akin","⚔ Akına çık (2)", r>=2)}
     ${b("terfi", r<8?"Terfi iste (1)":"Son rütbe", terfiOk, terfiOk?"":"gr")}${b("sSekme:hanedan","💍 Siyasi evlilik")}
     ${k.il?b("hizmet:harac","Haraç topla (1)")+b("hizmet:besle","Asker besle (1)", (k.kese||0)>=500):""}
     ${b("darbe","Darbe yap (2)", darbeOk, "kz")}${b("bagimsizlik","Bağımsızlık ilan et (2)", !!bagOk, "kz")}
   </div>
   <p class="bos" style="padding:8px 2px">Hediye ${100+r*80} akçe. Akın Yeniçeri rütbesinde açılır. Toprağın varsa haraç toplar, 500 akçeyle asker beslersin. Darbe Yeniçeri Ağası ya da vezir olunca, bağımsızlık bir sancağın olunca açılır.</p>`}
   <div class="bolum">Yükseliş merdiveni</div>
   <div class="merdiven">${R.map((a,i)=>`<div class="basamak ${!huk&&i===r?"on":i<r||huk?"gecti":""}">${i+1}. ${a}${i<8?` <small>• ${M.ESIK[i]} itibar</small>`:""}</div>`).join("")}<div class="basamak ${huk?"on":""}">★ ${D.unvan} (darbe ya da kendi devletin)</div></div>`;
}
function kariyerAc(){
  const d = durum.d, devs = Object.values(d.devletler).filter(D=>Object.values(d.iller).some(s=>s.sahip===D.id)).sort((a,b)=>(a.id==="osmanli"?-1:b.id==="osmanli"?1:a.ad.localeCompare(b.ad,"tr")));
  durum.kDev = durum.kDev && devs.some(x=>x.id===durum.kDev) ? durum.kDev : devs[0].id; durum.kRut = durum.kRut|0;
  const din = dev(durum.kDev).din==="h"?"h":"m";
  UI.modal(`<h3>Kendi yolunu çiz</h3><p>Hangi devlette doğacaksın?</p>
   <select class="girdi" id="kDev">${devs.map(D=>`<option value="${D.id}" ${D.id===durum.kDev?"selected":""}>${D.ad}</option>`).join("")}</select>
   <input class="girdi" id="kAd" maxlength="18" placeholder="Adın (boş bırakırsan rastgele)" value="${durum.kAd||""}">
   <p style="margin:6px 0 2px">Nereden başlayacaksın? Üst rütbeler oyun içi krediyle (elmas) açılır ve daha hızlı yükselir. Elmasın: <b>${fmt(P.elmas)}</b></p>
   <div class="secim">${M.RUTBE[din].slice(0,5).concat(["Derebeyi (kendi toprağı, kalesi, askeri)"]).map((a,i)=>`<button data-a="kRut:${i}" style="${i===durum.kRut?"box-shadow:0 0 0 2px var(--altin);background:rgba(120,30,30,.5)":""}"><b>${a}</b><span style="font-size:12px;color:var(--soluk);margin-left:auto">${M.BASLA_KREDI[i]?M.BASLA_KREDI[i]+" elmas • ×"+M.BASLA_KOLAY[i]:"Ücretsiz"}</span></button>`).join("")}</div>
   <button class="btn" data-a="kariyerOnay">Yola çık</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
  $("kDev").onchange = e=>{ durum.kDev = e.target.value; durum.kAd = $("kAd").value; kariyerAc(); };
}
async function kariyerOnay(){
  const r = durum.kRut|0, bedel = M.BASLA_KREDI[r], ad = ($("kAd")?$("kAd").value:"").trim().replace(/[<>&"]/g,"");
  if (P.elmas < bedel) { UI.toast(`Bu başlangıç için ${bedel} elmas gerekir.`, 2000); return; }
  if (ben() && !confirm("Şu anki karakterini bırakıp yeni bir yola çıkacaksın. Emin misin?")) return;
  UI.modalKapat();
  try { const s = await emirVer({tur:"kariyer", devlet:durum.kDev, rutbe:r, ad});
    if (s.ok && bedel) { P.elmas -= bedel; kaydet(); }
    UI.toast(s.mesaj, 2200); if (s.ok) { durum.sekme = "kariyer"; durum.kAd = ""; UI.git("saltanatOyun"); } }
  catch(e){ UI.toast("Hata: "+e.message, 2000); }
}
function ozetSerit(D){ return `<div class="satir"><div class="madalya" style="background:radial-gradient(circle,${D.renk},#1a1010)">⚜</div><div class="bilgi"><div class="bas">${D.ad}</div><div class="alt">${M.devletIlleri({iller:durum.d.iller},D.id).length} vilayet</div>
  <div><span class="etiket">Hazine ${fmt(D.hazine)} akçe</span><span class="etiket">Ordu ${fmt(D.ordu)}</span></div></div></div>`; }
function harita(d,k,D){
  const hedef = new Set(seferHedefleri(d,k));
  setTimeout(()=>{ const kap = $("dKap"), il = HARITA[(k.il)||D.baskent]; if (kap && il && !kap.dataset.k) { kap.dataset.k = 1; kap.scrollLeft = Math.max(0, kap.scrollWidth*il[0]/100 - kap.clientWidth/2); } }, 0);
  return `${ozetSerit(D)}<div class="dunyaKap" id="dKap"><div class="dunya">${Object.entries(d.iller).map(([id,s])=>{ const I = HARITA[id]||[M.ILLER[id].x,M.ILLER[id].y], S = d.devletler[s.sahip];
    return `<button class="il ${S.baskent===id?"bas":""} ${hedef.has(id)?"hedef":""} ${durum.il===id?"secili":""} ${k.il===id?"benim":""}" style="left:${I[0]}%;top:${I[1]}%;background:${S.renk}" data-a="ilSec:${id}"><span>${M.ILLER[id].ad}</span></button>`; }).join("")}</div></div>
   <p class="bos" style="padding:10px 0">Yanıp sönen vilayetler sefer açabileceğin hedefler. Bir vilayete dokun.</p>
   ${durum.mod==="yerel"?`<button class="btn koyu" data-a="bekle">⏳ Bir ay bekle</button>`:`<p class="bos" style="padding:0">Sonraki ay: ${Math.ceil(d.ayKalan/60000)} dk sonra</p>`}`;
}
const HARITA = {"budin":[10.57,6.44],"belgrad":[14.81,19.7],"eflak":[30.15,20.79],"kirim":[54.81,20.05],"kefe":[59.34,18.66],"sofya":[23.34,30.2],"edirne":[33.01,35.24],"selanik":[22.21,40.39],"mora":[20.51,55.89],"gelibolu":[33.34,41.53],"istanbul":[40.24,38.56],"bursa":[40.48,42.62],"karesi":[36.96,45.29],"sogut":[43.82,43.46],"germiyan":[43.22,46.43],"aydin":[36.84,54.2],"teke":[45.4,58.96],"karaman":[51.94,55.94],"ankara":[51.82,43.91],"kastamonu":[54.57,36.73],"amasya":[60.69,40.34],"trabzon":[72.3,38.61],"erzurum":[76.93,44.06],"diyarbakir":[73.85,53.91],"tebriz":[91.91,53.07],"bagdat":[86.15,76.68],"halep":[64.57,62.37],"sam":[62.06,75.69],"kudus":[58.84,84.3],"kahire":[46.99,92.86],"rodos":[37.97,61.23],"kibris":[53.31,67.47]};
function seferHedefleri(d,k){ const D = d.devletler[k.devlet], r = new Set(); for (const il in d.iller) if (d.iller[il].sahip===D.id) for (const n of M.KOMSU[il]) { const s = d.iller[n]; if (s && s.sahip!==D.id && !D.ittifak[s.sahip]) r.add(n); } return [...r]; }
function ilSec(id){
  durum.il = id; const d = durum.d, k = ben(), s = d.iller[id], I = M.ILLER[id], S = dev(s.sahip), vali = s.vali && d.karakterler[s.vali], hk = d.karakterler[S.hukumdar];
  const hedef = seferHedefleri(d,k).includes(id), bizim = s.sahip===k.devlet, huk = dev(k.devlet).hukumdar===k.id;
  UI.modal(`<div class="ust-y">${S.ad.toUpperCase()}</div><h3>${I.ad}</h3>
   <div class="stat">Sahibi <span style="color:${S.renk};font-weight:800">${S.ad}</span></div><div class="stat">Hükümdarı <span>${hk?hk.ad:"—"}</span></div>
   <div class="stat">Yıllık gelir <span>${fmt(I.gelir*300)} akçe</span></div><div class="stat">Kale <span>${s.kale}/12</span></div><div class="stat">${S.id===k.devlet?"Sancakbeyi":"Ordusu"} <span>${S.id===k.devlet?(vali?vali.ad:"boş"):fmt(S.ordu)}</span></div>
   ${S.ittifak&&S.ittifak[k.devlet]?`<p>Bu devletle akrabalık ittifakın var.</p>`:""}
   ${hedef?`<button class="btn mavi" data-a="sefer:${id}">⚔ Sefere çık (2 emir)</button>`:""}
   ${bizim&&huk&&S.baskent!==id?`<button class="btn koyu" data-a="sancakVer:${id}">Sancağı birine ver</button>`:""}
   <button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>`);
  const el = document.querySelector(".il.secili"); if (el) el.classList.remove("secili");
}
function divan(d,k,D){
  const ks = Object.values(d.karakterler).filter(c=>canli(c)&&c.devlet===D.id);
  const sira = {hukumdar:0,valide:1,sadrazam:2,vezir:3,kaptan:4,serasker:5,seyh:6,sehzade:7,hatun:8,sultan:9,prenses:10,bey:11};
  ks.sort((a,b)=>(sira[a.gorev]??20)-(sira[b.gorev]??20)||b.nufuz-a.nufuz);
  const huk = D.hukumdar===k.id;
  return `${k.olay?`<div class="satir" style="box-shadow:0 0 0 2px var(--altin)"><div class="bilgi"><div class="ust-y">DİVAN KARARI</div><div class="bas serif">${k.olay.baslik}</div><div class="alt">${k.olay.metin}</div>
     <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${k.olay.secenek.map((s,i)=>`<button class="kbtn ${i?"gr":""}" data-a="olay:${i}">${s.ad}</button>`).join("")}</div></div></div>`:""}
   <div class="bolum">Emirlerin</div>
   <div class="izgara" style="grid-template-columns:repeat(2,1fr);gap:8px">
     <button class="kbtn gr" data-a="emir:arz">Divana arz sun (1)</button>
     <button class="kbtn gr" data-a="emir:vergi">Vergi topla (1)</button>
     <button class="kbtn gr" data-a="emir:asker">Asker yaz (1)</button>
     ${!huk?`<button class="kbtn kz" data-a="isyan">İsyan et (2)</button>`:`<button class="kbtn gr" data-a="sSekme:harita">Sefer planla</button>`}
   </div>
   <div class="bolum">${D.ad} divanı</div>
   ${ks.map(c=>kisiSatir(c, c.id===k.id?`<span class="etiket oy">Sen</span>`:`<button class="kbtn gr" data-a="kisi:${c.id}">⋯</button>`)).join("")}`;
}
function kisiEylem(id){
  const d = durum.d, k = ben(), c = d.karakterler[id], D = dev(k.devlet), huk = D.hukumdar===k.id, ayni = c.devlet===k.devlet;
  const makam = ["sadrazam","vezir","kaptan","serasker"];
  UI.modal(`<div style="display:flex;justify-content:center">${yuz(c,84)}</div><h3>${c.ad}</h3><p>${unvanOf(c)} • ${dev(c.devlet).ad} • ${yas(c)} yaş</p>
   <div class="stat">Savaş / Siyaset <span>${c.savas} / ${c.siyaset}</span></div><div class="stat">Nüfuz <span>${Math.round(c.nufuz)}</span></div><div class="stat">Sadakat <span>${Math.round(c.sadakat)}</span></div>
   ${c.oyuncu?`<p><span class="etiket oy">Oyuncu: ${c.oyuncu.ad}</span></p>`:""}
   ${huk&&ayni&&c.cins==="e"&&yas(c)>=16?makam.filter(m=>m!==c.gorev).map(m=>`<button class="btn koyu" data-a="ata:${id}:${m}">${({sadrazam:"Sadrazam",vezir:"Vezir",kaptan:"Kaptan-ı Derya",serasker:"Serasker"})[m]} yap (1)</button>`).join(""):""}
   ${huk&&ayni&&makam.includes(c.gorev)?`<button class="btn koyu" data-a="emirK:azlet:${id}">Azlet (1)</button>`:""}
   ${huk&&ayni&&c.cins==="e"?`<button class="btn koyu" data-a="sancakKime:${id}">Sancak ver (1)</button>`:""}
   ${ayni?`<button class="btn koyu" data-a="emirK:entrika:${id}">Entrika çevir (1)</button><button class="btn koyu" data-a="emirK:himaye:${id}">Himaye et (1)</button>`:""}
   ${huk&&ayni?`<button class="btn mavi" data-a="idam:${id}">⚔ Kellesini al (2)</button>`:""}
   <button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>`);
}
function hanedan(d,k,D){
  const ks = d.karakterler, baba = ks[k.baba], anne = ks[k.anne];
  const kardes = Object.values(ks).filter(c=>c.id!==k.id&&k.baba&&c.baba===k.baba);
  const cocuk = Object.values(ks).filter(c=>c.baba===k.id||c.anne===k.id).sort((a,b)=>a.dogum-b.dogum);
  const esler = k.es.map(e=>ks[e]).filter(Boolean);
  const kisa = c => `<div class="satir" style="padding:7px">${yuz(c,40)}<div class="bilgi"><div class="bas" style="font-size:14px">${c.ad}${canli(c)?"":" ✝"}</div><div class="alt">${unvanOf(c)} • ${canli(c)?yas(c)+" yaş":"vefat"}${c.es&&c.es.length?" • evli":""}</div></div>
    ${canli(c)&&(c.baba===k.id||c.anne===k.id)&&yas(c)>=15&&!(c.cins==="k"&&c.es.some(e=>canli(ks[e])))?`<button class="kbtn gr" data-a="evlilik:${c.id}">Evlendir</button>`:""}</div>`;
  return `<div class="bolum">Ebeveynler</div>${[baba,anne].filter(Boolean).map(kisa).join("")||`<p class="bos" style="padding:6px">Kayıt yok.</p>`}
   <div class="bolum">Sen ve eşlerin</div>${kisa(k).replace(/<button[^>]*>Evlendir<\/button>/,"")}<div class="agac">${esler.map(kisa).join("")||`<p class="bos" style="padding:6px">Henüz evli değilsin.</p>`}</div>
   ${!(k.cins==="k"&&esler.some(canli))?`<button class="btn mavi" data-a="evlilik:${k.id}">💍 Siyasi evlilik teklif et (1)</button>`:""}
   <div class="bolum">Çocukların (${cocuk.length})</div><div class="agac">${cocuk.map(c=>{ const tor = Object.values(ks).filter(t=>t.baba===c.id||t.anne===c.id); return kisa(c)+(tor.length?`<div class="agac">${tor.map(kisa).join("")}</div>`:""); }).join("")||`<p class="bos" style="padding:6px">Henüz çocuğun yok. Evli çiftlerin zamanla çocukları olur.</p>`}</div>
   ${kardes.length?`<div class="bolum">Kardeşlerin</div>${kardes.map(kisa).join("")}`:""}`;
}
function evlilikSec(kimin){
  const d = durum.d, kc = d.karakterler[kimin];
  const aday = Object.values(d.karakterler).filter(c=>canli(c)&&c.cins!==kc.cins&&yas(c)>=15&&yas(c)<=50&&!(c.cins==="k"&&c.es.some(e=>canli(d.karakterler[e])))&&c.id!==kimin&&c.baba!==kc.baba)
    .sort((a,b)=>(dev(b.devlet).hukumdar===b.baba||b.gorev==="sehzade"?20:0)+b.nufuz-((dev(a.devlet).hukumdar===a.baba||a.gorev==="sehzade"?20:0)+a.nufuz)).slice(0,40);
  UI.modal(`<h3>Eş adayı seç</h3><p>${kc.ad} için. Başka devletten bir eş, on yıllık ittifak getirir.</p>
   <div class="secim">${aday.map(c=>`<button data-a="evlen:${kimin}:${c.id}">${yuz(c,38)}<div><b>${c.ad}</b><div style="font-size:12px;color:var(--soluk)">${unvanOf(c)} • ${dev(c.devlet).ad} • ${yas(c)} yaş${c.oyuncu?" • oyuncu":""}</div></div></button>`).join("")||`<p class="bos">Uygun aday yok.</p>`}</div>
   <button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
}
function vaka(d){ return d.vaka.map(v=>`<div class="vaka ${v.tur}"><small>${v.t}</small>${v.m}</div>`).join("") || `<p class="bos">Henüz kayıt yok.</p>`; }
function mektup(d,k){
  const tk = d.teklifler.filter(t=>t.karar===k.id);
  return `${tk.map(t=>{ const A = d.karakterler[t.kimin], B = d.karakterler[t.kime], G = d.karakterler[t.kimden];
    if (t.tur==="terfi") return `<div class="satir" style="box-shadow:0 0 0 2px var(--altin)"><div class="bilgi"><div class="ust-y">TERFİ DİLEKÇESİ</div><div class="bas">${G.ad}</div><div class="alt">${M.RUTBE[dev(G.devlet).din==="h"?"h":"m"][t.rutbe]} olmak istiyor. Nüfuzu ${Math.round(G.nufuz)}.</div>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="kbtn" data-a="cevap:${t.id}:1">Kabul et</button><button class="kbtn kz" data-a="cevap:${t.id}:0">Reddet</button></div></div></div>`;
    return `<div class="satir" style="box-shadow:0 0 0 2px #f07ab0"><div class="bilgi"><div class="ust-y">EVLİLİK TEKLİFİ</div><div class="bas">${G.ad} (${dev(G.devlet).ad})</div><div class="alt">${A.ad} ile ${B.ad} arasında evlilik teklif ediyor.</div>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="kbtn" data-a="cevap:${t.id}:1">Kabul et</button><button class="kbtn kz" data-a="cevap:${t.id}:0">Reddet</button></div></div></div>`; }).join("")}
   ${(d.mektup||[]).map(m=>`<div class="vaka"><small>${m.t}</small>${m.m}</div>`).join("") || (tk.length?"":`<p class="bos">Mektubun yok.</p>`)}
   <button class="btn koyu" data-a="birak" style="margin-top:20px;font-size:14px">Karakteri bırak</button>`;
}
function olayGoster(){ const k = ben(); if (!k || !k.olay) return; const o = k.olay;
  UI.modal(`<div class="ust-y">DİVAN KARARI</div><h3>${o.baslik}</h3><p>${o.metin}</p>${o.secenek.map((s,i)=>`<button class="btn ${i?"koyu":""}" data-a="olay:${i}">${s.ad}</button>`).join("")}`); }

/* ---------- savaş bağlantısı ---------- */
function savasBaslat(sv){
  const oran = Math.max(.3, Math.min(3, (sv.ordu+2000)/(sv.bizOrdu+2000)));
  const guc = Math.max(.8, Math.min(2.8, .7 + oran*.6 + sv.kale*.04));
  const bizCan = Math.max(.7, Math.min(1.6, 1/Math.sqrt(oran)));
  Savas.baslat({ad:sv.darbe?"Saray Darbesi":sv.isyan?"Taht Kavgası":sv.akin?sv.ad+" Akını":sv.bagimsizlik?"Bağımsızlık Savaşı":sv.ad+" Seferi", dusman:sv.dusman, renk:sv.renk||"#777", can:Math.round(500 + sv.kale*90 + Math.sqrt(sv.ordu)*3), guc, kale:sv.kale>=6, deniz:sv.deniz, arazi:["sam","kahire","kudus","bagdat","halep","diyarbakir"].includes(sv.il)?"col":["erzurum","tebriz","kirim","kefe"].includes(sv.il)?"kar":"", bizCanCarpan:bizCan,
    cekil:()=>sonucGonder(false, 1, true),
    bitti:(z,y,ist)=>sonucGonder(z, 1-ist.oran, false, ist)});
}
async function sonucGonder(zafer, kayip, cekildi, ist){
  let s; try { s = await emirVer({tur:"savasSonuc", zafer, kayip}); } catch(e){ s = {ok:false, mesaj:"Sonuç gönderilemedi: "+e.message}; }
  const kazandi = zafer && s.ok && !/geçersiz/.test(s.mesaj);
  if (kazandi && !/^(Akın püskür|Durum)/.test(s.mesaj)) { P.zafer++; P.xp += 30; gorevArt("g_zafer"); gorevArt("h_zafer"); P.altin += 150; kaydet(); }
  durum.sekme = null; UI.git("saltanatOyun");
  UI.modal(`<div class="ust-y">${kazandi?"ZAFER":cekildi?"GERİ ÇEKİLDİN":"SAVAŞ SONUCU"}</div><h3>${kazandi?"Zafer!":"Ordu geri döndü"}</h3><p>${s.mesaj}</p>${kazandi?UI.oduller({altin:150}):""}<button class="btn" onclick="UI.modalKapat()">Tamam</button>`);
}

/* ---------- eylemler ---------- */
async function calistir(e, sonra){
  try { const s = await emirVer(e); UI.modalKapat(); if (s.savas) { savasBaslat(s.savas); return; } UI.toast(s.mesaj, 2200); if (sonra) sonra(s); else UI.yenile(); }
  catch(err){ UI.toast("Bağlantı hatası: "+err.message, 2200); }
}
const A = {
  sunGir, kSec, ilSec, kariyerAc, kariyerOnay, kRut:i=>{ durum.kRut = +i; durum.kAd = $("kAd")?$("kAd").value:""; kariyerAc(); },
  hizmet:is=>calistir({tur:"hizmet", is}), terfi:()=>calistir({tur:"terfi"}),
  darbe:()=>UI.modal(`<h3>Darbe</h3><p>Ocak arkanda. Sarayı basıp tahtı ele geçireceksin. Kazanırsan hükümdar olursun; kaybedersen kellen gider.</p><button class="btn mavi" data-a="darbeOnay">Kazanları kaldır</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`),
  darbeOnay:()=>calistir({tur:"darbe"}),
  bagimsizlik:()=>{ const k = ben(); UI.modal(`<h3>Bağımsızlık</h3><p>${M.ILLER[k.il].ad} sancağında kendi devletini ilan edeceksin. ${dev(k.devlet).ad} ordusu üstüne gelecek.</p><input class="girdi" id="yDev" maxlength="24" placeholder="Devletinin adı (örn. ${k.ad.split(" ")[0]}oğulları)"><button class="btn mavi" data-a="bagOnay">Bağımsızlığı ilan et</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`); },
  bagOnay:()=>calistir({tur:"bagimsizlik", ad:($("yDev").value||"").trim().replace(/[<>&"]/g,"")}), olay:i=>calistir({tur:"olay", id:ben().olay.id, secim:+i}),
  sSekme:s=>{ durum.sekme = s; UI.EKRAN.saltanatOyun(); $("scr-ana").scrollTop = 0; },
  emir:t=>calistir({tur:t}), emirK:(t,kim)=>calistir({tur:t, kim}),
  isyan:()=>UI.modal(`<h3>İsyan</h3><p>Tahtı zorla almak istiyorsun. Kazanırsan hükümdar olursun; kaybedersen kellen gider.</p><button class="btn mavi" data-a="isyanOnay">İsyan bayrağını aç</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`),
  isyanOnay:()=>calistir({tur:"isyan"}),
  sefer:il=>calistir({tur:"sefer", il}),
  kisi:kisiEylem, ata:(kim,gorev)=>calistir({tur:"ata", kim, gorev}),
  idam:kim=>{ const c = durum.d.karakterler[kim]; UI.modal(`<h3>Ferman</h3><p>${c.ad} için idam fermanı yazılsın mı? Bu geri alınamaz.</p><button class="btn mavi" data-a="idamOnay:${kim}">Fermanı mühürle</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`); },
  idamOnay:kim=>calistir({tur:"idam", kim}),
  sancakKime:kim=>{ const d = durum.d, D = dev(ben().devlet); const iller = Object.keys(d.iller).filter(i=>d.iller[i].sahip===D.id&&i!==D.baskent);
    UI.modal(`<h3>Hangi sancak?</h3><div class="secim">${iller.map(i=>`<button data-a="sancakOnay:${kim}:${i}"><b>${M.ILLER[i].ad}</b><span style="font-size:12px;color:var(--soluk);margin-left:auto">${d.iller[i].vali?d.karakterler[d.iller[i].vali].ad:"boş"}</span></button>`).join("")}</div><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`); },
  sancakVer:il=>{ const d = durum.d, k = ben(); const ks = Object.values(d.karakterler).filter(c=>canli(c)&&c.devlet===k.devlet&&c.cins==="e"&&c.id!==k.id&&yas(c)>=14);
    UI.modal(`<h3>${M.ILLER[il].ad} sancağı</h3><div class="secim">${ks.map(c=>`<button data-a="sancakOnay:${c.id}:${il}">${yuz(c,38)}<div><b>${c.ad}</b><div style="font-size:12px;color:var(--soluk)">${unvanOf(c)}</div></div></button>`).join("")}</div><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`); },
  sancakOnay:(kim,il)=>calistir({tur:"sancak", kim, il}),
  evlilik:evlilikSec, evlen:(kimin,kim)=>calistir({tur:"evlilik", kimin, kim}),
  cevap:(id,k)=>calistir({tur:"cevap", teklif:id, kabul:k==="1"}),
  birak:()=>UI.modal(`<h3>Karakteri bırak</h3><p>Bu karakter başka oyunculara açılacak.</p><button class="btn mavi" data-a="birakOnay">Bırak</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`),
  birakOnay:()=>calistir({tur:"birak"}, ()=>UI.git("karakterSec")),
  bekle:()=>calistir({tur:"bekle"})
};
return {A};
})();
