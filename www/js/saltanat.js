/* SALTANAT — çevrim içi dünya (sunucu bağlantısı + ekranlar) */
"use strict";
const Net = (function(){
  let sonMektup = false, adres = SUNUCU_URL, sonHata = null, kayitBekliyor=null;
  try { if (YEDEK_URL && localStorage.getItem("woe_adres")===YEDEK_URL) adres = YEDEK_URL; } catch(e){}
  const agKoptu = e => e.name==="AbortError" || e instanceof TypeError;
  async function getir(u, o, ms){ const c = new AbortController(), z = setTimeout(()=>c.abort(), ms); try { const r = await fetch(u, {...o, signal:c.signal}); return {r, m:o&&o.mode==="no-cors"?"":await r.text()}; } finally { clearTimeout(z); } }
  // öbür adres gerçekten bu oyunun sunucusuysa ona geçilir; anahtar ancak ondan sonra gönderilir
  async function digerAdres(){ if (!YEDEK_URL) return false; const u = adres===SUNUCU_URL ? YEDEK_URL : SUNUCU_URL;
    try { const {r, m} = await getir(u+"/api/v2/sunucular", {}, 7000); if (!r.ok || !JSON.parse(m).liste.some(x=>x.id==="s1")) return false; adres = u; try { localStorage.setItem("woe_adres", u); } catch(e){} return true; } catch(e) { return false; } }
  async function istek(yol, govde, zaman, tekrar){
    if (!SUNUCU_URL) throw new Error("Çevrim içi sunucu bu derlemede yapılandırılmadı. Tek kişilik oyun kullanılabilir.");
    if(!P.onlineTerms && yol!=="/api/v2/hesapsil") throw new Error("Çevrim içi kullanım koşullarını Ayarlar bölümünden kabul et."); const h = {"Content-Type":"application/json"}, t0 = Date.now(), hesap=P.oyuncu; if (hesap) h["X-Oyuncu"] = hesap.id+":"+hesap.anahtar; let r, m, j;
    try { ({r, m} = await getir(adres+yol, {method:govde?"POST":"GET", headers:h, body:govde?JSON.stringify(govde):undefined}, zaman||12000)); }
    catch(e) { if (!agKoptu(e)) throw e; sonHata = {tur:e.name==="AbortError"?"ZAMAN":"BAGLANTI", ms:Date.now()-t0};
      // emir iki kez işlenmesin diye yalnız okuma ve kayıt kendiliğinden yinelenir
      if (!tekrar && await digerAdres() && (!govde || yol==="/api/v2/kayit")) return istek(yol, govde, zaman, true);
      throw new Error(e.name==="AbortError" ? "Sunucu cevap vermedi." : navigator.onLine===false ? "Telefonda internet yok." : "Sunucuya ulaşılamadı."); }
    try { j = JSON.parse(m); } catch(e) { sonHata = {tur:"HTTP"+r.status, ms:Date.now()-t0}; throw new Error("Sunucu şu an yoğun, biraz sonra dene."); }
    if (r.status===401 && hesap && P.oyuncu===hesap) { P.oyuncu = null; kaydet(); } if (!r.ok) { sonHata = {tur:"HTTP"+r.status, ms:Date.now()-t0}; throw new Error(j.hata||("Sunucu hatası "+r.status)); } return j;
  }
  /* bağlantı neden kurulamadı: internet var mı, telefon ağ hatasını nasıl adlandırıyor. Yalnız hata ekranında çalışır */
  const AG = [[/UnknownHost|resolve host/i,"DNS"],[/SSL|Cert|handshake|trust/i,"TLS"],[/Timeout|timed out/i,"ZAMAN"],[/reset/i,"KESILDI"],[/refused|ConnectException/i,"RED"]];
  async function tani(){ if (!sonHata) return null; const h = sonHata, var_ = async u=>{ try { await getir(u, {mode:"no-cors", cache:"no-store"}, 6000); return 1; } catch(e) { return 0; } };
    const cihaz = async()=>{ const C = window.Capacitor; if (!C || !C.nativePromise) return "-"; try { const x = await Promise.race([C.nativePromise("CapacitorHttp","request",{url:adres+"/api/v2/", method:"GET", headers:{}, params:{}, connectTimeout:7000, readTimeout:7000}), new Promise(r=>setTimeout(()=>r({status:"BEKLEDI"}),9000))]); return String(x.status); } catch(e) { const m = (e.code||"")+" "+(e.message||e), a = AG.find(x=>x[0].test(m)); return a ? a[1] : (e.code||"HATA").slice(0,24); } };
    const [i, c, n] = await Promise.all([var_("https://www.google.com/generate_204"), var_("https://www.cloudflare.com/cdn-cgi/trace"), cihaz()]), ag = (navigator.connection&&navigator.connection.type)||"-";
    return {internet:i, neden:/^HTTP/.test(h.tur) ? "Sunucu hata verdi." : !i&&!c ? "Telefon şu an internete çıkamıyor." : "İnternetin çalışıyor, ama bu ağ oyunun sunucu adresini açmıyor.", kod:[h.tur, h.ms+"ms", "cihaz:"+n, "net:"+i, "cf:"+c, "ag:"+ag, "adres:"+(adres===SUNUCU_URL?1:2), "s"+(window.AKINCI_SURUM||"")].join(" ")}; }
  async function hesap(){ if (!P.onlineTerms) throw new Error("Çevrim içi kullanım koşullarını Ayarlar bölümünden kabul et."); if (P.oyuncu || !P.ad) return P.oyuncu; if(kayitBekliyor)return kayitBekliyor; const ad=P.ad; kayitBekliyor=(async()=>{const j=await istek("/api/v2/kayit", {ad}); if(!P.oyuncu&&P.onlineTerms&&P.ad===ad){P.oyuncu={id:j.id,anahtar:j.anahtar};kaydet();} return P.oyuncu;})(); try{return await kayitBekliyor;}finally{kayitBekliyor=null;} }
  return {
    istek, hesap, tani,
    guvenlik:async(hedef,islem,neden)=>{await hesap();return istek("/api/v2/guvenlik",{hedef,islem,neden});},
    engeller:async()=>{await hesap();return istek("/api/v2/engeller");},
    sil: async()=>{ if (P.oyuncu && SUNUCU_URL) await istek("/api/v2/hesapsil", {s:Object.keys(P.cevrim||{})}, 20000); P.oyuncu = null; P.onlineTerms=false; P.cevrim = {}; delete P.bekleyenSavas; if (P.sonMod==="cevrim") P.sonMod = "yerel"; kaydet(); },
    siralama: t=>istek("/api/v2/siralama?t="+t),
    mektupVar: ()=>sonMektup, mektupAyarla: v=>{ sonMektup = v; }
  };
})();

// Tek kişilik dünya: aynı mantık, cihazda saklanır
const Yerel = {
  anahtar: s=>"saltanat_yerel_"+s,
  bellek:{},
  yukle(s){ let d = this.bellek[s]; if (!d) { try { d = JSON.parse(localStorage.getItem(this.anahtar(s))); } catch(e){} } if (!d) d = Mantik.dunyaKur(s, Date.now()); if (Mantik.cihanMi(d)) d.tSon = Math.max(d.tSon, Date.now() - 12*Mantik.AY_MS); Mantik.ilerlet(d, Date.now()); this.bellek[s] = d; return d; },   // uzaktayken en çok bir yıl geçer
  sakla(s,d){ this.bellek[s] = d; try { localStorage.setItem(this.anahtar(s), JSON.stringify(d)); } catch(e){ if (!this.uyari) { this.uyari = 1; UI.toast("Cihazda yer kalmadı; bu dünya kaydedilemedi.", 3000); } } },
  eskiVar(s){ try { return (localStorage.getItem(this.anahtar(s))||"").includes('"oyuncu":{"id":"yerel"'); } catch(e){ return false; } },
  oyuncu(){ return {id:"yerel", ad:P.ad||"Oyuncu"}; }
};

const Saltanat = (function(){
const $ = id => document.getElementById(id), fmt = n => Math.floor(n).toLocaleString("tr-TR");
let durum = {mod:null, sid:null, d:null, sekme:null, il:null, zam:null};
// Every read is bound to its world, navigation generation and mutation revision.
// A delayed GET may not update either the screen or the saved character summary.
function senkKur(){
  let nesil=0, rev=0, yaz=0;
  return {
    gezin(){ return ++nesil; },
    ayniGezin(n){ return n===nesil; },
    oku(k){ return {k,nesil,rev}; },
    gecerli(t,k){ return t.k===k && t.nesil===nesil && t.rev===rev && yaz===0; },
    yazBasla(){ rev++; yaz++; let bitti=false; return ()=>{ if(!bitti){bitti=true; yaz--; rev++;} }; },
    yaziliyor(){ return yaz>0; }
  };
}
const senk = senkKur();
function durumMu(hedef,mod,sid){return durum===hedef && durum.mod===mod && durum.sid===sid;}
function bagDurum(d,hal,damga=true){d.agHal=hal; if(hal==="ok"&&damga)d.agSon=Date.now(); const e=$("woeAgDurum"); if(e && durum===d){e.textContent=agYazi(d); e.style.color=hal==="hata"?"#ef7a58":"";} }
function agYazi(d){const son=d.agSon?new Date(d.agSon).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit",second:"2-digit"}):"—"; return d.agHal==="bekliyor"?"Eşitleniyor…":d.agHal==="hata"?"Bağlantı yok • son: "+son:d.agHal==="ok"?"Sunucu yanıtı: "+son:"Sunucu yanıtı bekleniyor";}
function agKontrol(d){return `<div style="display:flex;gap:6px;align-items:center;font-size:10px;white-space:nowrap"><span id="woeAgDurum" role="status" aria-live="polite">${agYazi(d)}</span><button type="button" class="kbtn gr" style="font-size:10px;min-height:24px;padding:2px 5px" data-a="dunyaYenile" aria-label="Dünyayı şimdi eşitle">↻</button></div>`;}

const M = Mantik, EMIR_YOK = "Emir hakkın yetmiyor. Her 10 dakikada 1 hak dolar.";

// sunucu listesinde ve "Karakterlerim" ekranında gösterilen kısa özet (portreyi yeniden çizecek kadar bilgiyle)
function kNot(d, k, D, t){ return {ad:k.ad, unvan:M.unvan(d,k), dev:D.ad, renk:D.renk, n:M.devletIlleri(d,D.id).length, t, id:k.id, p:k.portre||0, yas:Math.floor((d.yilNow!=null?d.yilNow:d.yil+(d.ayBas+d.ay)/12)-k.dogum), k:k.portre?0:{cins:k.cins, gorev:k.gorev, devlet:k.devlet, rutbe:k.rutbe||0}, D:k.portre?0:{id:D.id, renk:D.renk, kul:D.kul, din:D.din, unvan:D.unvan}}; }
function cihanNot(sid, d, k){ if (!M.cihanMi(d)) return; P.cihan = P.cihan||{}; const D = k && d.devletler[k.devlet], y = k ? kNot(d, k, D, M.tarih(d)) : null;
  if (JSON.stringify(P.cihan[sid]||null) !== JSON.stringify(y)) { if (y) P.cihan[sid] = y; else delete P.cihan[sid]; kaydet(); } }
async function dunyaAl(mod, sid, izin=()=>true, poll=false){
  if (!izin()) return null;
  if (mod==="yerel") { const d = Yerel.yukle(sid); const o = M.oyuncuKarakteri(d,"yerel"); if (o) M.hazirla(d,"yerel"); if (o || !M.cihanMi(d)) Yerel.sakla(sid, d); cihanNot(sid, d, o); return M.gorunum(d, "yerel"); }
  await Net.hesap(); if(!izin())return null;
  if (!poll && P.bekleyenSavas && P.bekleyenSavas.s===sid) await bekleyenGonder().then(r=>r&&UI.toast(r.sonuc.mesaj, 3000)).catch(()=>{});
  if(!izin())return null;
  const v = "", r = await Net.istek("/api/v2/dunya?s="+sid+(v?"&v="+v:"")); if(!izin())return null; if (r.ayni && v) { Cev.ozel.ayKalan = r.ayKalan; return M.birlestir(Cev.ortak, Cev.ozel); } return cevAl(sid, r);
}
/* çevrim içi dünyanın son hâli bellekte durur; değişmediyse sunucu yalnız "aynı" der */
const Cev = {sid:null, v:"", ortak:null, ozel:null};
function cevAl(sid, r){ Cev.sid = sid; Cev.v = r.v; Cev.ortak = r.dunya; Cev.ozel = r.ozel; const d = M.birlestir(r.dunya, r.ozel); cevNot(sid, d); return d; }
function cevNot(sid, d){ const k = d.benim && d.karakterler[d.benim]; P.cevrim = P.cevrim||{}; const D = k && d.devletler[k.devlet], y = k ? kNot(d, k, D, d.tarih) : null;
  if (JSON.stringify(P.cevrim[sid]||null) !== JSON.stringify(y)) { if (y) P.cevrim[sid] = y; else delete P.cevrim[sid]; kaydet(); } }
/* biten savaş önce telefona yazılır: bağlantı kopsa da sonuç kaybolmaz, yeniden gönderilir */
let bekleyenUcus=null;
async function bekleyenGonder(){ if(bekleyenUcus)return bekleyenUcus; const b = P.bekleyenSavas; if (!b) return null; if (Date.now()-b.t > 18e5) { delete P.bekleyenSavas; kaydet(); return null; }
  bekleyenUcus=(async()=>{const r = await Net.istek("/api/v2/emir", {s:b.s, e:b.e}, 20000); if(P.bekleyenSavas===b){delete P.bekleyenSavas; kaydet();} return {sonuc:r.sonuc, dunya:cevAl(b.s, r)};})(); try{return await bekleyenUcus;}finally{bekleyenUcus=null;} }
const SAVASLI = ["sefer","isyan","darbe","bagimsizlik","olay"];
async function emirVer(e){
  if(senk.yaziliyor())throw new Error("Önceki sunucu işlemi tamamlanıyor.");
  const hedef=durum, {mod, sid} = hedef, son=senk.yazBasla(); let r;
  try {
  if (mod==="yerel") { const d = Yerel.yukle(sid); if (e.tur==="bekle") e.yerel = 1; const s = M.eylem(d, Yerel.oyuncu(), e, Date.now()); Yerel.sakla(sid, d); cihanNot(sid, d, M.oyuncuKarakteri(d,"yerel")); r = {sonuc:s, dunya:M.gorunum(d,"yerel")}; }
  else if (e.tur==="savasSonuc") { P.bekleyenSavas = {s:sid, e:{tur:e.tur, log:e.log, cekil:e.cekil}, t:Date.now()}; kaydet(); r = await bekleyenGonder(); }
  else { if (SAVASLI.includes(e.tur) || e.is==="akin" || (e.tur==="birlik"&&e.is==="emir")) e.ordu = Motor.ordu(P); const j = await Net.istek("/api/v2/emir", {s:sid, e}); r = {sonuc:j.sonuc, dunya:cevAl(sid, j)}; }
  if(durumMu(hedef,mod,sid)){durum.d = r.dunya; if(mod==="cevrim")bagDurum(hedef,"ok"); Net.mektupAyarla((r.dunya.mektup||[]).length>0 || (r.dunya.teklifler||[]).some(t=>t.karar===r.dunya.benim));}
  if (r.sonuc.ok && !["sec","cevap","olay","birak","bekle","savasSonuc"].includes(e.tur)) { gorevArt("g_saltanat"); kaydet(); }
  return r.sonuc;
  } finally {son();}
}
function ben(){ const d = durum.d; return d && d.benim ? d.karakterler[d.benim] : null; }
function yas(k){ return Math.floor(durum.d.yilNow - k.dogum); }
function canli(k){ return k && k.olum == null; }
function dev(id){ return durum.d.devletler[id]; }
function unvanOf(k){ return M.unvan(durum.d, k); }
function yuz(k, b){ b = b||52; const D = dev(k.devlet);
  return k.portre ? `<div class="portre" style="width:${b}px;height:${b}px;background-image:url(img/${k.portre}.jpg)${canli(k)?"":";filter:grayscale(1)"}"></div>`
    : `<div class="portre" data-yz="${Yuz.anahtar(k,D,canli(k)?yas(k):60)}" style="width:${b}px;height:${b}px;background-image:url(&quot;${Yuz(k,D,canli(k)?yas(k):60)}&quot;);background-position:center${canli(k)?"":";filter:grayscale(1)"}"></div>`; }
function kisiSatir(k, sag){ const D = dev(k.devlet);
  return `<div class="satir">${yuz(k)}<div class="bilgi"><div class="bas">${k.ad}</div><div class="alt">${unvanOf(k)} • ${D?D.ad:""} • ${canli(k)?yas(k)+" yaş":"vefat"}</div>
    <div>${k.oyuncu?`<span class="etiket oy">Oyuncu: ${k.oyuncu.ad}</span>`:""}<span class="etiket">Nüfuz ${Math.round(k.nufuz)}</span>${k.il?`<span class="etiket">${M.ILLER[k.il].ad} sancağı</span>`:""}</div></div>${durum.mod==="cevrim"?(UI.guvenlikDugmesi(k.ugcOwner||k.oyuncu?.id)+UI.icerikDugmesi(durum.sid,"k",k.id)):""}${sag||""}</div>`; }

/* ---------- sunucu seçimi ---------- */
const sunAd = id => { const s = M.SUNUCULAR[id]; return s.cihan ? `${s.no}. ${s.ad}` : s.ad.replace(" Sunucusu",""); };
UI.EKRAN.saltanatAna = function(){
  const ana = $("scr-ana"), not = P.cihan||{}, bagli = !!SUNUCU_URL, eski = Object.keys(M.SUNUCULAR).filter(i=>!M.SUNUCULAR[i].cihan && Yerel.eskiVar(i));
  const satir = (id,mod)=>{ const s = M.SUNUCULAR[id], n = mod==="yerel" ? not[id] : (P.cevrim||{})[id]; return `<div class="satir diyar" data-yil="${s.cihan?s.yil:0}" style="--h:${(s.no||0)*47%360}" data-a="sunGir:${mod}:${id}"><div class="portre" style="background-image:url(img/${s.resim}.jpg)"></div><div class="bilgi"><div class="bas serif">${sunAd(id)}</div>
     ${n?`<div class="alt"><b style="color:#fff3d0">${n.unvan} ${n.ad}</b><br><i class="renk" style="background:${n.renk}"></i>${n.dev} • ${n.n} vilayet • ${n.t}</div>`:`<div class="alt">${s.aciklama}</div>`}<div><span class="etiket">${s.yil} yılı</span><span id="son_${mod}_${id}"></span></div></div><button class="kbtn ${n||mod==="cevrim"?"":"gr"}" data-a="sunGir:${mod}:${id}">${n?"Devam":"Gir"}</button></div>`; };
  ana.innerHTML = `<div class="arka acik" style="background-image:url(img/bg_divan.jpg)"></div>${UI.ust("Dünyalar",false)}
   <div class="yillar">${[0,1300,1451,1520].map(y=>`<button data-cag="${y}" aria-pressed="${!y}">${y||"Tümü"}</button>`).join("")}</div>
   <div class="icerik diyarlar">
   <div class="diyarBas"><b>On dünya, on ayrı tarih</b><span>Her dünyada ayrı bir hanedan kurabilirsin.</span></div>
   ${bagli?`<div class="bolum">Çevrim içi • gerçek oyuncularla</div><div id="sunDurum"><p class="bos">Bağlanılıyor…</p></div><div id="sunCev">${M.CIHAN.sunucular.map(i=>satir(i,"cevrim")).join("")}</div><div class="bolum">Tek kişilik (internetsiz)</div>`:`<p class="bos" style="padding:2px 4px 10px">Tek kişilik · İlerlemen bu cihazda saklanır.</p>`}
   ${M.CIHAN.sunucular.map(i=>satir(i,"yerel")).join("")}
   ${eski.length?`<div class="bolum" data-yil="0">Önceki dünyaların</div>${eski.map(i=>satir(i,"yerel")).join("")}`:""}</div>`;
  const filtreler=ana.querySelectorAll("[data-cag]");
  filtreler.forEach(b=>b.onclick=()=>{
    const yil=b.dataset.cag;
    filtreler.forEach(t=>t.setAttribute("aria-pressed",String(t===b)));
    ana.querySelectorAll("[data-yil]").forEach(e=>e.hidden=yil!=="0"&&e.dataset.yil!==yil);
    ana.querySelector(".diyarlar").scrollTop=0;
  });
  if (bagli && !P.onlineTerms) { $("sunCev").classList.add("gizli"); $("sunDurum").innerHTML='<button class="ucDavet" data-a="onlineKosul">Çevrim içi katılım koşullarını incele ›</button>'; } else if (bagli) sunBak();
};
/* çevrim içi liste yalnız sunucu cevap verince açılır; ulaşılamazsa oynanabilen tek kişilik dünyalar hemen altta kalır */
function sunBak(){
  const D = $("sunDurum"), L = $("sunCev"); if (!D || !L) return; D.innerHTML = `<p class="bos">Bağlanılıyor…</p>`; L.classList.add("gizli");
  Net.hesap().then(()=>Net.istek("/api/v2/sunucular")).then(j=>{ if (!D.isConnected) return; D.innerHTML = ""; L.classList.remove("gizli"); j.liste.forEach(x=>{ const e = $("son_cevrim_"+x.id); if (e) e.innerHTML = `<span class="etiket">${x.tarih}</span><span class="etiket oy">${x.oyuncu} oyuncu</span>`; }); })
    .catch(e=>{ const ben = Object.entries(P.cevrim||{}).filter(([i])=>M.SUNUCULAR[i]); if (D.isConnected) D.innerHTML = `<div class="satir dik"><div class="bas serif">Çevrim içi dünyalara ulaşılamadı</div><div class="alt">${e.message}${ben.length?`<br>Karakterin sunucuda duruyor: ${ben.map(([i,n])=>`<b style="color:#fff3d0">${sunAd(i)}, ${n.unvan} ${n.ad}</b>`).join(" • ")}`:""}<br>Aşağıdaki tek kişilik dünyalar internetsiz açılır.</div><div class="alt" id="sunKod" style="margin-top:6px;font-size:12.5px">Nedenine bakılıyor…</div><button class="btn" data-a="sunBak" style="margin-top:10px">Yeniden dene</button></div>`;
      Net.tani().then(t=>{ const k = $("sunKod"); if (!k) return; k.innerHTML = t ? `<b style="color:#fff3d0">${t.neden}</b><br>Kod: ${t.kod.replace(/[<>&]/g,"")}` : ""; }).catch(()=>{}); });
}
/* ---------- dünya haritasından devlet seçimi ---------- */
const KITA = {"Avrupa":["w_viyana",.72],"Anadolu":["w_ankara",1.3],"Asya":["w_gansu",.36],"Afrika":["w_kongo",.34],"Amerika":["w_muiska",.24],"Okyanusya":["w_arnhem",.45]};
async function cihanGir(){ const s = P.sonCihan, m = P.sonMod==="cevrim" && SUNUCU_URL && P.onlineTerms ? "cevrim" : "yerel"; if (s && ((m==="cevrim"?P.cevrim:P.cihan)||{})[s]) return sunGir(m, s); durum.sid = null; UI.git("cihan"); }
UI.EKRAN.cihan = async function(){
  if (!durum.sid || !M.SUNUCULAR[durum.sid].cihan) { const sid = P.sonCihan||"s1"; clearInterval(durum.zam); durum = {mod:SUNUCU_URL&&P.onlineTerms?"cevrim":"yerel", sid, d:null, sekme:null, il:null}; }
  const hedef=durum, {mod,sid}=hedef, n=senk.gezin(), izin=()=>senk.ayniGezin(n)&&durumMu(hedef,mod,sid)&&UI.acik()==="cihan"; const s = M.SUNUCULAR[durum.sid], ana = $("scr-ana");
  ana.innerHTML = `<div class="cihanUst"><button class="geri" data-a="geri">${Sim('geri')}</button><div class="serif cihanBas"><b>Yıl ${s.yil}</b><small id="cMod">${durum.mod==="cevrim"?"Çevrim içi":"Tek kişilik"} • Devletini seç</small></div><button class="kbtn gr" data-a="git:saltanatAna">${sunAd(durum.sid)} </button></div>
   <div class="cihanTam" id="cKap"></div>
   <div class="cihanYan"><button data-a="cZoom:1.7">${Sim('arti')}</button><button data-a="cZoom:0.6">${Sim('eksi')}</button></div>
   <div class="cihanAlt" id="cAlt"></div>`;
  try { if (!hedef.d) {const d=await dunyaAl(mod,sid,izin);if(!d||!izin())return;hedef.d=d;if(mod==="cevrim")bagDurum(hedef,"ok");} }
  catch(e){ if(!izin())return; if (mod!=="cevrim") { UI.toast("Bağlanılamadı: "+e.message, 2200); return; } UI.toast(e.message+" Tek kişilik dünya açıldı.", 3200); const d=await dunyaAl("yerel",sid,izin); if(!d||!izin())return; durum = {mod:"yerel", sid, d, sekme:null, il:null}; if ($("cMod")) $("cMod").textContent = "Tek kişilik • Devletini seç"; }
  P.sonMod = durum.mod; P.sonCihan = durum.sid; kaydet();
  const kap = $("cKap"); if (!kap) return; const d = durum.d; durum.sec = durum.sec && d.devletler[durum.sec] && M.devletIlleri(d,durum.sec).length ? durum.sec : null;
  durum.har = DunyaHarita.kur(kap, {iller:d.iller, devletler:d.devletler, secili:durum.sec, gorus:true, z:.42, bosluk:[86,132], sec:(il,dv)=>devletGoster(dv)}); devletGoster(durum.sec, true);
};
function guc(D){ return D.ordu>90000?["Çok güçlü","#5bd36a"]:D.ordu>38000?["Güçlü","#9fd35b"]:D.ordu>16000?["Orta","#f0c45a"]:["Zayıf, zorlu başlangıç","#ef7a58"]; }
function devletGoster(id, sessiz){
  const alt = $("cAlt"), d = durum.d; if (!alt) return; const degisti = durum.sec !== id; durum.sec = id;
  if (!id) { alt.innerHTML = `<div class="cihanIp">Haritada bir ülkeye dokun</div><div class="kitalar">${Object.keys(KITA).map(k=>`<button data-a="kitaGit:${k}">${k}</button>`).join("")}</div>`; return; }
  const D = dev(id), il = M.devletIlleri(d,id), h = d.karakterler[D.hukumdar], g = guc(D); if (degisti && durum.har && !sessiz) durum.har.guncelle({secili:id});
  alt.innerHTML = `<div class="satir" style="margin:0;background:none;border:0;box-shadow:none;padding:2px 0 8px">${h?yuz(h,60):""}<div class="bilgi"><div class="bas serif" style="font-size:20px"><i class="renk" style="background:${D.renk}"></i>${D.ad}</div><div class="alt">${h?`${unvanOf(h)} ${h.ad}, ${yas(h)} yaş`:""}</div>
     <div><span class="etiket">${il.length} vilayet</span><span class="etiket">Ordu ${fmt(D.ordu)}</span><span class="etiket" style="color:${g[1]}">${g[0]}</span></div></div><button class="ikbtn" data-a="cKapat">${Sim('kapat')}</button></div>
   <div class="alt" style="font-size:12.5px;color:var(--soluk);margin-bottom:9px">Şehirler: ${il.slice(0,6).map(i=>M.ILLER[i].ad).join(", ")}${il.length>6?" …":""}</div>
   <button class="btn" data-a="git:cihanKisi:${id}">Karakterini seç</button>`;
  if(durum.mod==="cevrim")alt.insertAdjacentHTML("beforeend",UI.guvenlikDugmesi(D.ugcOwner)+UI.icerikDugmesi(durum.sid,"d",D.id));
}
UI.EKRAN.cihanKisi = function(id){
  const d = durum.d; if (!d || !dev(id)) { UI.git("cihan"); return; } const D = dev(id), il = M.devletIlleri(d,id);
  const sv = k => k.gorev==="hukumdar"?0:["sehzade","valide","sultan","prenses","hatun"].includes(k.gorev)?1:["sadrazam","vezir","serasker","kaptan","seyh"].includes(k.gorev)?2:k.rutbe===5||k.gorev==="bey"?3:4, BASL = ["Hükümdar","Hanedan","Devlet adamları ve komutanlar","Beyler","Askerler ve halk"];
  const ks = Object.values(d.karakterler).filter(k=>canli(k)&&k.devlet===id&&yas(k)>=12).sort((a,b)=>sv(a)-sv(b)||(b.rutbe||0)-(a.rutbe||0)||b.nufuz-a.nufuz); let son = -1;
  $("scr-ana").innerHTML = `<div class="arka acik" style="background-image:url(img/bg_divan.jpg)"></div>${UI.ust(D.ad,false)}<div class="icerik"><p class="bos" style="padding:2px 0 10px">${sunAd(durum.sid)} sunucusu • ${d.tarih} • ${il.length} vilayet</p>
   <div class="satir one"><div class="portre" style="background-image:url(img/u_yeniceri.jpg)"></div><div class="bilgi"><div class="bas serif">Kendi karakterini oluştur</div><div class="alt">Adını, kökenini ve nereden başlayacağını sen seç. Köyden çık, tahta yürü ya da kendi devletini kur.</div></div><button class="kbtn" data-a="git:karakterYarat:${id}">Oluştur</button></div>
   ${ks.map(k=>{ const v = sv(k), b = v!==son ? `<div class="bolum">${BASL[v]}</div>` : ""; son = v; return b+kisiSatir(k, k.id===d.benim?`<span class="etiket oy">Sensin</span>`:k.oyuncu?`<button class="kbtn gr" data-a="kDolu:${k.id}" style="font-size:13.5px">Dolu<br>Başka dünya</button>`:`<button class="kbtn gr" data-a="kSec:${k.id}">Seç</button>`); }).join("")}</div>`;
};
const KOKEN = {asker:["kilic","Savaşçı","Savaş +2"],alim:["tomar","Bilgin","Siyaset +2"],tuccar:["kese","Tüccar","İki kat kese"],soylu:["tac","Soylu","Nüfuz +8"]};
UI.EKRAN.karakterYarat = function(id){
  const d = durum.d; if (!d || !dev(id)) { UI.git("cihan"); return; } const D = dev(id), R = M.rutbeler(D), r = durum.kRut = Math.min(5, durum.kRut|0), kk = durum.kKok = durum.kKok||"asker", ad = durum.kAd||"", tek = M.devletIlleri(d,id).length<2;
  if (tek && r===5) durum.kRut = 0; durum.kDev = id;
  const ornek = {id:"yeni"+ad+kk, ad:ad||"?", cins:"e", gorev:durum.kRut===5?"bey":durum.kRut>=2?"asker":"halk", devlet:id, rutbe:durum.kRut, dogum:0, olum:null};
  $("scr-ana").innerHTML = `<div class="arka acik" style="background-image:url(img/bg_divan.jpg)"></div>${UI.ust("Karakterini Oluştur",false)}<div class="icerik">
   <div style="display:flex;gap:12px;align-items:center;margin-bottom:6px"><div class="portre" data-yz="${Yuz.anahtar(ornek,D,[14,16,19,24,30,34][durum.kRut])}" style="width:92px;height:92px;background-image:url(&quot;${Yuz(ornek,D,[14,16,19,24,30,34][durum.kRut])}&quot;);background-position:center"></div><div style="flex:1;min-width:0"><div class="ust-y">${D.ad.toLocaleUpperCase("tr")} • ${d.tarih.toLocaleUpperCase("tr")}</div><input class="girdi" id="kAd" maxlength="18" placeholder="Adın (ör. ${M.ISIM[D.kul]?M.ISIM[D.kul].e[0]:"Orhan"})" value="${ad}"></div></div>
   <div class="bolum">Kökenin</div><div class="izgara" style="grid-template-columns:repeat(4,1fr);gap:7px">${Object.entries(KOKEN).map(([k,v])=>`<button class="koken ${k===kk?"on":""}" data-a="kKok:${k}"><span>${Sim(v[0])}</span><b>${v[1]}</b><small>${v[2]}</small></button>`).join("")}</div>
   <div class="bolum">Nereden başlayacaksın?</div><p class="bos" style="padding:0 2px 6px;text-align:left">Üst rütbeler oyun içinde kazandığın elmasla açılır. Elmasın: <b style="color:var(--altin)">${fmt(P.elmas)}</b></p>
   <div class="secim" style="max-height:none">${R.slice(0,5).concat(["Derebeyi"]).map((a,i)=>`<button data-a="kRutY:${i}" ${i===5&&tek?kapali("Bu devlette boş toprak yok. Başka bir rütbe ya da devlet seç."):""} class="${i===durum.kRut?"on":""}" style="${i===5&&tek?"opacity:.45":""}"><b>${a}</b><span style="font-size:12px;color:var(--soluk);margin-left:auto;text-align:right">${i===5&&tek?"Bu devlette boş toprak yok":M.BASLA_KREDI[i]?M.BASLA_KREDI[i]+" elmas"+(i===5?" • kendi kalen":" • ×"+M.BASLA_KOLAY[i]+" hız"):"Ücretsiz"}</span></button>`).join("")}</div>
   <button class="btn" data-a="kariyerOnay" style="margin:12px 0 18px">Yola çık</button></div>`;
};
async function sunGir(mod, sid){
  if(senk.yaziliyor()){UI.toast("Önceki dünya işlemi tamamlanıyor.",1800);return;}
  const nerede = UI.acik(), n=senk.gezin(), izin=()=>senk.ayniGezin(n)&&UI.acik()===nerede; UI.toast("Dünya yükleniyor…", mod==="cevrim"?40000:900);
  try { const d=await dunyaAl(mod, sid, izin); if(!d||!izin())return; clearInterval(durum.zam); durum = {mod, sid, d, sekme:null, il:null}; if(mod==="cevrim")bagDurum(durum,"ok"); if (mod==="cevrim") { P.sonSunucu = sid; kaydet(); } if (M.SUNUCULAR[sid].cihan) { P.sonCihan = sid; P.sonMod = mod; kaydet(); } }
  catch(e){ if(!izin())return; UI.toast("Bağlanılamadı: "+e.message, 2200); if (mod==="cevrim" && UI.acik()===nerede && nerede!=="karakterlerim") UI.acik()==="saltanatAna" ? sunBak() : UI.git("saltanatAna"); return; }
  UI.toast("", 1);
  if (!durum.d.benim) UI.git(M.SUNUCULAR[sid].cihan?"cihan":"karakterSec"); else UI.git("saltanatOyun");
}
UI.EKRAN.karakterSec = function(f){
  if (M.SUNUCULAR[durum.sid] && M.SUNUCULAR[durum.sid].cihan) { UI.EKRAN.cihan(); return; }
  const d = durum.d; f = f || "osmanli";
  const ks = Object.values(d.karakterler).filter(k=>canli(k)&&yas(k)>=12);
  const devs = [...new Set(ks.map(k=>k.devlet))].sort((a,b)=>(a==="osmanli"?-1:b==="osmanli"?1:0)||ks.filter(k=>k.devlet===b).length-ks.filter(k=>k.devlet===a).length);
  const liste = ks.filter(k=>k.devlet===f).sort((a,b)=>(b.gorev==="hukumdar")-(a.gorev==="hukumdar")||(!!b.portre)-(!!a.portre)||b.nufuz-a.nufuz);
  $("scr-ana").innerHTML = `<div class="arka acik" style="background-image:url(img/bg_divan.jpg)"></div>${UI.ust("Karakter Seç",false)}
   <div class="sekmeler">${devs.map(x=>`<button class="sekme ${x===f?"on":""}" data-a="git:karakterSec:${x}" style="flex:none">${dev(x).ad}</button>`).join("")}</div>
   <div class="icerik"><p class="bos" style="padding:4px 0 10px">${d.ad} • ${d.tarih}</p>
   <div class="satir one"><div class="portre" style="background-image:url(img/u_yeniceri.jpg)"></div><div class="bilgi"><div class="bas serif">Kendi yolunu çiz</div><div class="alt">Köylü çocuğu olarak doğ; ocağa gir, ağa ol, paşa ol. Darbeyle tahta çık ya da sancağında kendi devletini kur.</div></div><button class="kbtn" data-a="kariyerAc">Başla</button></div>
   <div class="bolum">Tarihî karakterler</div>
   ${liste.map(k=>kisiSatir(k, k.oyuncu?`<span class="etiket">Dolu</span>`:`<button class="kbtn" data-a="kSec:${k.id}">Seç</button>`)).join("")}</div>`;
};
function kSec(id){ const k = durum.d.karakterler[id], D = dev(k.devlet);
  UI.modal(`<div style="display:flex;justify-content:center;margin-bottom:8px">${yuz(k,96)}</div><h3>${k.ad}</h3><p>${unvanOf(k)} • ${D.ad} • ${yas(k)} yaş</p>
   <div class="stat">Savaş <span>${k.savas}/10</span></div><div class="stat">Siyaset <span>${k.siyaset}/10</span></div><div class="stat">Nüfuz <span>${Math.round(k.nufuz)}</span></div>
   <p style="font-size:13px">${k.gorev==="hukumdar"?"Devletin başısın: atama, azil, sancak, ferman ve sefer senin elinde.":k.gorev==="sehzade"?"Tahtın adaylarındansın. Nüfuz topla, sancağa çık; vakti gelince taht senin olabilir.":k.cins==="k"?"Harem ve divan entrikaları, siyasi evlilikler ve çocuklarının geleceği senin elinde.":"Divanda yüksel, seferlerde nam kazan."}</p>
   ${ben()&&ben().id!==id?`<p style="font-size:13px;color:#ffb0a0">Bu dünyadaki karakterin ${ben().ad} bırakılır; rütbesi ve kesesi geri gelmez.</p>`:""}<button class="btn" id="kOnay">Bu karakterle oyna</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
  $("kOnay").onclick = async () => { UI.modalKapat(); try { const s = await emirVer({tur:"sec", kim:id}); UI.toast(s.mesaj, 1800); if (s.ok) { durum.sekme = null; UI.git("saltanatOyun"); } else if (/tarafından oynanıyor/.test(s.mesaj)) kDolu(id); else UI.yenile(); } catch(e){ UI.toast("Hata: "+e.message, 2000); } };
}

/* ---------- karakter başkasındaysa: boş olduğu dünyalar ---------- */
async function kDolu(id){ const k = durum.d.karakterler[id]; if (!k) return; const D = dev(k.devlet), simdi = durum.sid, yil = M.SUNUCULAR[simdi].yil, tarihi = M.SUNUCULAR[simdi].kisiler.some(x=>x.id===id), don = {id, dv:k.devlet};
  if (!M.cihanMi({sunucu:simdi})) { UI.toast("Bu karakteri başka bir oyuncu oynuyor.", 2000); return; }
  const ayni = M.CIHAN.sunucular.filter(s=>M.SUNUCULAR[s].yil===yil), not = {cevrim:P.cevrim||{}, yerel:P.cihan||{}};
  const satir = (s,mod)=>{ const n = not[mod][s]; return `<button data-a="kGec:${mod}:${s}" id="kd_${mod}_${s}"><div class="portre" style="background-image:url(img/${M.SUNUCULAR[s].resim}.jpg)"></div><div style="min-width:0"><b>${sunAd(s)}</b><div style="font-size:12.5px;color:var(--soluk)">${n?`Burada ${n.ad} sensin`:mod==="yerel"?"Yalnız sen oynarsın, internet gerekmez":"Gerçek oyuncularla"}</div></div><span class="etiket ${mod==="yerel"?"oy":""}" style="margin-left:auto">${mod==="yerel"?"Boş":"Bakılıyor…"}</span></button>`; };
  durum.don = don; const cev = SUNUCU_URL ? ayni.filter(s=>!(durum.mod==="cevrim"&&s===simdi)) : [];
  UI.modal(`<div style="display:flex;justify-content:center;margin-bottom:8px">${yuz(k,84)}</div><h3>${k.ad} dolu</h3><p>${k.oyuncu?`Bu dünyada ${k.oyuncu.ad} oynuyor.`:"Bu dünyada başka bir oyuncu aldı."} ${tarihi?"Aynı karakteri boş olduğu dünyada alabilirsin:":`${D.ad} için başka bir dünyaya geçebilirsin:`}</p>
   ${cev.length?`<div class="bolum" style="margin-top:6px">Çevrim içi</div><div class="secim" style="max-height:none">${cev.map(s=>satir(s,"cevrim")).join("")}</div>`:""}
   <div class="bolum">Tek kişilik</div><div class="secim" style="max-height:none">${ayni.map(s=>satir(s,"yerel")).join("")}</div>
   <button class="btn koyu" onclick="UI.modalKapat()">Bu dünyada kal</button>`);
  const yaz = (s,t,c)=>{ const e = $("kd_cevrim_"+s); if (!e) return; const x = e.querySelector(".etiket"); x.textContent = t; x.className = "etiket "+(c||""); if (c==="kr") { e.dataset.n = t==="Dolu"?"Bu dünyada da başka bir oyuncu almış.":t==="Yaşamıyor"?"Bu karakter o dünyada artık yaşamıyor.":"Çevrim içi dünyalara ulaşılamıyor. Tek kişilik dünyayı seçebilirsin."; e.setAttribute("aria-disabled","true"); } };
  if (!cev.length) return;
  try { const j = await Net.istek("/api/v2/sunucular"), say = Object.fromEntries(j.liste.map(x=>[x.id,x]));
    for (const s of cev) { if (!$("kd_cevrim_"+s)) return; if (!tarihi) { yaz(s, say[s].tarih); continue; } if (!say[s].oyuncu) { yaz(s, "Boş", "oy"); continue; }
      try { const r = await Net.istek("/api/v2/dunya?s="+s), c = r.dunya.karakterler[id]; if (!c || c.olum!=null) yaz(s, "Yaşamıyor", "kr"); else if (c.oyuncu && r.ozel.benim!==id) yaz(s, "Dolu", "kr"); else yaz(s, r.ozel.benim===id?"Sensin":"Boş", "oy"); } catch(e) { yaz(s, "Bakılamadı"); } } }
  catch(e) { for (const s of cev) yaz(s, "Bağlantı yok", "kr"); }
}
async function kGec(mod, sid){ const don = durum.don; UI.modalKapat(); await sunGir(mod, sid); if (!don || durum.sid!==sid || durum.mod!==mod || !durum.d) return;
  const c = durum.d.karakterler[don.id]; if (durum.d.benim===don.id) return; if (!dev(don.dv) || !M.devletIlleri(durum.d,don.dv).length) { UI.toast("Bu devlet o dünyada artık yok; başka bir devlet seç.", 2600); if (durum.d.benim) UI.git("cihan"); return; }
  UI.git("cihanKisi", don.dv); if (c && canli(c) && !c.oyuncu) kSec(don.id); }
/* ---------- Karakterlerim: bütün dünyalardaki karakterler, silme ve yeniden oluşturma ---------- */
function notYuz(n){ return n.p ? `<div class="portre" style="width:62px;height:62px;background-image:url(img/${n.p}.jpg)"></div>` : n.k && n.D ? (()=>{ const k = {id:n.id, ad:n.ad, ...n.k}; return `<div class="portre" data-yz="${Yuz.anahtar(k,n.D,n.yas)}" style="width:62px;height:62px;background-image:url(&quot;${Yuz(k,n.D,n.yas)}&quot;);background-position:center"></div>`; })() : `<div class="madalya" style="background:radial-gradient(circle,${n.renk||"#8a5a2a"},#1a1010)">${Sim("sarik","width:34px;height:34px")}</div>`; }
function eskiNot(sid){ try { const d = JSON.parse(localStorage.getItem(Yerel.anahtar(sid))), k = d && M.oyuncuKarakteri(d,"yerel"); return k ? kNot(d, k, d.devletler[k.devlet], M.tarih(d)) : null; } catch(e){ return null; } }
let karBak = 0;
UI.EKRAN.karakterlerim = function(){
  const cev = Object.entries(P.cevrim||{}), yer = Object.entries(P.cihan||{}).concat(Object.keys(M.SUNUCULAR).filter(i=>!M.SUNUCULAR[i].cihan&&Yerel.eskiVar(i)).map(i=>[i,eskiNot(i)]).filter(x=>x[1])).filter(([i])=>M.SUNUCULAR[i]), h = KAHRAMAN[P.deste.kahraman];
  const satir = (sid,n,mod)=>`<div class="satir dik"><div class="ikili">${notYuz(n)}<div class="bilgi"><div class="bas serif">${n.ad}</div><div class="alt"><b style="color:#fff3d0">${n.unvan}</b>${n.yas?` • ${n.yas} yaş`:""}<br><i class="renk" style="background:${n.renk}"></i>${n.dev} • ${n.n} vilayet</div><div><span class="etiket">${sunAd(sid)}</span><span class="etiket">${n.t}</span></div></div></div>
    <div class="karDug"><button class="kbtn" data-a="sunGir:${mod}:${sid}">Oyna</button><button class="kbtn gr" data-a="karDegis:${mod}:${sid}">Değiştir</button><button class="kbtn kz" data-a="karSil:${mod}:${sid}">Sil</button></div></div>`;
  $("scr-ana").innerHTML = `<div class="arka acik" style="background-image:url(img/bg_divan.jpg)"></div>${UI.ust("Karakterlerim",false)}<div class="icerik">
   <div class="satir one"><div class="portre" style="background-image:url(img/${h.resim}.jpg)"></div><div class="bilgi"><div class="bas serif">${P.ad}</div><div class="alt"><b style="color:#fff3d0">Seviye ${seviye()} • Güç ${fmt(gucPuani())}</b><br>${cev.length+yer.length?`${cev.length+yer.length} dünyada karakterin var.`:"Henüz karakterin yok."} Her dünyada bir karakterin olur.</div></div></div>
   ${SUNUCU_URL?`<div class="bolum">Çevrim içi dünyalar</div>${cev.map(([s,n])=>satir(s,n,"cevrim")).join("")||`<p class="bos">Çevrim içi dünyalarda karakterin yok.</p>`}`:""}
   <div class="bolum">Tek kişilik dünyalar</div>${yer.map(([s,n])=>satir(s,n,"yerel")).join("")||`<p class="bos">Tek kişilik dünyalarda karakterin yok.</p>`}
   <button class="btn" data-a="git:saltanatAna" style="margin:12px 0 18px">Başka bir dünyada karakter al</button></div>`;
  // çevrim içi karakterlerin son hâli: yalnız oyuncunun bulunduğu dünyalar sorulur
  if (SUNUCU_URL && cev.length && Date.now()-karBak > 6e4) { karBak = Date.now(); const once = JSON.stringify(P.cevrim);
    const hedef=durum, token=senk.oku(hedef); Promise.all(cev.map(([s])=>Net.istek("/api/v2/dunya?s="+s).then(r=>{if(senk.gecerli(token,durum)&&UI.acik()==="karakterlerim")cevNot(s,M.birlestir(r.dunya,r.ozel));}).catch(()=>{}))).then(()=>{ if (JSON.stringify(P.cevrim)!==once && UI.acik()==="karakterlerim") tazele(()=>UI.EKRAN.karakterlerim()); }); }
};
async function karDegis(mod, sid){ await sunGir(mod, sid); if (durum.sid===sid && durum.mod===mod && durum.d && durum.d.benim) { UI.git(M.SUNUCULAR[sid].cihan?"cihan":"karakterSec"); UI.toast("Devletini seç, sonra karakterini seç ya da oluştur.", 2600); } }
function karSil(mod, sid){ const n = mod==="cevrim" ? (P.cevrim||{})[sid] : (P.cihan||{})[sid]||eskiNot(sid); if (!n) return; const yil = M.SUNUCULAR[sid].yil;
  UI.modal(`<div style="display:flex;justify-content:center;margin-bottom:8px">${notYuz(n)}</div><h3>${n.ad} silinsin mi?</h3><p>${sunAd(sid)} dünyasındaki ${n.unvan} ${n.ad} senin olmaktan çıkar. Rütben, nüfuzun ve kesen gider, geri gelmez.${mod==="cevrim"?" Dünya sürer; tarihî kişiyi başka bir oyuncu alabilir.":""}</p>
   <button class="btn mavi" id="ksSil">Karakteri sil</button>${mod==="yerel"?`<button class="btn mavi" id="ksDunya">Karakteri sil, dünyayı ${yil} yılından başlat</button>`:""}<button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
  $("ksSil").onclick = ()=>karSilOnay(mod, sid, 0, n); if ($("ksDunya")) $("ksDunya").onclick = ()=>karSilOnay(mod, sid, 1, n); }
let siliyor = false;
async function karSilOnay(mod, sid, dunyaDa, n){ if (siliyor||senk.yaziliyor()) return; siliyor = true; const bitir=senk.yazBasla(); UI.modalKapat();
  try { if (mod==="cevrim") { const r = await Net.istek("/api/v2/emir", {s:sid, e:{tur:"birak"}}); if (!r.sonuc.ok && r.ozel.benim) throw new Error(r.sonuc.mesaj); cevAl(sid, r); if (P.bekleyenSavas && P.bekleyenSavas.s===sid) delete P.bekleyenSavas; }
    else if (dunyaDa) { delete Yerel.bellek[sid]; localStorage.removeItem(Yerel.anahtar(sid)); if (P.cihan) delete P.cihan[sid]; }
    else { const d = Yerel.yukle(sid); M.eylem(d, Yerel.oyuncu(), {tur:"birak"}, Date.now()); Yerel.sakla(sid, d); if (P.cihan) delete P.cihan[sid]; }
    if (durum.sid===sid && durum.mod===mod) { senk.gezin(); clearInterval(durum.zam); durum.sid = null; durum.d = null; } kaydet(); UI.yenile();
    UI.modal(`<h3>${n.ad} silindi</h3><p>${sunAd(sid)} dünyasında yeni bir karakter seçebilir ya da kendi karakterini oluşturabilirsin.</p><button class="btn" id="ksYeni">Yeni karakter</button><button class="btn koyu" onclick="UI.modalKapat()">Şimdi değil</button>`);
    $("ksYeni").onclick = ()=>{ UI.modalKapat(); sunGir(mod, sid); };
  } catch(e) { UI.toast("Silinemedi: "+e.message, 2600); } finally { siliyor = false; bitir(); } }

/* ---------- oyun ---------- */
/* çevrim içi sunucu henüz birlik kurallarını bilmiyorsa birlik ekranı saklanır, oyun eski görevlerle sürer */
const birliksiz = (d,k) => durum.mod==="cevrim" && !k.birlik && dev(k.devlet).hukumdar!==k.id;
const SEKME = {birlik:["cadir","Birliğim"], kariyer:["yildiz","Yükseliş"], harita:["dunya","Harita"], divan:["saray","Divan"], hanedan:["tac","Hanedan"], haber:["tomar","Haberler"]};
UI.EKRAN.saltanatOyun = function(){
  const d = durum.d, k = ben();
  if (!k) { UI.git("karakterSec"); return; }
  const huk = dev(k.devlet).hukumdar===k.id, liste = huk ? ["harita","divan","hanedan","haber"] : (birliksiz(d,k)?[]:["birlik"]).concat(k.rutbe!=null?["kariyer"]:[], ["divan","hanedan","harita","haber"]);
  if (["vaka","mektup"].includes(durum.sekme)) { durum.haber = durum.sekme; durum.sekme = "haber"; }
  if (!liste.includes(durum.sekme)) durum.sekme = liste[0];
  const sekme = durum.sekme, tam = sekme==="harita" && M.SUNUCULAR[durum.sid].cihan;
  const D = dev(k.devlet), bekleyen = bekleyenIs(d,k), ic = ({birlik,kariyer,harita,divan,hanedan,haber})[sekme](d,k,D);
  $("scr-ana").innerHTML = `<div class="arka acik" style="background-image:url(img/bg_divan.jpg)"></div>
   <div class="ust"><button class="geri" data-a="geri">${Sim('geri')}</button>
    <div class="profil">${yuz(k,44)}<div style="min-width:0"><b>${k.ad}</b><small>${unvanOf(k)} • ${D.ad}</small></div></div>
    <div class="emirKutu"><b class="serif">${d.tarih}</b><div class="emir">${Array.from({length:M.EMIR_MAX},(_,i)=>`<i class="${i<k.emir?"d":""}"></i>`).join("")}</div><small>${k.emir} emir hakkın var</small>${durum.mod==="cevrim"?agKontrol(durum):""}</div></div>
   ${tam?`<div class="haritaTam" id="sIcerik">${ic}</div>`:`<div class="icerik" id="sIcerik">${ic}</div>`}
   <div class="altnav oyunNav" style="grid-template-columns:repeat(${liste.length},1fr)">${liste.map(a=>`<button class="${sekme===a?"on":""}" data-a="sSekme:${a}"><span>${Sim(SEKME[a][0])}</span>${SEKME[a][1]}${a==="haber"&&bekleyen?`<i class="nokta"></i>`:""}</button>`).join("")}</div>`;
  const hedef=durum; clearInterval(hedef.zam);
  const zan=setInterval(()=>{if(durum!==hedef||UI.acik()!=="saltanatOyun"||!$("sIcerik")){clearInterval(zan);return;} dunyaYenile(false);},hedef.mod==="cevrim"?45000:60000);
  hedef.zam=zan;
  if (k.olay && sekme!=="divan" && sekme!=="kariyer") setTimeout(()=>{ if ($("modal").classList.contains("gizli")) olayGoster(); }, 300);
};
async function dunyaYenile(el=false){
  const hedef=durum, {mod,sid}=hedef;
  const gorunur=()=>UI.acik()==="saltanatOyun"&&!!$("sIcerik");
  if(!gorunur()||hedef.agOkuyor||senk.yaziliyor()||document.hidden||$("sIcerik").offsetParent===null||!$("modal").classList.contains("gizli")) return;
  const token=senk.oku(hedef), izin=()=>durumMu(hedef,mod,sid)&&gorunur()&&senk.gecerli(token,hedef);
  hedef.agOkuyor=true;
  if(mod==="cevrim")bagDurum(hedef,"bekliyor");
  try {
    // A queued battle result is retried on entry/poll/manual as before, but never
    // concurrently with another order.
    if(mod==="cevrim"&&P.bekleyenSavas?.s===sid){
      const bitir=senk.yazBasla();
      try{const r=await bekleyenGonder();if(r&&durumMu(hedef,mod,sid)&&gorunur()){hedef.d=r.dunya;bagDurum(hedef,"ok");UI.toast(r.sonuc.mesaj,2500);UI.EKRAN.saltanatOyun();}}
      catch(e){if(durumMu(hedef,mod,sid)&&gorunur()){bagDurum(hedef,"hata");if(el)UI.toast("Sonuç bekliyor: "+e.message,2500);}}
      finally{bitir();}
      return;
    }
    const d=await dunyaAl(mod,sid,izin,true);
    if(!d||!izin())return;
    hedef.d=d; if(mod==="cevrim")bagDurum(hedef,"ok");
    if(hedef.sekme==="harita"&&$("cKap")&&hedef.har&&d.benim){const b=ben();hedef.har.guncelle({iller:d.iller,devletler:d.devletler,hedef:haritaHedef(d,b)});return;}
    const sc=$("sIcerik").scrollTop;UI.EKRAN.saltanatOyun();if($("sIcerik"))$("sIcerik").scrollTop=sc;
  }catch(e){if(izin()&&mod==="cevrim"){bagDurum(hedef,"hata");if(el)UI.toast("Eşitleme olmadı: "+e.message,2200);}}
  finally{hedef.agOkuyor=false;if(durum===hedef&&hedef.agHal==="bekliyor")bagDurum(hedef,hedef.agSon?"ok":"bilinmiyor",false);}
}
function bekleyenIs(d,k){ return d.teklifler.filter(t=>t.karar===k.id).length + (d.mektup||[]).length + (d.arz||[]).filter(a=>a.kim!==k.id).length; }
const yz = x => "%"+Math.round(x*100);
const olcek = (n,ad,cls) => `<div class="olc ${cls||(n>=60?"iyi":n>=40?"":"kotu")}"><i style="width:${Math.max(2,Math.min(100,n))}%"></i><span>${ad}</span></div>`;
/* birlikteki kişi: gerçek bir karakter ya da yalnız bu birlikte yaşayan bir er */
function kisiOf(x,k){ const c = x.id && durum.d.karakterler[x.id]; return c || {id:"b"+x.ad+x.y, ad:x.ad, cins:"e", gorev:x.r>=5?"bey":x.r>=2?"asker":"halk", devlet:k.devlet, rutbe:Math.min(8,x.r|0), dogum:x.y||durum.d.yilNow-28, olum:null, es:[], birlikten:1}; }
const kisiUn = (x,k) => { const c = kisiOf(x,k); return c.birlikten ? (x.r===4 && k.birlik.r===0 ? "Köy ağası" : M.rutbeler(dev(k.devlet))[Math.min(8,x.r|0)]) : unvanOf(c); };
function birlik(d,k,D){
  const b = k.birlik; if (!b) return `<p class="bos">Birliğin toplanıyor…</p>`; const r = b.r, S = (is,no)=>yz(M.birlikSans(d,k,is,no)), kom = kisiOf(b.kom,k), rak = kisiOf(b.rak,k), Y = M.yetki(d,k), it = Math.floor(k.itibar||0), esik = M.terfiEsik(k), var1 = k.emir>=1, hed = 100+(k.rutbe|0)*80;
  const h = (is,ad,alt,ok,cls)=>`<button class="hamle ${cls||""}" data-a="blk:${is}" ${!var1?kapali(EMIR_YOK):ok===false?kapali(ad+": "+alt+"."):""}><b>${ad}</b><small>${alt}</small></button>`;
  const e = b.emir||{}, E = M.emirBul(r,e.tur), sav = e.tur==="akin"||e.tur==="sefer", eBas = e.tur==="akin" ? "Akına çık" : e.tur==="sefer" ? `${M.ILLER[e.il].ad} seferi` : E ? E[1] : "Yeni emir bekleniyor", eMet = e.tur==="akin" ? "Sınırın ötesine akın var. Komutan bölüğünü çağırıyor." : e.tur==="sefer" ? `Hükümdar ${M.ILLER[e.il].ad} üzerine yürümeye karar verdi. Ordunun başına seni koydu.` : E ? E[2] : "";
  const ust = [k].concat(b.kom.id===D.hukumdar?[]:[kom]); const bul = g=>Object.values(d.karakterler).find(c=>canli(c)&&c.devlet===k.devlet&&c.gorev===g); for (const g of ["serasker","sadrazam"]) { const c = bul(g); if (c && !ust.includes(c) && (r==null||r<(g==="serasker"?6:8)) && r!=null) ust.push(c); } const hk = d.karakterler[D.hukumdar]; if (hk) ust.push(hk);
  const oy = Object.values(d.karakterler).filter(c=>canli(c)&&c.oyuncu&&c.id!==k.id&&c.devlet===k.devlet).slice(0,6);
  const onde = b.rak.iti > (k.itibar||0), maxI = Math.max(esik||60, b.rak.iti, it, 1), resim = r==null||r>=7?"kapak_divan":r===0?"kapak_kale":"kapak_ordugah";
  const sart = [[it>=esik, `İtibarın ${esik} olsun`, `${it} / ${esik}`], [b.kom.mem>=40, `${kom.ad} seni önersin`, `memnuniyet ${b.kom.mem}, en az 40`], [!onde, `Rakibin ${rak.ad} önüne geç`, `onun itibarı ${Math.round(b.rak.iti)}`]];
  return `<div class="birlikUst" style="background-image:url(img/${resim}.jpg)"><div><small>${r==null?"ÇEVREN":r>=7?"MAKAMIN":r===0?"KÖYÜN":"BİRLİĞİN"}</small><b>${b.ad}</b><span>${unvanOf(k)} ${k.ad}</span></div></div>
   ${k.olay?olayKart(k):""}
   <div class="emirKart ${sav?"savas":""}"><div class="muhur">${Sim(sav?"kilic":"ferman")}</div><div class="ust-y">${r==null?"BUGÜN SARAYDA":e.tur==="sefer"?"HÜKÜMDARIN EMRİ":"KOMUTANININ EMRİ"}</div><h4>${eBas}</h4><p>${eMet}</p>
     ${E&&!sav?`<div class="kazanc"><span>Tutma ihtimali <b>${S("emir")}</b></span>${E[5]?`<span>İtibar <b>+${E[5]}</b></span>`:`<span>Nüfuz <b>+3</b></span>`}${E[6]?`<span>Akçe <b>+${E[6]}</b></span>`:""}</div>`:""}
     <button class="btn" data-a="blk:emir" ${k.emir<(sav?2:1)?kapali(EMIR_YOK):""}>${sav?`${Sim("kilic")} Savaşa katıl (2 emir)`:"Emri yerine getir (1 emir)"}</button><button class="duzBtn" data-a="blk:baska">Başka bir iş iste (memnuniyet -4)</button></div>
   ${ust.length>1?`<div class="bolum">Emir zinciri</div><div class="zincir">${ust.map((c,i)=>`${i?`<i>${Sim("geri")}</i>`:""}<button ${c===k?kapali("Bu sensin."):c.birlikten?kapali(`${c.ad}: onunla aranı aşağıdaki hamlelerle kurarsın.`):`data-a="kisi:${c.id}"`}>${yuz(c,ust.length>4?46:54)}<b>${c===k?"Sen":c.ad}</b><small>${c===kom?kisiUn(b.kom,k):unvanOf(c)}</small></button>`).join("")}</div>`:""}
   <div class="bolum">${r==null||b.kom.id===D.hukumdar?"Hükümdarın":"Komutanın"}: ${kom.ad}</div>
   <div class="satir dik"><div class="ikili">${yuz(kom,64)}<div class="bilgi"><div class="alt">${kisiUn(b.kom,k)}</div>${olcek(b.kom.mem, "Senden memnuniyeti "+b.kom.mem)}<div class="alt">${b.kom.mem>=80?"Terfini kendi eliyle yazar, eşiğin düşer.":b.kom.mem>=40?"Terfi zamanı gelince seni önerir.":"Seni terfiye önermiyor. Önce gözüne gir."}</div></div></div>
     <div class="hamleler">${h("gorus","Gözüne gir","ihtimal "+S("gorus"))}${k.rutbe!=null?`<button class="hamle" data-a="hizmet:hediye" ${!var1?kapali(EMIR_YOK):(k.kese||0)<hed?kapali(`Kesende ${hed} akçe olmalı.`):""}><b>Hediye sun</b><small>${hed} akçe</small></button>`:""}${b.kom.id!==D.hukumdar?h("sikayet","Şikâyet et",b.kom.mem<45?"ihtimal "+S("sikayet"):"aranız bozulursa",b.kom.mem<45,"kz"):""}</div></div>
   <div class="bolum">Yakınındakiler</div>
   ${b.yol.map((y,i)=>{ const c = kisiOf(y,k); return `<div class="satir dik"><div class="ikili">${yuz(c,50)}<div class="bilgi"><div class="bas">${c.ad}</div><div class="alt">${kisiUn(y,k)}${y.dost>=50?" • senin adamın":""}</div>${olcek(y.dost,"Dostluk "+y.dost, y.dost>=50?"iyi":"altin")}</div></div>
     <div class="hamleler">${h("yakin:"+i,"Yanına çek","dostluk artar")}${h("omuz:"+i,"Birlikte talim","itibar, savaş")}${h("destek:"+i,"Seni övsün",y.dost>=50?"komutana":"dostluk 50 ister",y.dost>=50)}</div></div>`; }).join("")}
   ${oy.length?`<div class="bolum">Aynı saftaki oyuncular</div>${oy.map(c=>kisiSatir(c,`<button class="kbtn gr" data-a="kisi:${c.id}">Aç</button>`)).join("")}`:""}
   <div class="bolum">Rakibin: ${rak.ad}</div>
   <div class="satir dik"><div class="karsi"><div>${yuz(k,58)}<b>Sen</b></div><div class="terazi"><div class="olc iyi"><i style="width:${Math.max(3,it/maxI*100)}%"></i><span>İtibarın ${it}</span></div><div class="olc kotu"><i style="width:${Math.max(3,b.rak.iti/maxI*100)}%"></i><span>${rak.ad} ${Math.round(b.rak.iti)}</span></div><small>${onde?"Rakibin önde. Terfi sırası gelince o seçilebilir.":"Öndesin. Sen çalıştıkça o da çalışıyor."}</small></div><div>${yuz(rak,58)}<b>${kisiUn(b.rak,k)}</b></div></div>
     <div class="hamleler">${r!=null&&r<=4?h("duello","Düelloya çağır","ihtimal "+S("duello"),true,"kz"):""}${h("kuyu","Kuyusunu kaz","ihtimal "+S("kuyu"),true,"kz")}${h("baris","Yanına al","ihtimal "+S("baris"))}</div></div>
   ${k.rutbe!=null&&k.rutbe<8?`<div class="bolum">Nasıl yükselirsin?</div><div class="satir dik"><div class="alt" style="margin-bottom:6px">Sıradaki rütbe: <b style="color:#ffe9a8">${M.rutbeler(D)[k.rutbe+1]}</b></div>${sart.slice(0,k.rutbe<6?3:1).map(([ok,a,z])=>`<div class="sart ${ok?"ok":""}">${Sim(ok?"onay":"kilit")}<div><b>${a}</b><small>${z}</small></div></div>`).join("")}<button class="btn" data-a="terfi" ${it>=esik&&(k.rutbe>=6||b.kom.mem>=40)?var1?"":kapali(EMIR_YOK):kapali("Önce yukarıdaki şartları tamamla.")}>Terfi iste (1 emir)</button></div>`
     :r==null?`<div class="bolum">Nasıl yükselirsin?</div><div class="satir dik"><div class="sart ${k.nufuz>=60?"ok":""}">${Sim(k.nufuz>=60?"onay":"kilit")}<div><b>Nüfuzunu 60'a çıkar</b><small>şu an ${Math.round(k.nufuz)}</small></div></div><div class="alt">Nüfuzun arttıkça sözün divanda geçer; taht boşalınca güçlü olan oturur.</div></div>`:""}
   ${Y.sefer==="arz"?`<div class="satir"><div class="bilgi"><div class="bas serif">Sefer teklif et</div><div class="alt">Savaşa hükümdar karar verir. Haritada sınır komşusunu seç, teklifini ona arz et.</div></div><button class="kbtn gr" data-a="sSekme:harita">Harita</button></div>`:""}`;
}
function olayKart(k){ return `<div class="satir one"><div class="bilgi"><div class="ust-y">KARAR ANI</div><div class="bas serif">${k.olay.baslik}</div><div class="alt">${k.olay.metin}</div>
     <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${k.olay.secenek.map((s,i)=>`<button class="kbtn ${i?"gr":""}" data-a="olay:${i}">${s.ad}</button>`).join("")}</div></div></div>`; }
function kariyer(d,k,D){
  const R = M.rutbeler(D), r = k.rutbe|0, esik = r<8?M.terfiEsik(k):0, it = Math.floor(k.itibar||0), Y = M.yetki(d,k), b = k.birlik;
  const terfiOk = r < 8 && it >= esik && (r>=6 || !b || b.kom.mem>=40), darbeOk = r>=4 || ["vezir","sadrazam","serasker","kaptan"].includes(k.gorev);
  const bagOk = k.il && d.iller[k.il] && d.iller[k.il].sahip===D.id && k.il!==D.baskent, hed = 100+r*80;
  const h = (a,ad,alt,ok,cls)=>`<button class="hamle ${cls||""}" data-a="${a}" ${ok===false?kapali(k.emir<1||/2 emir/.test(alt)&&k.emir<2?EMIR_YOK:ad+": "+alt+"."):""}><b>${ad}</b><small>${alt}</small></button>`;
  return `<div class="satir">${yuz(k,70)}<div class="bilgi"><div class="ust-y">RÜTBE ${r+1}/9</div><div class="bas serif" style="font-size:21px">${unvanOf(k)}</div>
     ${r<8?`<div class="alt">Sıradaki: ${R[r+1]}</div>${olcek(Math.min(100,it/esik*100),`İtibar ${it} / ${esik}`,"altin")}`:`<div class="alt">Devletin en yüksek makamındasın.</div>`}
     <div><span class="etiket">Kese ${fmt(k.kese||0)} akçe</span><span class="etiket">Savaş ${k.savas}</span><span class="etiket">Siyaset ${k.siyaset}</span><span class="etiket">Nüfuz ${Math.round(k.nufuz)}</span>${k.asker?`<span class="etiket">Askerin ${fmt(k.asker)}</span>`:""}${k.kolay>1?`<span class="etiket kr">Hızlı yükseliş ×${k.kolay}</span>`:""}${k.il?`<span class="etiket">${M.ILLER[k.il].ad} sancağı</span>`:""}</div></div></div>
   ${k.olay?olayKart(k):""}
   <button class="btn" data-a="terfi" ${terfiOk?k.emir?"":kapali(EMIR_YOK):kapali(r>=8?"Devletin en yüksek makamındasın.":it<esik?`İtibarın ${esik} olmalı, şu an ${it}.`:"Komutanın seni önermeli. Birliğim ekranında gözüne gir.")}>${r<8?`${R[r+1]} olmak için terfi iste`:"Son rütbedesin"}</button>
   <div class="bolum">Kendi başına yapabileceklerin</div>
   <div class="hamleler ikiserli">
     ${h("hizmet:calis", r<=1?"Tarlada çalış":"Görevini yap","akçe ve itibar • 1 emir",k.emir>=1)}${h("hizmet:talim","Talim yap","savaş becerisi • 1 emir",k.emir>=1)}
     ${Y.akin==="karar"||(r>=2&&birliksiz(d,k))?h("hizmet:akin","Akına çık","kendi birliğinle • 2 emir",k.emir>=2,"kz"):h("sSekme:"+(birliksiz(d,k)?"kariyer":"birlik"),"Akın",r<2?`${R[2]} olunca`:"komutanın emredince",r>=2)}${h("sSekme:hanedan","Siyasi evlilik","nüfuz ve ittifak")}
     ${k.il?h("hizmet:harac","Haraç topla","kendi toprağından • 1 emir",k.emir>=1)+h("hizmet:besle","Asker besle","500 akçe • 1 emir",(k.kese||0)>=500&&k.emir>=1):""}
   </div>
   <div class="bolum">Yetkilerin</div><div class="satir dik">${[[Y.akin==="karar","Akın kararı",R[4]],[Y.vergi,"Vergi toplamak",k.il?"sancağın":"sancak ya da "+R[7]],[Y.sefer==="arz","Hükümdara sefer teklif etmek","sancak ya da "+R[7]],[Y.asker,"Orduya asker yazmak","Serasker ya da "+R[8]],[false,"Sefere karar vermek","yalnız "+D.unvan]].map(([ok,a,n])=>`<div class="sart ${ok?"ok":""}">${Sim(ok?"onay":"kilit")}<div><b>${a}</b><small>${ok?"yetkin var":n}</small></div></div>`).join("")}</div>
   <div class="bolum">Tahta giden kestirme</div><div class="hamleler ikiserli">${h("darbe","Darbe yap",darbeOk?"nüfuz 40, 2 emir":`${R[4]} olunca`, darbeOk, "kz")}${h("bagimsizlik","Bağımsızlık ilan et",bagOk?"nüfuz 35, 2 emir":"bir sancağın olunca", !!bagOk, "kz")}</div>
   <div class="bolum">Yükseliş merdiveni</div>
   <div class="merdiven">${R.map((a,i)=>`<div class="basamak ${i===r?"on":i<r?"gecti":""}">${i+1}. ${a}${i<8?` <small>• ${M.ESIK[i]} itibar</small>`:""}</div>`).join("")}<div class="basamak">${Sim('tac')} ${D.unvan} (veraset, darbe ya da kendi devletin)</div></div>`;
}
function kariyerAc(){
  const d = durum.d, devs = Object.values(d.devletler).filter(D=>Object.values(d.iller).some(s=>s.sahip===D.id)).sort((a,b)=>(a.id==="osmanli"?-1:b.id==="osmanli"?1:a.ad.localeCompare(b.ad,"tr")));
  durum.kDev = durum.kDev && devs.some(x=>x.id===durum.kDev) ? durum.kDev : devs[0].id; durum.kRut = durum.kRut|0;
  const din = dev(durum.kDev).din==="h"?"h":"m";
  UI.modal(`<h3>Kendi yolunu çiz</h3><p>Hangi devlette doğacaksın?</p>
   <select class="girdi" id="kDev">${devs.map(D=>`<option value="${D.id}" ${D.id===durum.kDev?"selected":""}>${D.ad}</option>`).join("")}</select>
   <input class="girdi" id="kAd" maxlength="18" placeholder="Adın (boş bırakırsan rastgele)" value="${durum.kAd||""}">
   <p style="margin:6px 0 2px">Nereden başlayacaksın? Üst rütbeler oyun içi krediyle (elmas) açılır ve daha hızlı yükselir. Elmasın: <b>${fmt(P.elmas)}</b></p>
   <div class="secim">${M.RUTBE[din].slice(0,5).concat(["Derebeyi (kendi toprağı, kalesi, askeri)"]).map((a,i)=>`<button data-a="kRut:${i}" class="${i===durum.kRut?"on":""}"><b>${a}</b><span style="font-size:12px;color:var(--soluk);margin-left:auto">${M.BASLA_KREDI[i]?M.BASLA_KREDI[i]+" elmas • ×"+M.BASLA_KOLAY[i]:"Ücretsiz"}</span></button>`).join("")}</div>
   <button class="btn" data-a="kariyerOnay">Yola çık</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
  $("kDev").onchange = e=>{ durum.kDev = e.target.value; durum.kAd = $("kAd").value; kariyerAc(); };
}
async function kariyerOnay(onay, adi){
  const r = durum.kRut|0, bedel = M.BASLA_KREDI[r], ad = (onay===1 ? adi : $("kAd")?$("kAd").value:"").trim().replace(/[<>&"]/g,"");
  if (P.elmas < bedel) { UI.toast(`Bu başlangıç için ${bedel} elmas gerekir.`, 2000); return; }
  if (ben() && !onay) { UI.modal(`<h3>Yeni bir yola çık</h3><p>Bu dünyadaki karakterin ${ben().ad} bırakılır; rütbesi ve kesesi geri gelmez.</p><button class="btn" id="kyOnay">Bırak ve yola çık</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`); $("kyOnay").onclick = ()=>kariyerOnay(1, ad); return; }
  UI.modalKapat();
  try { const s = await emirVer({tur:"kariyer", devlet:durum.kDev, rutbe:r, ad, koken:M.SUNUCULAR[durum.sid].cihan?durum.kKok:undefined});
    if (s.ok && bedel) { P.elmas -= bedel; kaydet(); }
    UI.toast(s.mesaj, 2200); if (s.ok) { durum.sekme = null; durum.kAd = ""; UI.git("saltanatOyun"); } }
  catch(e){ UI.toast("Hata: "+e.message, 2000); }
}
const kisa = n => n>=1e6 ? (n/1e6).toFixed(1).replace(".",",")+" mn" : n>=1e4 ? Math.round(n/1e3)+" bin" : fmt(n);
function ozetSerit(D){ return `<div class="satir"><div class="madalya" style="background:radial-gradient(circle,${D.renk},#1a1010)">${Sim("sancak","width:34px;height:34px")}</div><div class="bilgi"><div class="bas">${D.ad}</div><div class="alt">${M.devletIlleri({iller:durum.d.iller},D.id).length} vilayet</div>
  <div><span class="etiket">Hazine ${fmt(D.hazine)} akçe</span><span class="etiket">Ordu ${fmt(D.ordu)}</span></div></div></div>`; }
function haritaHedef(d,k){ return M.yetki(d,k).sefer ? new Set(seferHedefleri(d,k)) : new Set(k.birlik && k.birlik.emir && k.birlik.emir.il ? [k.birlik.emir.il] : []); }
function harita(d,k,D){
  const hedef = haritaHedef(d,k), Y = M.yetki(d,k);
  if (M.SUNUCULAR[durum.sid].cihan) { setTimeout(()=>{ const kap = $("cKap"); if (!kap) return; const ilk = durum.harSid!==durum.sid+k.id; durum.harSid = durum.sid+k.id; if (ilk) DunyaHarita.unut(); durum.har = DunyaHarita.kur(kap, {iller:d.iller, devletler:d.devletler, secili:D.id, benim:D.id, ilim:k.il||D.baskent, hedef, gorus:true, bosluk:[54,64], sec:il=>ilSec(il)}); if (ilk) durum.har.ilGit(k.il||D.baskent, 1.05, 0); }, 0);
    return `<div id="cKap" class="cKap"></div><div class="devSerit"><span class="flama" style="--r:${D.renk}">${Sim("sancak")}</span><b>${D.ad}</b><span>${Sim("kale")}${M.devletIlleri({iller:d.iller},D.id).length}</span><span><i class="i-altin"></i>${kisa(D.hazine)}</span><span>${Sim("asker")}${kisa(D.ordu)}</span></div>
     <div class="cihanYan"><button data-a="cZoom:1.7">${Sim('arti')}</button><button data-a="cZoom:0.6">${Sim('eksi')}</button><button data-a="cEv">${Sim('ev')}</button></div>
     <div class="haritaAlt"><span>${Y.sefer==="karar"?`<i class="hed"></i>Kızıl halkalı şehirlere sefer açabilirsin`:Y.sefer==="arz"&&!birliksiz(d,k)?`<i class="hed"></i>Kızıl halkalı şehirler için sefer teklif edebilirsin`:"Savaşa hükümdar karar verir. Sen görevinde yüksel."}</span>${durum.mod==="yerel"?`<button class="kbtn gr" data-a="bekle">${Sim('kumsaati')} Bir ay bekle</button>`:`<em>Yeni ay ${Math.ceil(d.ayKalan/60000)} dk sonra</em>`}</div>`; }
  setTimeout(()=>{ const kap = $("dKap"), il = HARITA[(k.il)||D.baskent]; if (kap && il && !kap.dataset.k) { kap.dataset.k = 1; kap.scrollLeft = Math.max(0, kap.scrollWidth*il[0]/100 - kap.clientWidth/2); } }, 0);
  return `${ozetSerit(D)}<div class="dunyaDis"><div class="dunyaKap" id="dKap"><div class="dunya">${Object.entries(d.iller).map(([id,s])=>{ const I = HARITA[id]||[M.ILLER[id].x,M.ILLER[id].y], S = d.devletler[s.sahip];
    return `<button class="il ${S.baskent===id?"bas":""} ${hedef.has(id)?"hedef":""} ${durum.il===id?"secili":""} ${k.il===id?"benim":""}" style="left:${I[0]}%;top:${I[1]}%;background:${S.renk}" data-a="ilSec:${id}"><span>${M.ILLER[id].ad}</span></button>`; }).join("")}</div></div></div>
   <p class="bos" style="padding:10px 0">Yanıp sönen vilayetler sefer açabileceğin hedefler. Bir vilayete dokun.</p>
   ${durum.mod==="yerel"?`<button class="btn koyu" data-a="bekle">${Sim('kumsaati')} Bir ay bekle</button>`:`<p class="bos" style="padding:0">Sonraki ay: ${Math.ceil(d.ayKalan/60000)} dk sonra</p>`}`;
}
const HARITA = {"budin":[10.57,6.44],"belgrad":[14.81,19.7],"eflak":[30.15,20.79],"kirim":[54.81,20.05],"kefe":[59.34,18.66],"sofya":[23.34,30.2],"edirne":[33.01,35.24],"selanik":[22.21,40.39],"mora":[20.51,55.89],"gelibolu":[33.34,41.53],"istanbul":[40.24,38.56],"bursa":[40.48,42.62],"karesi":[36.96,45.29],"sogut":[43.82,43.46],"germiyan":[43.22,46.43],"aydin":[36.84,54.2],"teke":[45.4,58.96],"karaman":[51.94,55.94],"ankara":[51.82,43.91],"kastamonu":[54.57,36.73],"amasya":[60.69,40.34],"trabzon":[72.3,38.61],"erzurum":[76.93,44.06],"diyarbakir":[73.85,53.91],"tebriz":[91.91,53.07],"bagdat":[86.15,76.68],"halep":[64.57,62.37],"sam":[62.06,75.69],"kudus":[58.84,84.3],"kahire":[46.99,92.86],"rodos":[37.97,61.23],"kibris":[53.31,67.47]};
function seferHedefleri(d,k){ const D = d.devletler[k.devlet], r = new Set(); for (const il in d.iller) if (d.iller[il].sahip===D.id) for (const n of M.sinir({yil:d.yilNow|0,ayBas:0,ay:0},il)) { const s = d.iller[n]; if (s && s.sahip!==D.id && !D.ittifak[s.sahip]) r.add(n); } return [...r]; }
function hk0(d,k){ const h = d.karakterler[dev(k.devlet).hukumdar]; return h && h.oyuncu; }
function ilSec(id){
  durum.il = id; const d = durum.d, k = ben(), s = d.iller[id], I = M.ILLER[id], S = dev(s.sahip), vali = s.vali && d.karakterler[s.vali], hk = d.karakterler[S.hukumdar];
  const hedef = seferHedefleri(d,k).includes(id), bizim = s.sahip===k.devlet, huk = dev(k.devlet).hukumdar===k.id;
  UI.modal(`<div class="ust-y">${S.ad.toLocaleUpperCase("tr")}</div><h3>${I.ad}</h3>
   <div class="stat">Sahibi <span style="color:${S.renk};font-weight:800">${S.ad}</span></div><div class="stat">Hükümdarı <span>${hk?hk.ad:"—"}</span></div>
   <div class="stat">Yıllık gelir <span>${fmt(M.gelir(d,id)*300)} akçe</span></div><div class="stat">Kale <span>${s.kale}/12</span></div><div class="stat">${S.id===k.devlet?"Sancakbeyi":"Ordusu"} <span>${S.id===k.devlet?(vali?vali.ad:"boş"):fmt(S.ordu)}</span></div>
   ${S.ittifak&&S.ittifak[k.devlet]?`<p>Bu devletle akrabalık ittifakın var.</p>`:""}
   ${hedef?(()=>{ const Y = M.yetki(d,k), izin = k.izin && k.izin.il===id && k.izin.ay>=d.ay, bek = (d.arz||[]).some(a=>a.kim===k.id); return Y.huk||izin ? `${izin?`<p>Hükümdar bu sefere izin verdi. Ordu seni bekliyor.</p>`:""}<button class="btn mavi" data-a="sefer:${id}">${Sim('kilic')} Sefere çık (2 emir)</button>` : Y.sefer==="arz" && !birliksiz(d,k) ? bek ? `<p>Bekleyen bir sefer teklifin var.</p>` : (k.arzAy||0)>d.ay ? `<p>Hükümdar son teklifini reddetti. Bir süre sonra yeniden sunabilirsin.</p>` : `<button class="btn mavi" data-a="seferArz:${id}">Hükümdara sefer teklif et (1 emir${hk0(d,k)?"":", ihtimal "+yz(M.arzSans(d,k,id))})</button>` : `<p>Buraya savaş açmaya yalnız hükümdarın karar verir.</p>`; })():""}
   ${bizim?imarHtml(d,k,id):""}
   ${!bizim?`<button class="btn koyu" data-a="elciAc:${S.id}">${Sim('tomar')} Elçi gönder</button>`:""}
   ${bizim&&huk&&S.baskent!==id?`<button class="btn koyu" data-a="sancakVer:${id}">Sancağı birine ver</button>`:""}
   <button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>`);
  const el = document.querySelector(".il.secili"); if (el) el.classList.remove("secili");
}
const YAPI_SIM = {carsi:"kese", kisla:"kilic", sur:"kale"};
function imarHtml(d,k,il){ const l = Object.keys(M.YAPI).map(t=>[t,M.imarDurum(d,k,il,t)]).filter(x=>x[1]); if (!l.length) return "";
  return `<div class="bolum" style="margin-top:10px">İmar (1 emir)</div><div class="imar">${l.map(([t,y])=>`<button data-a="imar:${il}:${t}" ${y.dolu?kapali("Bu yapı burada tamam."):!y.yeter?kapali(`Bunun için ${fmt(y.bedel)} akçe gerek.`):""}><span>${Sim(YAPI_SIM[t])}</span><b>${y.ad} ${y.n}/${y.en}</b><small>${y.etki}</small><em>${y.dolu?"Tamam":fmt(y.bedel)+" akçe"}</em></button>`).join("")}</div>`; }
function elciAc(id){ const d = durum.d, k = ben(), S = dev(id), y = M.elciDurum(d,k,id), yetki = ["hukumdar","sadrazam","vezir"].includes(k.gorev); if (!y) return; const yz = x=>"%"+Math.round(x*100), h = d.karakterler[S.hukumdar];
  UI.modal(`${h?`<div style="display:flex;justify-content:center;margin-bottom:6px">${yuz(h,84)}</div>`:""}<div class="ust-y">ELÇİLİK</div><h3>${S.ad}</h3>
   <div class="stat">Dostluk <span>${y.dost>0?"+":""}${y.dost}</span></div><div class="stat">Ordusu <span>${fmt(S.ordu)}</span></div>${y.muttefik?`<p>Bu devletle ittifakın var.</p>`:""}
   ${!yetki?`<p>Elçiyi hükümdar, sadrazam ya da vezir gönderir. Yükseldikçe bu kapı sana da açılır.</p>`:y.oyuncu?`<p>Bu devletin başında bir oyuncu var. Siyasi evlilikle yakınlaşabilirsin.</p>`:`
   <button class="btn koyu" data-a="elci:${id}:hediye">Hediye gönder (${fmt(M.ELCI_BEDEL)} akçe)</button>
   ${y.muttefik?"":`<button class="btn mavi" data-a="elci:${id}:ittifak">İttifak öner (şans ${yz(y.ittifakSans)})</button><button class="btn" data-a="elci:${id}:harac" ${y.haracSans?"":kapali("Haraç istemek için ordun daha güçlü olmalı.")}>Haraç iste (${y.haracSans?"şans "+yz(y.haracSans):"ordun yetmiyor"})</button>`}`}
   <button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>`); }
function divan(d,k,D){
  const ks = Object.values(d.karakterler).filter(c=>canli(c)&&c.devlet===D.id);
  const sira = {hukumdar:0,valide:1,sadrazam:2,vezir:3,kaptan:4,serasker:5,seyh:6,sehzade:7,hatun:8,sultan:9,prenses:10,bey:11};
  ks.sort((a,b)=>(sira[a.gorev]??20)-(sira[b.gorev]??20)||b.nufuz-a.nufuz);
  const huk = D.hukumdar===k.id;
  const Y = M.yetki(d,k), e = (a,ad,alt,cls)=>`<button class="hamle ${cls||""}" data-a="${a}"><b>${ad}</b><small>${alt}</small></button>`;
  return `${k.olay?olayKart(k):""}${arzKartlari(d,k)}
   <div class="bolum">Emirlerin</div>
   <div class="hamleler ikiserli">${e("emir:arz","Divana arz sun","nüfuz artar • 1 emir")}${Y.vergi?e("emir:vergi","Vergi topla",huk||!Y.sancak||k.gorev!=="bey"?"bütün ülkeden • 1 emir":"sancağından • 1 emir"):""}${Y.asker?e("emir:asker","Asker yaz","2.000 akçe • 1 emir"):""}${huk?e("sSekme:harita","Sefer planla","haritada hedef seç"):e("isyan","İsyan et","nüfuz 60 • 2 emir","kz")}</div>
   <div class="bolum">${D.ad} divanı</div>
   ${ks.map(c=>kisiSatir(c, c.id===k.id?`<span class="etiket oy">Sen</span>`:`<button class="kbtn gr" data-a="kisi:${c.id}">Aç</button>`)).join("")}`;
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
   ${huk&&ayni?`<button class="btn mavi" data-a="idam:${id}">${Sim('tekkilic')} Kellesini al (2)</button>`:""}
   <button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>`);
}
function hanedan(d,k,D){
  const ks = d.karakterler, baba = ks[k.baba], anne = ks[k.anne];
  const kardes = Object.values(ks).filter(c=>c.id!==k.id&&k.baba&&c.baba===k.baba);
  const cocuk = Object.values(ks).filter(c=>c.baba===k.id||c.anne===k.id).sort((a,b)=>a.dogum-b.dogum);
  const esler = k.es.map(e=>ks[e]).filter(Boolean);
  const kisa = c => `<div class="satir" style="padding:7px">${yuz(c,40)}<div class="bilgi"><div class="bas" style="font-size:14px">${c.ad}${canli(c)?"":""}</div><div class="alt">${unvanOf(c)} • ${canli(c)?yas(c)+" yaş":"vefat"}${c.es&&c.es.length?" • evli":""}</div></div>
    ${canli(c)&&(c.baba===k.id||c.anne===k.id)&&yas(c)>=18&&!(c.cins==="k"&&c.es.some(e=>canli(ks[e])))?`<button class="kbtn gr" data-a="evlilik:${c.id}">Evlendir</button>`:""}</div>`;
  return `<div class="bolum">Ebeveynler</div>${[baba,anne].filter(Boolean).map(kisa).join("")||`<p class="bos" style="padding:6px">Kayıt yok.</p>`}
   <div class="bolum">Sen ve eşlerin</div>${kisa(k).replace(/<button[^>]*>Evlendir<\/button>/,"")}<div class="agac">${esler.map(kisa).join("")||`<p class="bos" style="padding:6px">Henüz evli değilsin.</p>`}</div>
   ${!(k.cins==="k"&&esler.some(canli))?`<button class="btn mavi" data-a="evlilik:${k.id}">${Sim('yuzuk')} Siyasi evlilik teklif et (1)</button>`:""}
   <div class="bolum">Çocukların (${cocuk.length})</div><div class="agac">${cocuk.map(c=>{ const tor = Object.values(ks).filter(t=>t.baba===c.id||t.anne===c.id); return kisa(c)+(tor.length?`<div class="agac">${tor.map(kisa).join("")}</div>`:""); }).join("")||`<p class="bos" style="padding:6px">Henüz çocuğun yok. Evli çiftlerin zamanla çocukları olur.</p>`}</div>
   ${kardes.length?`<div class="bolum">Kardeşlerin</div>${kardes.map(kisa).join("")}`:""}`;
}
function evlilikSec(kimin){
  const d = durum.d, kc = d.karakterler[kimin];
  const aday = Object.values(d.karakterler).filter(c=>canli(c)&&c.cins!==kc.cins&&yas(c)>=18&&yas(c)<=50&&!(c.cins==="k"&&c.es.some(e=>canli(d.karakterler[e])))&&c.id!==kimin&&c.baba!==kc.baba)
    .sort((a,b)=>(dev(b.devlet).hukumdar===b.baba||b.gorev==="sehzade"?20:0)+b.nufuz-((dev(a.devlet).hukumdar===a.baba||a.gorev==="sehzade"?20:0)+a.nufuz)).slice(0,40);
  UI.modal(`<h3>Eş adayı seç</h3><p>${kc.ad} için. Başka devletten bir eş, on yıllık ittifak getirir.</p>
   <div class="secim">${aday.map(c=>`<button data-a="evlen:${kimin}:${c.id}">${yuz(c,38)}<div><b>${c.ad}</b><div style="font-size:12px;color:var(--soluk)">${unvanOf(c)} • ${dev(c.devlet).ad} • ${yas(c)} yaş${c.oyuncu?" • oyuncu":""}</div></div></button>`).join("")||`<p class="bos">Uygun aday yok.</p>`}</div>
   <button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
}
function arzKartlari(d,k){ return (d.arz||[]).filter(a=>a.kim!==k.id).map(a=>{ const G = d.karakterler[a.kim]; if (!G) return ""; const S = dev(d.iller[a.il].sahip); return `<div class="satir one"><div class="bilgi"><div class="ust-y">SEFER TEKLİFİ</div><div class="bas">${unvanOf(G)} ${G.ad}</div><div class="alt">${M.ILLER[a.il].ad} (${S.ad}, ordusu ${fmt(S.ordu)}) üzerine sefer istiyor. Senin ordun ${fmt(dev(k.devlet).ordu)}. Cevap vermezsen iki ay sonra divan karar verir.</div>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="kbtn" data-a="arzCevap:${a.id}:1">İzin ver</button><button class="kbtn kz" data-a="arzCevap:${a.id}:0">Reddet</button></div></div></div>`; }).join(""); }
function haber(d,k){ const h = durum.haber==="vaka"?"vaka":"mektup"; return `<div class="ikiSekme"><button class="${h==="mektup"?"on":""}" data-a="sSekme:mektup">Mektupların${bekleyenIs(d,k)?` (${bekleyenIs(d,k)})`:""}</button><button class="${h==="vaka"?"on":""}" data-a="sSekme:vaka">Vakayiname</button></div>${h==="vaka"?vaka(d):arzKartlari(d,k)+mektup(d,k)}`; }
function vaka(d){ return d.vaka.map(v=>`<div class="vaka ${v.tur}"><small>${v.t}</small>${v.m}</div>`).join("") || `<p class="bos">Henüz kayıt yok.</p>`; }
function mektup(d,k){
  const tk = d.teklifler.filter(t=>t.karar===k.id);
  return `${tk.map(t=>{ const A = d.karakterler[t.kimin], B = d.karakterler[t.kime], G = d.karakterler[t.kimden];
    if (t.tur==="terfi") return `<div class="satir one"><div class="bilgi"><div class="ust-y">TERFİ DİLEKÇESİ</div><div class="bas">${G.ad}</div><div class="alt">${M.rutbeler(dev(G.devlet))[t.rutbe]} olmak istiyor. Nüfuzu ${Math.round(G.nufuz)}.</div>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="kbtn" data-a="cevap:${t.id}:1">Kabul et</button><button class="kbtn kz" data-a="cevap:${t.id}:0">Reddet</button></div></div></div>`;
    return `<div class="satir one"><div class="bilgi"><div class="ust-y">EVLİLİK TEKLİFİ</div><div class="bas">${G.ad} (${dev(G.devlet).ad})</div><div class="alt">${A.ad} ile ${B.ad} arasında evlilik teklif ediyor.</div>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="kbtn" data-a="cevap:${t.id}:1">Kabul et</button><button class="kbtn kz" data-a="cevap:${t.id}:0">Reddet</button></div></div></div>`; }).join("")}
   ${(d.mektup||[]).map(m=>`<div class="vaka"><small>${m.t}</small>${m.m}</div>`).join("") || (tk.length?"":`<p class="bos">Mektubun yok.</p>`)}
   <button class="btn koyu" data-a="birak" style="margin-top:20px;font-size:14px">Karakteri sil</button>`;
}
function olayGoster(){ const k = ben(); if (!k || !k.olay) return; const o = k.olay;
  UI.modal(`<div class="ust-y">DİVAN KARARI</div><h3>${o.baslik}</h3><p>${o.metin}</p>${o.secenek.map((s,i)=>`<button class="btn ${i?"koyu":""}" data-a="olay:${i}">${s.ad}</button>`).join("")}`); }

/* ---------- savaş bağlantısı ---------- */
// kartlardaki birlik adları kültüre göre
const BIRLIK_AD = Object.fromEntries(Object.entries({bati:["Mızraklı Piyade","Kılıçlı Muhafız","Atlı Okçu","Şövalye","Bombard","Kraliyet Süvarisi"], mogol:["Mızraklı Nöker","Keşig Muhafızı","Bozkır Okçusu","Ağır Süvari","Kuşatma Topu","Tümen Süvarisi"], arap:["Mızraklı Piyade","Saray Muhafızı","Atlı Okçu","Memlük Süvarisi","Kuşatma Topu","Hassa Süvarisi"], dogu:["Mızraklı Piyade","Kılıç Kalkanlı","Atlı Okçu","Zırhlı Süvari","Ateş Topu","İmparator Muhafızı"], japon:["Yari Aşigaru","Samuray","Atlı Okçu","Atlı Samuray","Taş Top","Hatamoto"], hint:["Mızraklı Piyade","Raca Muhafızı","Atlı Okçu","Zırhlı Süvari","Kuşatma Topu","Savaş Fili"], yerli:["Mızraklı Savaşçı","Jaguar Savaşçısı","Okçular","Kartal Savaşçısı","Sapancılar","Reis ve Muhafızları"]}).map(([k,v])=>[k,Object.fromEntries(["solak","yeniceri","akinci","deli","top","boru"].map((b,i)=>[b,v[i]]))]));
// savaşta iki tarafın giysisi ve sancağı kendi kültürüne göre
function giysi(sv){ if (durum.d.yilNow>=1914) return {bizTip:8, dusTip:8, bizRenk:dev(ben().devlet).renk, adlar:YENI_AD}; const D = dev(ben().devlet), X = sv.dusDev ? dev(sv.dusDev) : D, TK = {japon:2, cin:3, kore:3, viet:3, nahua:4, kecua:4, kuzey:4, guney:4, okyanus:4, hint:5, tay:5, afrika:6}, t = E => TK[E.kul] || (E.din==="m" || E.kul==="mogol" ? (E.id==="osmanli" ? 1 : 7) : -1), T2 = t(X); return {bizTip:t(D), dusTip:X===D&&T2===1?7:T2, bizRenk:D.id==="osmanli"?null:D.renk, adlar:BIRLIK_AD[({turk:"-",mogol:"mogol",arap:"arap",fars:"arap",afrika:"arap",malay:"arap",cin:"dogu",kore:"dogu",viet:"dogu",japon:"japon",hint:"hint",tay:"hint",nahua:"yerli",kecua:"yerli",kuzey:"yerli",guney:"yerli",okyanus:"yerli"})[D.kul]||"bati"]}; }
function savasBaslat(sv){
  const b_ = ben(), bD = dev(b_.devlet), bY = yas(b_), kural = M.ILLER[sv.il]&&M.ILLER[sv.il].dunya||M.SUNUCULAR[durum.sid].cihan;
  Savas.baslat({yil:Math.floor(durum.d.yilNow)||undefined, ad:sv.darbe?"Saray Darbesi":sv.isyan?"Taht Kavgası":sv.akin?sv.ad+" Akını":sv.bagimsizlik?"Bağımsızlık Savaşı":sv.ad+" Seferi", dusman:sv.dusman, renk:sv.renk||"#777", ...sv.ayar, tohum:sv.tohum, ordu:sv.ordum, cevrim:durum.mod==="cevrim", komutan:kural?(b_.portre?{u:`img/${b_.portre}.jpg`}:{yz:Yuz.anahtar(b_,bD,bY), u:Yuz(b_,bD,bY)}):null, ...(M.ILLER[sv.il]&&M.ILLER[sv.il].dunya||M.SUNUCULAR[durum.sid].cihan ? giysi(sv) : {}),
    cekil:()=>sonucGonder(false, 1, true),
    bitti:(z,y,ist)=>sonucGonder(z, 1-ist.oran, false, ist)});
}
async function sonucGonder(zafer, kayip, cekildi, ist){
  let s; try { s = await emirVer({tur:"savasSonuc", zafer, kayip, log:ist&&ist.log, cekil:cekildi}); } catch(e){ s = {ok:false, mesaj:e.message+(P.bekleyenSavas?" Sonuç telefonunda duruyor, dünyaya girince yeniden gönderilir.":"")}; }
  const kazandi = (s.zafer ?? zafer) && s.ok && !/geçersiz/.test(s.mesaj);
  if (kazandi && !/^(Akın püskür|Durum)/.test(s.mesaj)) { P.zafer++; P.xp += 30; gorevArt("g_zafer"); gorevArt("h_zafer"); P.altin += 150; kaydet(); }
  durum.sekme = null; UI.git("saltanatOyun");
  UI.modal(`<div class="ust-y">${kazandi?"ZAFER":cekildi?"GERİ ÇEKİLDİN":"SAVAŞ SONUCU"}</div><h3>${kazandi?"Zafer!":"Ordu geri döndü"}</h3><p>${s.mesaj}</p>${kazandi?UI.oduller({altin:150}):""}<button class="btn" onclick="UI.modalKapat()">Tamam</button>`);
}

function tazele(f){ const e = document.querySelector("#scr-ana .icerik"), t = e?e.scrollTop:0; f(); const y = document.querySelector("#scr-ana .icerik"); if (y) y.scrollTop = t; }
/* ---------- eylemler ---------- */
let mesgul = false;
async function calistir(e, sonra){ if (mesgul) return; mesgul = true;
  try { const s = await emirVer(e).finally(()=>{ mesgul = false; }); UI.modalKapat(); if (s.savas) { savasBaslat(s.savas); return; } UI.toast(s.mesaj, 2200); if (sonra) sonra(s); else UI.yenile(); }
  catch(err){ UI.toast("Bağlantı hatası: "+err.message, 2200); }
}
const A = {
  cihanGir, kitaGit:k=>durum.har&&durum.har.ilGit(KITA[k][0], KITA[k][1], 700), cZoom:k=>durum.har&&durum.har.artir(+k), cKapat:()=>{ if (durum.har) durum.har.guncelle({secili:null}); devletGoster(null); }, cEv:()=>{ const k = ben(); durum.har&&durum.har.ilGit(k.il||dev(k.devlet).baskent, 1.05); },
  kKok:k=>{ durum.kAd = $("kAd").value.replace(/[<>&"]/g,""); durum.kKok = k; tazele(()=>UI.EKRAN.karakterYarat(durum.kDev)); }, kRutY:i=>{ durum.kAd = $("kAd").value.replace(/[<>&"]/g,""); durum.kRut = +i; tazele(()=>UI.EKRAN.karakterYarat(durum.kDev)); },
  sunGir, sunBak, dunyaYenile:()=>dunyaYenile(true), kSec, kDolu, kGec, karDegis, karSil, ilSec, kariyerAc, kariyerOnay:()=>kariyerOnay(), kRut:i=>{ durum.kRut = +i; durum.kAd = $("kAd")?$("kAd").value:""; kariyerAc(); },
  hizmet:is=>calistir({tur:"hizmet", is}, ()=>tazele(()=>UI.yenile())), terfi:()=>calistir({tur:"terfi"}),
  darbe:()=>UI.modal(`<h3>Darbe</h3><p>Ocak arkanda. Sarayı basıp tahtı ele geçireceksin. Kazanırsan hükümdar olursun; kaybedersen kellen gider.</p><button class="btn mavi" data-a="darbeOnay">Kazanları kaldır</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`),
  darbeOnay:()=>calistir({tur:"darbe"}),
  bagimsizlik:()=>{ const k = ben(); UI.modal(`<h3>Bağımsızlık</h3><p>${M.ILLER[k.il].ad} sancağında kendi devletini ilan edeceksin. ${dev(k.devlet).ad} ordusu üstüne gelecek.</p><input class="girdi" id="yDev" maxlength="24" placeholder="Devletinin adı (örn. ${k.ad.split(" ")[0]}oğulları)"><button class="btn mavi" data-a="bagOnay">Bağımsızlığı ilan et</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`); },
  bagOnay:()=>calistir({tur:"bagimsizlik", ad:($("yDev").value||"").trim().replace(/[<>&"]/g,"")}), olay:i=>calistir({tur:"olay", id:ben().olay.id, secim:+i}),
  sSekme:s=>{ durum.sekme = s; UI.EKRAN.saltanatOyun(); $("scr-ana").scrollTop = 0; },
  emir:t=>calistir({tur:t}), emirK:(t,kim)=>calistir({tur:t, kim}),
  isyan:()=>UI.modal(`<h3>İsyan</h3><p>Tahtı zorla almak istiyorsun. Kazanırsan hükümdar olursun; kaybedersen kellen gider.</p><button class="btn mavi" data-a="isyanOnay">İsyan bayrağını aç</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`),
  isyanOnay:()=>calistir({tur:"isyan"}),
  blk:(is,no)=>calistir({tur:"birlik", is, no:no==null?undefined:+no}, ()=>tazele(()=>UI.yenile())), seferArz:il=>calistir({tur:"seferArz", il}), arzCevap:(id,k)=>calistir({tur:"arzCevap", teklif:id, kabul:k==="1"}),
  sefer:il=>calistir({tur:"sefer", il}), elciAc, elci:(dv,is)=>calistir({tur:"elci", dev:dv, is}), imar:(il,yapi)=>calistir({tur:"imar", il, yapi}, ()=>{ UI.yenile(); ilSec(il); }),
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
  birak:()=>UI.modal(`<h3>Karakteri sil</h3><p>${ben()?ben().ad:"Bu karakter"} senin olmaktan çıkar. Rütben ve kesen geri gelmez, yerine yeni karakter alabilirsin.</p><button class="btn mavi" data-a="birakOnay">Sil</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`),
  birakOnay:()=>calistir({tur:"birak"}, ()=>UI.git("karakterlerim")),
  bekle:()=>calistir({tur:"bekle"})
};
return {A, get durum(){ return durum; }, get harita(){ return durum.har; }};
})();
