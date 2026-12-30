/* SALTANAT — ekranlar */
"use strict";
const UI = (function(){
const $ = id => document.getElementById(id);
const ana = () => $("scr-ana");
const fmt = n => Math.floor(n).toLocaleString("tr-TR");
const img = r => `url(img/${r}.jpg)`;
const SEFER_ODUL = {0:["orhan"],1:["mehter"],3:["murad"],4:["top"],5:["yildirim"],6:["fatih","buyruk"],7:["kanuni"],8:["yavuz"],9:["boru","halil"],10:["mustafa"],11:["barbaros","oruc"]};
let gecmis = [];

function ekranGoster(ad){ document.querySelectorAll(".scr").forEach(e=>e.classList.toggle("on", e.id==="scr-"+ad)); }
function modal(h){ $("mkutu").innerHTML = h; $("modal").classList.remove("gizli"); $("mkutu").scrollTop = 0; }
function modalKapat(){ $("modal").classList.add("gizli"); }
function toast(t, s){ const e = $("toast"); if (!t) { clearTimeout(e._z); e.style.opacity = 0; return; } s = Math.max(s||1600, 900+String(t).length*38); e.textContent = t; e.style.opacity = 1; clearTimeout(e._z); e._z = setTimeout(()=>e.style.opacity = 0, s||1600); }
function ust(baslik, para){ return `<div class="ust"><button class="geri" data-a="geri">${Sim('geri')}</button><div class="serit">${baslik}</div>${para!==false?`<span class="pr"><i class="i-altin"></i>${fmt(P.altin)}</span>`:""}</div>`; }
function git(fn, ...a){ const s = gecmis[gecmis.length-1]; if (!s || s[0]!==fn || JSON.stringify(s[1])!==JSON.stringify(a)) gecmis.push([fn,a]); if (gecmis.length>20) gecmis.shift(); EKRAN[fn](...a); ekranGoster("ana"); ana().scrollTop=0; }
const eksik = (altin, elmas) => P.altin<altin ? `${fmt(altin-P.altin)} altın daha gerek. Savaş ve görevler altın kazandırır.` : `${fmt(elmas-P.elmas)} elmas daha gerek. Görevler ve sefer yıldızları elmas kazandırır.`;
function geri(){ gecmis.pop(); const s = gecmis.pop(); if (s) git(s[0], ...s[1]); else git("baskent"); }
function yenile(){ const s = gecmis[gecmis.length-1]; if (s) EKRAN[s[0]](...s[1]); }

function sahip(id){ return !!P.kartlar[id]; }
function kartHtml(id, o){ o = o||{}; const t = kartTanim(id), p = P.kartlar[id], sv = p ? p.sv : 0, gerek = SEVIYE_KOPYA[sv]||0;
  return `<div class="kart n-${t.n} ${o.secili?"secili":""}" style="background-image:${img(t.resim)}" ${o.a?`data-a="${o.a}"`:""}>
    ${p?`<div class="ksv">${sv}</div>`:""}${t.enerji!=null?`<div class="ken">${BIRLIK[id]?BIRLIK[id].enerji:t.enerji}</div>`:""}
    <div class="kad">${t.ad}</div><div class="kyl">${Yildiz(NADIR[t.n].y)}</div>
    ${p&&sv<MAX_SEVIYE?`<div class="kopbar ${p.kopya>=gerek?"tam":""}"><i style="width:${Math.min(100,p.kopya/gerek*100)}%"></i></div>`:""}
    ${!p&&!o.acik?`<div class="kilit">${Sim('kilit','width:44%;height:44%')}</div>`:""}</div>`; }
function kartVer(id, n){ if (!P.kartlar[id]) { P.kartlar[id] = {sv:1, kopya:Math.max(0,n-1)}; return true; } P.kartlar[id].kopya += n; return false; }
function oduller(o){ return `<div class="odul">${o.altin?`<span class="pr"><i class="i-altin"></i>+${fmt(o.altin)}</span>`:""}${o.elmas?`<span class="pr"><i class="i-elmas"></i>+${fmt(o.elmas)}</span>`:""}</div>`; }
function rozet(){ gorevSifirla(); let n = 0; for (const t of ["gunluk","haftalik","basarim"]) for (const g of GOREV[t]) if ((P.gorev.ilerle[g.id]||0) >= g.hedef && !P.gorev.alindi[g.id]) n++; return n; }

/* ---------------- YÜKLEME ---------------- */
function yukle(){
  const resimler = ["bg_yukleme","bg_baskent","bg_divan","bg_pazar","cihan","harita_dunya","kapak_kusatma","kapak_kale","kapak_meydan","kapak_deniz","kapak_divan","kapak_cihan","kapak_ordugah","sahne_kusatma","sahne_meydan","sahne_deniz"].concat(
    Object.values(BIRLIK).map(b=>b.resim), Object.values(SILAH).flat().map(b=>b.resim), Object.values(KAHRAMAN).map(b=>b.resim));
  const set = [...new Set(resimler)]; let bitti = 0, hata = 0, basladi = false; const toplam = set.length;
  const ilerle = () => { const y = Math.round(bitti/toplam*100); $("yBar").style.width = y+"%"; $("yMetin").textContent = "Yükleniyor… %"+y;
    if (bitti >= toplam && !basladi) { basladi = true; $("yMetin").textContent = "Savaş meydanı kuruluyor…"; ucKur().then(basla, basla); } };
  set.forEach(r => { const i = new Image(); i.onload = ()=>{bitti++; ilerle();}; i.onerror = ()=>{bitti++; hata++; ilerle();}; i.src = "img/"+r+".jpg"; });
  if (!toplam) ucKur().then(basla, basla);
}
// modül yüklenene kadar kısa süre bekle, sonra 3D sahneyi kur; olmazsa oyun 2B savaşla açılır
async function ucKur(){ Savas.kur(); for (let i=0; i<40 && !window.Sahne3D; i++) await new Promise(r=>setTimeout(r,100)); return Promise.race([Savas.ucHazirla(), new Promise(r=>setTimeout(r,15000))]); }
function basla(){
  gorevSifirla(); if (P.ayar.uc === undefined) P.ayar.uc = true; kaydet();
  document.addEventListener("pointerdown", ()=>Ses.baslat(), {once:true});
  if (!P.ad) { isimSor(); return; }
  if(P.onlineTerms)Net.hesap().catch(()=>{});
  git("baskent"); girisOdulu();
}
function isimSor(){
  ekranGoster("ana"); ana().innerHTML = `<div class="arka baskentArka" style="background-image:url(img/bg_baskent.jpg)"></div>`;
  modal(`<h3>Hoş geldin</h3><p>Tarih seni hangi adla anacak?</p><input class="girdi" id="adGir" maxlength="18" placeholder="Örn. Sefer Bey"><button class="btn" id="adTamam">Başla</button>`);
  $("adTamam").onclick = () => { const a = $("adGir").value.trim().replace(/[<>&"]/g,""); if (a.length < 2) { toast("En az 2 harf yaz"); return; }
    P.ad = a; kaydet(); modalKapat(); Ses.baslat(); if(P.onlineTerms)Net.hesap().catch(()=>{}); git("baskent"); Saltanat.A.cihanGir(); };
}
function girisOdulu(){
  const g = P.giris, b = bugun(); if (g.gun === b) return;
  const dun = new Date(Date.now()-864e5); const dunS = dun.getFullYear()+"-"+(dun.getMonth()+1)+"-"+dun.getDate();
  g.seri = g.gun === dunS ? (g.seri % 7) + 1 : 1; g.gun = b; const o = GIRIS_ODUL[g.seri-1];
  let metin = "";
  if (o.altin) { P.altin += o.altin; metin = oduller({altin:o.altin}); }
  if (o.elmas) { P.elmas += o.elmas; metin = oduller({elmas:o.elmas}); }
  if (o.kart) { const s = SANDIK.find(x=>x.id===o.kart); metin = `<p>Hediye: <b>${s.ad}</b></p>`; }
  kaydet();
  setTimeout(()=>{ modal(`<div class="ust-y">GİRİŞ ÖDÜLÜ • ${g.seri}. GÜN</div><h3>Hoş geldin, ${P.ad}</h3><div style="display:flex;gap:4px;justify-content:center;margin:8px 0">${GIRIS_ODUL.map((x,i)=>`<span class="etiket ${i<g.seri?"oy":""}">${i+1}</span>`).join("")}</div>${metin}<button class="btn" id="gTamam">Al</button>`);
    $("gTamam").onclick = () => { modalKapat(); if (o.kart) sandikAc(SANDIK.find(x=>x.id===o.kart), true); else yenile(); }; }, 400);
}

/* ---------------- BAŞKENT ---------------- */
const EKRAN = {sancak:Sancak.ekran};
EKRAN.baskent = function(){
  const r = rozet(), m = Net.mektupVar();
  ana().innerHTML = `<div class="arka baskentArka" style="background-image:url(img/bg_baskent.jpg)"></div>
  <div class="ust">
    <button class="profil" data-a="git:karakterlerim"><div class="portre" style="background-image:${img(KAHRAMAN[P.deste.kahraman].resim)}"></div><div style="min-width:0"><b>${P.ad}</b><small>Seviye ${seviye()}</small><small class="kars">Karakterlerim ${Sim("oynat","width:.75em;height:.75em;vertical-align:-.05em")}</small></div></button>
    <span class="pr"><i class="i-altin"></i>${fmt(P.altin)}</span><span class="pr"><i class="i-elmas"></i>${fmt(P.elmas)}</span>
    <button class="ikbtn" aria-label="Ayarlar" data-a="git:ayarlar">${Sim('disli')}</button>
  </div>
  <div class="basLogo"><img class="logoR" src="img/logo.webp" alt="World of Empires"><div class="serif">BAŞKENT • ${P.bina.saray>=5?"DERSAADET":"PAYİTAHT"}</div></div>
  <div class="sehir"><div class="yapilar"><div class="yapiBas">Binanı yükselt, bütün savaşlarda güçlen</div>${Object.entries(BINA).map(([k,b])=>{ const sv = P.bina[k], f = binaFiyat(sv), ok = sv<10 && P.altin>=f.altin && P.elmas>=f.elmas;
    return `<button class="yapi" data-a="bina:${k}"><b>${Sim(b.sim)}${b.ad}</b><span>${b.kisa} <em>${b.etki(sv)}</em></span><i class="${ok?"yuk":""}">Seviye ${sv}${ok?Sim('oynat'):""}</i></button>`; }).join("")}</div></div>
  <div class="hub">
    <button class="hubbtn genis" style="background-image:${img("kapak_cihan")}" data-a="cihanGir"><small>10 SUNUCU • BÜTÜN DÜNYA</small><span>${Sim('dunya')} CİHAN</span>${m?`<i class="nokta" style="right:10px;top:10px"></i>`:""}</button>
    <button class="hubbtn" style="background-image:${img("kapak_meydan")}" data-a="hizli"><small>HIZLI SAVAŞ</small><span>${Sim('kilic')} SAVAŞ</span></button>
    <button class="hubbtn" style="background-image:${img("harita_dunya")}" data-a="git:sefer"><small>${P.yildiz.filter(Boolean).length}/${SEFER.length} ŞEHİR FETHEDİLDİ</small><span>${Sim('kale')} FETİH</span></button>
  </div>
  <div class="altnav">
    <button data-a="git:kartlar"><span>${Sim('kart')}</span>Kartlar</button>
    <button data-a="git:kahramanlar"><span>${Sim('sarik')}</span>Kahraman</button>
    <button data-a="git:pazar"><span>${Sim('sandik')}</span>Pazar</button>
    <button data-a="git:gorevler"><span>${Sim('ferman')}</span>Görevler${r?`<i class="nokta"></i>`:""}</button>
    <button data-a="git:etkinlik"><span>${Sim('kale')}</span>Etkinlik${P.sancak?.gun===bugun()&&P.sancak.yol.length===3?"":'<i class="nokta"></i>'}</button>
    <button data-a="git:siralama"><span>${Sim('kupa')}</span>Sıralama</button>
  </div>`;
};
function binaDetay(k){
  const b = BINA[k], sv = P.bina[k], f = binaFiyat(sv);
  modal(`<div class="ust-y">BAŞKENT</div><h3>${Sim(b.sim,"width:1.5em;height:1.5em")} ${b.ad}</h3><p>${b.ac}</p><div class="stat">Seviye <span>${sv} ${sv<10?`${Sim('oynat','width:.9em;height:.9em;vertical-align:-.1em')} <b>${sv+1}</b>`:""}</span></div><div class="stat">${b.ne} <span>${b.etki(sv)} ${sv<10?`${Sim('oynat','width:.9em;height:.9em;vertical-align:-.1em')} <b>${b.etki(sv+1)}</b>`:""}</span></div>
    ${sv<10?`<div class="odul"><span class="pr"><i class="i-altin"></i>${fmt(f.altin)}</span>${f.elmas?`<span class="pr"><i class="i-elmas"></i>${fmt(f.elmas)}</span>`:""}</div>
    <button class="btn" id="bYuk" ${P.altin<f.altin||P.elmas<f.elmas?kapali(eksik(f.altin,f.elmas)):""}>Yükselt</button>`:`<p>En üst seviyede.</p>`}<button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>`);
  const y = $("bYuk"); if (y && !y.dataset.n) y.onclick = () => { P.altin -= f.altin; P.elmas -= f.elmas; P.bina[k]++; gorevArt("h_bina"); kaydet(); Ses.sfx("altin"); modalKapat(); toast(`${b.ad} ${P.bina[k]}. seviye!`); yenile(); };
}

/* ---------------- SEFER ---------------- */
EKRAN.sefer = function(){
  const acik = i => i===0 || P.yildiz[i-1] > 0; const sira = SEFER.findIndex((s,i)=>acik(i)&&!P.yildiz[i]);
  const yol = SEFER.map(s=>`${s.x},${s.y}`).join(" ");
  ana().innerHTML = `${ust("Sefer Haritası")}<div class="icerik">
    ${Sancak.ozet()}
    ${sira>=0?`<button class="ucDavet" data-a="seferDetay:${sira}">${Sim("kilic")}<b>${SEFER[sira].ad}</b><span>Sıradaki sefer ›</span></button>`:""}
    <div class="dunyaDis"><div class="dunyaKap" id="sfKap"><div class="harita"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${yol}" fill="none" stroke="#7a1218" stroke-width="3" vector-effect="non-scaling-stroke" stroke-dasharray="8 6" opacity=".8"/></svg>
    ${SEFER.map((s,i)=>`<button class="asama ${acik(i)?"":"kilitli"} ${i===sira?"siradaki":""}" style="left:${s.x}%;top:${s.y}%" data-a="${acik(i)?"seferDetay:"+i:"kilit"}">
      ${P.yildiz[i]?`<svg width="22" height="20" viewBox="0 0 22 20" style="margin-bottom:-6px"><line x1="3" y1="1" x2="3" y2="20" stroke="#3a2810" stroke-width="2"/><path d="M4 2 H20 L17 6.5 L20 11 H4 Z" fill="#a81c24"/><circle cx="11" cy="6.5" r="3" fill="#f0c45a"/><circle cx="12.2" cy="6.2" r="2.5" fill="#a81c24"/></svg>`:""}<div class="d">${acik(i)?i+1:Sim('kilit','width:20px;height:20px;vertical-align:-4px')}</div><div class="e">${s.ad}</div><div class="y">${acik(i)?Yildiz(P.yildiz[i]||0,3):s.yil}</div></button>`).join("")}</div></div></div>
    <p class="bos" style="padding:12px 4px">Toplam ${P.yildiz.reduce((t,y)=>t+(y||0),0)} / ${SEFER.length*3} yıldız. Her yeni yıldız elmas kazandırır; bazı aşamalar yeni kahraman ve kart açar.</p></div>`;
  const kap = $("sfKap"), hd = SEFER[Math.max(0,sira)]; if (kap) kap.scrollLeft = kap.scrollWidth*hd.x/100 - kap.clientWidth/2;
};
EKRAN.seferDetay = function(i){
  const s = SEFER[i], y = P.yildiz[i]||0, od = SEFER_ODUL[i]||[];
  ana().innerHTML = `${ust(s.kale?"Kuşatma Savaşı":"Meydan Savaşı")}<div class="icerik">
   <div class="kusatma" style="background-image:${img(s.deniz?"kapak_deniz":s.etkinlik?"kapak_kusatma":s.kale?"kapak_kale":"kapak_meydan")}"><div class="kb"><div style="color:var(--soluk)">Hedef</div><b class="serif" style="font-size:16px;color:#fff3d0">${s.ad} • ${s.yil}</b>
      <div style="color:var(--soluk);margin-top:6px">${s.kale?"Kale dayanıklılığı":"Düşman otağı"}</div><div class="bar"><i style="width:100%;background:linear-gradient(90deg,#8a1c1c,#ef5a48)"></i><span>${fmt(s.can)}</span></div>
      <div style="margin-top:6px;color:${s.renk};font-weight:800">${s.dusman}</div></div></div>
    <div class="satir"><div class="bilgi"><div class="bas serif">${s.ad}</div><div class="alt">${s.anlat}</div></div></div>
    <div class="satir"><div class="bilgi"><div class="bas">Ödüller</div><div class="alt">Zafer: altın ve tecrübe. Her yeni yıldız: 15 elmas.${od.length?` İlk zafer: <b style="color:var(--altin)">${od.map(k=>kartTanim(k).ad).join(", ")}</b>`:""}</div>
      <div class="yildizlar" style="font-size:24px;text-align:left">${Yildiz(y,3)}</div></div></div>
    ${desteOzet()}
    <button class="btn mavi" data-a="seferBasla:${i}">${Sim('kilic')} Saldırı başlat</button></div>`;
};
function desteOzet(){ return `<div class="bolum">Destem <button class="kbtn gr" style="float:right;font-size:12px;padding:5px 10px" data-a="git:deste">Değiştir</button></div>
  <div class="izgara kucuk" style="grid-template-columns:repeat(7,1fr);gap:5px">${[P.deste.kahraman,...P.deste.birlik,...P.deste.guc].map(k=>kartHtml(k,{a:"kartDetay:"+k})).join("")}</div>`; }
const KARSI_TIP = ad=>/Safev|Meml|Karaman|Akkoyun|Timur|Karesi|Germiyan|Dulkadir/i.test(ad) ? {dusTip:7} : {};
function seferBasla(i){
  const s = SEFER[i];
  Savas.baslat({yil:parseInt(s.yil)||1300, ad:s.ad+" "+s.yil, dusman:s.dusman, renk:s.renk, can:s.can, guc:s.guc, kale:s.kale, deniz:s.deniz, arazi:s.arazi, vakit:{2:"gece",7:"gece",10:"yagmur"}[i], ...KARSI_TIP(s.dusman),
    bitti:(z,y,ist)=>sonuc({tur:"sefer", i, zafer:z, yildiz:y, ist, guc:s.guc})});
}
function hizliSec(){
  modal(`<div class="ust-y">HIZLI SAVAŞ</div><h3>Hangi çağda savaşacaksın?</h3><p>O çağın iki silahı bu savaşta elinde olur.</p><div class="caglar">${CAGLAR_H.map(c=>`<button data-a="hizliCag:${c.yil}" class="${(P.sonCag||1300)===c.yil?"on":""}">${["ok","buyruk"].map(k=>`<i style="background-image:${img(silahBul(k,c.yil).resim)}"></i>`).join("")}<span><b>${c.yil}</b>${c.ad}<small>${silahBul("ok",c.yil).ad}, ${silahBul("buyruk",c.yil).ad}</small></span></button>`).join("")}</div><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
}
function hizli(yil){
  yil = P.sonCag = yil||P.sonCag||1300; kaydet(); const yeni = yil>=1914;
  const lv = seviye(), dusmanlar = [["Haçlı Ordusu","#c8ccd6"],["Bizans Tekfurları","#7a3fa8"],["Safevî Süvarileri","#1f9a8a"],["Memlük Ordusu","#cf9a2a"],["Macar Şövalyeleri","#5b8a2a"],["Venedik Levendleri","#2f6fae"]];
  if (yeni) dusmanlar.splice(0, 9, ["Düşman Kolordusu","#7a3fa8"],["Zırhlı Tugay","#8a2c2c"],["Hücum Taburları","#2f6fae"],["Sınır Birlikleri","#cf9a2a"]);
  const d = dusmanlar[Math.random()*dusmanlar.length|0], guc = Math.min(2.6, .9 + lv*.09);
  Savas.baslat({yil, ordu:Motor.ordu({...P, deste:{...P.deste, guc:["ok","buyruk"]}}), ...(yeni?{bizTip:8, dusTip:8, bizRenk:"#a5161d", adlar:YENI_AD}:{}), ad:"Hızlı Savaş", dusman:d[0], renk:d[1], can:Math.round(650+lv*55), guc, deniz:!yeni&&Math.random()<.15, arazi:["","","col","kar"][Math.random()*4|0], vakit:["","","gece","yagmur"][Math.random()*4|0], kale:!yeni&&Math.random()<.4, ...(yeni?{}:KARSI_TIP(d[0])),
    bitti:(z,y,ist)=>sonuc({tur:"hizli", zafer:z, yildiz:y, ist, guc})});
}
function sonuc(r){
  const c = carpanlar();
  if (r.ist.cekildi) { git(r.tur==="sefer"?"seferDetay":"baskent", r.i); return; }
  if (!r.zafer) { const a = Math.round(30*r.guc); P.altin += a; P.xp += 8; kaydet();
    modal(`<div class="ust-y">YENİLGİ</div><h3>Ordugâh düştü</h3><p>Başkenti güçlendir, kartlarını geliştir ve yeniden dene.</p>${oduller({altin:a})}<button class="btn mavi" id="rT">Tekrar Dene</button><button class="btn koyu" id="rC">Geri Dön</button>`);
    $("rT").onclick = ()=>{ modalKapat(); r.tur==="sefer"?seferBasla(r.i):hizli(); }; $("rC").onclick = ()=>{ modalKapat(); r.tur==="sefer"?git("seferDetay",r.i):git("baskent"); }; return; }
  const odul = {altin:Math.round((90 + 55*r.guc + r.ist.olu*3) * c.altin * (r.tur==="hizli"?.8:1)), elmas:0};
  let yeni = []; P.xp += 30; P.zafer++; gorevArt("g_zafer"); gorevArt("h_zafer"); gorevAyarla("b_ilk",1);
  if (r.tur==="sefer") { const eski = P.yildiz[r.i]||0; if (r.yildiz > eski) { odul.elmas += (r.yildiz-eski)*15; P.yildiz[r.i] = r.yildiz; }
    if (!eski) { gorevArt("h_sefer"); (SEFER_ODUL[r.i]||[]).forEach(k=>{ if (kartVer(k,1)) yeni.push(k); }); if (r.i===6) gorevAyarla("b_istanbul",1); }
    gorevAyarla("b_yildiz", P.yildiz.reduce((t,y)=>t+(y||0),0)); }
  if (Math.random() < .4) { const havuz = Object.keys(P.kartlar); const k = havuz[Math.random()*havuz.length|0]; kartVer(k, 1+(Math.random()*2|0)); odul.kart = k; }
  P.altin += odul.altin; P.elmas += odul.elmas; kaydet();
  const sonraki = r.tur==="sefer" && r.i+1 < SEFER.length;
  modal(`<div class="ust-y">ZAFER</div><h3>${r.tur==="sefer"?SEFER[r.i].ad+" alındı!":"Düşman bozguna uğradı!"}</h3><div class="yildizlar">${Yildiz(r.yildiz,3)}</div>
    <p>Düşen düşman: <b>${r.ist.olu}</b> • Kaybın: <b>${r.ist.kayip}</b></p>${oduller(odul)}
    ${odul.kart?`<p>Ganimet: <b style="color:var(--altin)">${kartTanim(odul.kart).ad}</b> kart kopyası</p>`:""}
    ${yeni.length?`<div class="bolum">Yeni kartlar açıldı!</div><div class="izgara" style="grid-template-columns:repeat(${Math.min(3,yeni.length)},1fr);max-width:${yeni.length*110}px;margin:0 auto">${yeni.map(k=>kartHtml(k)).join("")}</div>`:""}
    ${sonraki?`<button class="btn" id="rS">Sonraki Sefer ›</button>`:""}<button class="btn ${sonraki?"koyu":""}" id="rC">${r.tur==="sefer"?"Sefer Haritası":"Başkente Dön"}</button>`);
  if (sonraki) $("rS").onclick = ()=>{ modalKapat(); gecmis.pop(); git("seferDetay", r.i+1); };
  $("rC").onclick = ()=>{ modalKapat(); r.tur==="sefer"?(gecmis.pop(),git("sefer")):git("baskent"); };
}

/* ---------------- KARTLAR ---------------- */
EKRAN.kartlar = function(t){ t = t||"birlik";
  const ids = t==="birlik" ? Object.keys(BIRLIK) : Object.keys(GUC);
  ana().innerHTML = `${ust("Kartlar")}<div class="sekmeler"><button class="sekme ${t==="birlik"?"on":""}" data-a="git:kartlar:birlik">Birlikler</button><button class="sekme ${t==="guc"?"on":""}" data-a="git:kartlar:guc">Güç Kartları</button><button class="sekme" data-a="git:deste">Deste</button></div>
  <div class="icerik">${t==="guc"?`<p class="bos" style="padding:2px 2px 10px;text-align:left">Silah, savaşın geçtiği yıla göre kendiliğinden değişir. Hızlı savaşta çağı sen seçersin, o çağın silahları elinde olur.</p>${ids.map(gucSatir).join("")}`:`<div class="izgara3">${ids.map(k=>kartHtml(k,{a:"kartDetay:"+k})).join("")}</div>`}
  <p class="bos">Kopyaları sandıklardan ve savaş ganimetinden toplarsın. Mavi çubuk dolunca kart geliştirilebilir.</p></div>`;
};
const silahSerit = k => SILAH[k].length<2 ? "" : `<div class="cagSerit">${SILAH[k].map((s,i)=>`<button data-a="silahDetay:${k}:${i}"><i style="background-image:${img(s.resim)}"></i><b>${s.ad}</b><small>${s.yil||1300} +</small></button>`).join(`<u>${Sim("oynat")}</u>`)}</div>`;
function gucSatir(k){ const g = GUC[k], p = P.kartlar[k];
  return `<div class="satir dik"><div class="ikili"><div style="width:104px;flex:none">${kartHtml(k,{a:"kartDetay:"+k})}</div><div class="bilgi"><div class="bas serif">${g.ad}</div><div class="alt">${g.yetenek}</div><div><span class="etiket">${Sim("simsek")} ${g.enerji} enerji</span><span class="etiket">${Sim("kumsaati")} ${g.bekle} sn</span>${p?"":`<span class="etiket kr">Kilitli</span>`}${P.deste.guc.includes(k)?`<span class="etiket oy">Destede</span>`:""}</div></div></div>${silahSerit(k)}</div>`; }
function silahDetay(k, i){ const s = SILAH[k][+i], n = SILAH[k][+i+1];
  modal(`<div class="ust-y">${GUC[k].ad.toLocaleUpperCase("tr")} • ${s.yil||1300}${n?`–${n.yil-1}`:" VE SONRASI"}</div><h3>${s.ad}</h3><div class="silahB" style="background-image:${img(s.resim)}"></div><p>${s.ac}</p><p style="font-size:13.5px">${s.yil?`Savaş ${s.yil} yılında ya da sonrasında geçiyorsa bu silah gelir.`:"Çağların başındaki silah."}</p><button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>`); }
EKRAN.kahramanlar = function(t){ t = t||"h";
  const ids = Object.keys(KAHRAMAN).filter(k=>t==="tum"||KAHRAMAN[k].sinif===t);
  ana().innerHTML = `${ust("Kahramanlar")}<div class="sekmeler"><button class="sekme ${t==="tum"?"on":""}" data-a="git:kahramanlar:tum">Tümü</button>${Object.entries(SINIF).map(([k,v])=>`<button class="sekme ${t===k?"on":""}" data-a="git:kahramanlar:${k}">${v}</button>`).join("")}</div>
  <div class="icerik"><div class="izgara3">${ids.map(k=>kartHtml(k,{a:"kartDetay:"+k, secili:P.deste.kahraman===k})).join("")}</div>
  <p class="bos">Kahraman destenin hükümdarıdır; özel yeteneği bütün savaşa etki eder. Seferlerde ve Kahraman Paketi'nde yeni kahramanlar açılır.</p></div>`;
};
function kartDetay(id){
  const t = kartTanim(id), p = P.kartlar[id], tur = kartTur(id), sv = p?p.sv:1, gerek = SEVIYE_KOPYA[sv], altin = Math.round(SEVIYE_ALTIN[sv]*carpanlar().gelistirIndirim);
  let st = "";
  if (tur==="birlik") { const b = BIRLIK[id], k = s => 1+(s-1)*.08;
    st = `<div class="stat"><b class="ds">${Sim('tekkilic')} Saldırı</b> <span>${Math.round(b.hasar*k(sv))}${p&&sv<MAX_SEVIYE?` ${Sim('oynat','width:.9em;height:.9em;vertical-align:-.1em')} <b>${Math.round(b.hasar*k(sv+1))}</b>`:""}</span></div>
      <div class="stat"><b class="ds">${Sim('kalp')} Can</b> <span>${Math.round(b.can*k(sv))}${p&&sv<MAX_SEVIYE?` ${Sim('oynat','width:.9em;height:.9em;vertical-align:-.1em')} <b>${Math.round(b.can*k(sv+1))}</b>`:""}</span></div>
      <div class="stat"><b class="ds">${Sim('simsek')} Enerji</b> <span>${b.enerji}</span></div><div class="stat"><b class="ds">${Sim('yay')} Menzil</b> <span>${b.menzil>40?"Uzak":"Yakın"}</span></div>`; }
  else if (tur==="guc") st = `<div class="stat"><b class="ds">${Sim('simsek')} Enerji</b> <span>${t.enerji}</span></div><div class="stat"><b class="ds">${Sim('kumsaati')} Bekleme</b> <span>${t.bekle} sn</span></div><div class="stat">Etki <span>%${(sv-1)*10} güçlü</span></div>`;
  else st = `<div class="stat">Sınıf <span>${SINIF[t.sinif]}</span></div><div class="stat"><b class="ds">${Sim('cadir')} Otağ canı</b> <span>+%${(sv-1)*3}${p&&sv<MAX_SEVIYE?` ${Sim('oynat','width:.9em;height:.9em;vertical-align:-.1em')} <b>+%${sv*3}</b>`:""}</span></div>`;
  const desteMi = tur==="kahraman" ? P.deste.kahraman===id : (tur==="birlik"?P.deste.birlik:P.deste.guc).includes(id);
  modal(`<div class="ust-y">${NADIR[t.n].ad.toLocaleUpperCase("tr")} ${tur==="kahraman"?"KAHRAMAN":tur==="guc"?"GÜÇ KARTI":"BİRLİK"}</div><h3>${t.ad}</h3>
   <div class="detay"><div class="kart n-${t.n}" style="background-image:${img(t.resim)}">${p?`<div class="ksv">${sv}</div>`:""}<div class="kyl">${Yildiz(NADIR[t.n].y)}</div></div>
   <div style="flex:1">${p?`<div class="stat">Seviye <span>${sv}${sv<MAX_SEVIYE?` ${Sim('oynat','width:.9em;height:.9em;vertical-align:-.1em')} <b>${sv+1}</b>`:" (en üst)"}</span></div>`:""}${st}</div></div>
   <p style="text-align:left">${Sim('rumi')} <b style="color:var(--altin)">Özel yetenek:</b> ${t.yetenek}</p>${tur==="guc"?silahSerit(id):""}
   ${!p?`<p>Bu kart henüz kilitli. Seferlerde ya da Pazar'daki sandıklarda çıkar.</p>`:sv<MAX_SEVIYE?`<div class="stat">Kopya <span>${p.kopya} / ${gerek}</span></div>
     <button class="btn" id="kGel" ${p.kopya<gerek?kapali(`${gerek-p.kopya} kopya daha gerek. Kopyalar Pazar'daki sandıklardan ve savaş ganimetinden çıkar.`):P.altin<altin?kapali(eksik(altin,0)):""}>Geliştir • ${fmt(altin)} altın</button>`:""}
   ${p&&!desteMi?`<button class="btn mavi" id="kDes">Desteye Al</button>`:""}<button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>`);
  const g = $("kGel"); if (g && !g.dataset.n) g.onclick = () => { p.kopya -= gerek; P.altin -= altin; p.sv++; gorevArt("g_gelistir"); if (p.sv>=6) gorevAyarla("b_seviye",1); kaydet(); Ses.sfx("sandik"); toast(`${t.ad} ${p.sv}. seviye!`); kartDetay(id); yenile(); };
  const d = $("kDes"); if (d) d.onclick = () => { if (tur==="kahraman") { P.deste.kahraman = id; kaydet(); modalKapat(); toast("Kahraman değişti"); yenile(); } else { modalKapat(); desteDegis(id); } };
}
function desteDegis(id){
  const tur = kartTur(id), liste = tur==="birlik" ? P.deste.birlik : P.deste.guc;
  modal(`<h3>Hangi kartın yerine?</h3><p>${kartTanim(id).ad} desteye girecek.</p><div class="izgara" style="grid-template-columns:repeat(${liste.length},1fr)">${liste.map((k,i)=>`<div data-yer="${i}">${kartHtml(k)}</div>`).join("")}</div><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
  document.querySelectorAll("[data-yer]").forEach(e=>e.onclick=()=>{ liste[+e.dataset.yer] = id; kaydet(); modalKapat(); toast("Deste güncellendi"); yenile(); });
}
EKRAN.deste = function(){
  ana().innerHTML = `${ust("Deste Yönetimi")}<div class="icerik">
   <div class="bolum">Kahraman (hükümdar)</div><div class="izgara">${kartHtml(P.deste.kahraman,{a:"git:kahramanlar:tum"})}<div style="grid-column:span 3;font-size:13px;color:var(--soluk);align-self:center">${KAHRAMAN[P.deste.kahraman].yetenek}</div></div>
   <div class="bolum">Birlikler (4)</div><div class="izgara">${P.deste.birlik.map(k=>kartHtml(k,{a:"kartDetay:"+k,secili:1})).join("")}</div>
   <div class="bolum">Güç kartları (2)</div><div class="izgara">${P.deste.guc.map(k=>kartHtml(k,{a:"kartDetay:"+k,secili:1})).join("")}</div>
   <div class="bolum">Koleksiyon</div><div class="izgara">${Object.keys(BIRLIK).concat(Object.keys(GUC)).filter(k=>!P.deste.birlik.includes(k)&&!P.deste.guc.includes(k)).map(k=>kartHtml(k,{a:"kartDetay:"+k})).join("")}</div>
   <p class="bos">Bir karta dokunup "Desteye Al" de.</p></div>`;
};

/* ---------------- PAZAR ---------------- */
EKRAN.pazar = function(){
  ana().innerHTML = `${ust("Pazar",false)}<div class="icerik">
   <div class="satir" style="background:linear-gradient(90deg,rgba(40,20,14,.95),rgba(40,20,14,.6)),url(img/bg_pazar.jpg) right center/auto 100% no-repeat"><div class="bilgi"><div class="bas serif">Kapalıçarşı</div><div class="alt">Sandıklarda birlik, güç ve kahraman kartları çıkar.</div>
     <div style="margin-top:6px"><span class="pr"><i class="i-altin"></i>${fmt(P.altin)}</span> <span class="pr"><i class="i-elmas"></i>${fmt(P.elmas)}</span></div></div></div>
   ${SANDIK.map(s=>{ const f = s.fiyat.altin ? `<i class="i-altin"></i>${fmt(s.fiyat.altin)}` : `<i class="i-elmas"></i>${fmt(s.fiyat.elmas)}`; const yeter = s.fiyat.altin ? P.altin>=s.fiyat.altin : P.elmas>=s.fiyat.elmas;
     return `<div class="satir"><div style="width:58px;height:58px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,${s.renk}aa,${s.renk}22 72%);box-shadow:0 0 0 1.5px #c89c58,0 0 0 3px #1a0e06">${Sim(s.kahraman?'tac':'sandik','width:46px;height:46px')}</div>
       <div class="bilgi"><div class="bas">${s.ad}</div><div class="alt">${s.kart} kart${s.kahraman?" • kesin kahraman":""} • efsanevi şansı %${Math.round(s.sans.f*100)}</div></div>
       <button class="kbtn" data-a="sandik:${s.id}" ${yeter?"":kapali(eksik(s.fiyat.altin||0,s.fiyat.elmas||0))}><span class="pr" style="background:none;box-shadow:none;padding:0">${f}</span></button></div>`; }).join("")}
   <div class="bolum">Kaynaklar</div>
   <div class="satir"><div class="bilgi"><div class="bas">Altın kesesi</div><div class="alt">50 elmas karşılığı 2.500 altın</div></div><button class="kbtn" data-a="takas" ${P.elmas>=50?"":kapali(eksik(0,50))}>Takas</button></div>
   <p class="bos">Elmas; görevlerden, seferde kazanılan yıldızlardan ve giriş ödüllerinden gelir. Oyunda gerçek parayla alışveriş yoktur.</p></div>`;
};
function sandikAc(s, hediye){
  if (!hediye) { if (s.fiyat.altin) { if (P.altin<s.fiyat.altin) return; P.altin -= s.fiyat.altin; } else { if (P.elmas<s.fiyat.elmas) return; P.elmas -= s.fiyat.elmas; } gorevArt("g_sandik"); }
  const tum = Object.keys(BIRLIK).concat(Object.keys(GUC), Object.keys(KAHRAMAN)), cikan = {};
  const nadirSec = () => { let r = Math.random(); for (const n of ["f","d","e","s"]) { r -= s.sans[n]; if (r<0) return n; } return "s"; };
  for (let i=0;i<s.kart;i++){ const n = nadirSec(); let h = tum.filter(k=>kartTanim(k).n===n && (KAHRAMAN[k]?Math.random()<.35:true)); if (!h.length) h = tum.filter(k=>kartTanim(k).n===n); const k = h[Math.random()*h.length|0]; cikan[k] = (cikan[k]||0)+1; }
  if (s.kahraman) { const ks = Object.keys(KAHRAMAN).filter(k=>!P.kartlar[k]); const k = ks.length ? ks[Math.random()*ks.length|0] : Object.keys(KAHRAMAN)[Math.random()*16|0]; cikan[k] = (cikan[k]||0)+3; }
  const yeni = []; for (const k in cikan) if (kartVer(k, cikan[k])) yeni.push(k);
  gorevAyarla("b_kahraman", Object.keys(P.kartlar).filter(k=>KAHRAMAN[k]).length); kaydet(); Ses.sfx("sandik");
  modal(`<div class="ust-y">${s.ad.toLocaleUpperCase("tr")}</div><h3>Sandık açıldı!</h3><div class="izgara" style="grid-template-columns:repeat(4,1fr);gap:8px">${Object.entries(cikan).map(([k,n])=>`<div>${kartHtml(k)}<div style="font-size:12px;margin-top:4px;color:${yeni.includes(k)?"#7be08a":"var(--altin)"};font-weight:800">${yeni.includes(k)?"YENİ!":"+"+n}</div></div>`).join("")}</div><button class="btn" onclick="UI.modalKapat();UI.yenile()">Harika</button>`);
}

/* ---------------- GÖREVLER ---------------- */
EKRAN.gorevler = function(t){ t = t||"gunluk"; gorevSifirla();
  const ad = {gunluk:"Günlük",haftalik:"Haftalık",basarim:"Başarımlar"};
  const say = x => GOREV[x].filter(g=>(P.gorev.ilerle[g.id]||0)>=g.hedef&&!P.gorev.alindi[g.id]).length;
  ana().innerHTML = `${ust("Görevler")}<div class="sekmeler">${Object.keys(ad).map(k=>`<button class="sekme ${t===k?"on":""}" data-a="git:gorevler:${k}">${ad[k]}${say(k)?`<i class="nok"></i>`:""}</button>`).join("")}</div>
  <div class="icerik">${say(t)?`<button class="ucDavet" data-a="topluAl:${t}">${Sim("sandik")}<b>Hepsini al</b><span>${say(t)} ödül ›</span></button>`:""}${GOREV[t].map(g=>{ const v = Math.min(g.hedef, P.gorev.ilerle[g.id]||0), al = P.gorev.alindi[g.id], tam = v>=g.hedef;
    return `<div class="satir" ${al?"":`data-a="${tam?`gorevAl:${t}:${g.id}`:g.git}"`}><div class="bilgi"><div class="bas">${g.ad}</div><div class="cubuk"><i style="width:${v/g.hedef*100}%"></i></div><div class="alt">${v} / ${g.hedef}</div></div>
      <div style="text-align:right"><div style="font-size:12px;margin-bottom:5px"><span class="pr"><i class="i-altin"></i>${fmt(g.altin)}</span> <span class="pr"><i class="i-elmas"></i>${g.elmas}</span></div>
      ${al?`<span class="etiket oy">Alındı</span>`:`<button class="kbtn ${tam?"kz":""}" data-a="${tam?`gorevAl:${t}:${g.id}`:g.git}">${tam?"Al":"Devam"}</button>`}</div></div>`; }).join("")}
  <p class="bos">${t==="gunluk"?"Günlük görevler her gün, haftalık görevler her hafta yenilenir.":""}</p></div>`;
};
function gorevAl(t, id){
  gorevSifirla();
  const liste=GOREV[t].filter(g=>(!id||g.id===id) && !P.gorev.alindi[g.id] && (P.gorev.ilerle[g.id]||0)>=g.hedef);
  if(!liste.length){ yenile(); return; }
  let altin=0, elmas=0;
  for(const g of liste){ P.gorev.alindi[g.id]=1; altin+=g.altin; elmas+=g.elmas; }
  P.altin+=altin; P.elmas+=elmas; kaydet(); Ses.sfx("altin");
  toast(`+${fmt(altin)} altın, +${elmas} elmas`); yenile();
}

/* ---------------- ETKİNLİK ---------------- */
EKRAN.etkinlik = function(){
  const ist = 6, acik = P.yildiz[ist-1] > 0, simdi = new Date(), son = new Date(simdi.getFullYear(), simdi.getMonth()+1, 1), kalan = son - simdi;
  const g = Math.floor(kalan/864e5), sa = Math.floor(kalan%864e5/36e5);
  ana().innerHTML = `${ust("Etkinlikler")}<div class="icerik">
   ${Sancak.ozet()}
   <div class="kusatma" style="background-image:url(img/kapak_kusatma.jpg);height:200px"><div class="kb" style="left:8px;right:auto;width:auto;max-width:70%"><b class="serif" style="font-size:19px;color:var(--altin)">İstanbul'un Fethi</b><div style="color:#fff3d0">Özel Etkinlik</div><div style="color:var(--soluk);margin-top:4px">Kalan süre: ${g}g ${sa}sa</div></div></div>
   <div class="satir"><div class="bilgi"><div class="bas">Fetih Kuşatması</div><div class="alt">Theodosius surlarına karşı zorlu bir kuşatma. Her zafer 120 elmas ve Efsane Sandık şansı verir.${acik?"":" Açılması için seferde Varna'yı geç."}</div></div><button class="kbtn kz" data-a="etkinlikSavas" ${acik?"":kapali("Önce Sefer'de Varna aşamasını kazan.")}>Katıl</button></div>
   <div class="bolum">7 günlük giriş ödülleri</div>
   <div class="izgara" style="grid-template-columns:repeat(7,1fr);gap:5px">${GIRIS_ODUL.map((o,i)=>`<div style="text-align:center;padding:6px 0;border-radius:4px;background:${i<P.giris.seri?"rgba(20,120,90,.5)":"rgba(0,0,0,.5)"};box-shadow:inset 0 0 0 1px rgba(200,156,88,.6);font-size:11px"><b>${i+1}. gün</b><div>${Sim(o.altin?'akce':o.elmas?'elmas':'sandik','width:30px;height:30px')}</div>${o.altin||o.elmas||"Sandık"}</div>`).join("")}</div>
   <p class="bos">Her gün giriş yaparak seriyi sürdür. Seri bozulursa baştan başlar.</p></div>`;
};
function etkinlikSavas(){
  Savas.baslat({yil:1453, ad:"İstanbul'un Fethi", dusman:"Konstantiniyye Surları", renk:"#7a3fa8", can:2200, guc:2.2, kale:1,
    bitti:(z,y,ist)=>{ if (z) { P.elmas += 120; if (Math.random()<.25) { kaydet(); sonuc({tur:"hizli",zafer:z,yildiz:y,ist,guc:2.2}); setTimeout(()=>sandikAc(SANDIK[1],true),300); return; } }
      sonuc({tur:"hizli",zafer:z,yildiz:y,ist,guc:2.2}); }});
}

/* ---------------- SIRALAMA ---------------- */
EKRAN.siralama = function(t){ t = t||"genel";
  ana().innerHTML = `${ust("Sıralama")}<div class="sekmeler"><button class="sekme ${t==="genel"?"on":""}" data-a="git:siralama:genel">Zafer Sıralaması</button><button class="sekme ${t==="fetih"?"on":""}" data-a="git:siralama:fetih">Fetih Sıralaması</button></div><div class="icerik" id="sirListe"><p class="bos">Yükleniyor…</p></div>`;
  Net.hesap().catch(()=>{}).then(()=>Net.siralama(t)).then(l=>{ const el = $("sirListe"); if (!el) return;
    el.innerHTML = l.liste.map((s,i)=>`<div class="satir ${s.ben?"one":""}"><div class="sira" style="background-image:url(img/ui/${["m_kizil","m_mavi","m_zumrut"][i]||"m_gece"}.webp)">${i+1}</div><div class="bilgi"><div class="bas">${s.ad}</div>${guvenlikDugmesi(s.id)}<div class="alt">${s.zafer} zafer • ${s.fetih} fetih</div></div><b style="color:var(--altin)">${fmt(t==="fetih"?s.fetih:s.zafer)}</b></div>`).join("") || `<p class="bos">Çevrim içi dünyalarda henüz zafer kazanan yok. İlk sen ol.</p>`;
  }).catch(()=>{ const el = $("sirListe"); if (el) el.innerHTML = `<p class="bos">Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.<br><br>Senin gücün: <b style="color:var(--altin)">${fmt(gucPuani())}</b></p>`; });
};

/* ---------------- AYARLAR ---------------- */
EKRAN.ayarlar = function(){
  ana().innerHTML = `${ust("Ayarlar",false)}<div class="icerik"><div class="satir" style="display:block">
    <div class="ayar">Oyuncu adı<b style="color:var(--altin)">${P.ad}</b></div>
    <div class="ayar">Ses efektleri<button class="anah ${P.ayar.ses?"on":""}" data-a="ayar:ses"></button></div>
    <div class="ayar">Müzik (mehter)<button class="anah ${P.ayar.muzik?"on":""}" data-a="ayar:muzik"></button></div>
    <div class="ayar">3D savaş<button class="anah ${P.ayar.uc!==false?"on":""}" data-a="ayar:uc"></button></div>
    <div style="padding:12px 0;border-top:1px solid rgba(200,156,88,.2)"><b>Grafik kalitesi</b><div class="ikiSekme" style="grid-template-columns:repeat(3,1fr);margin:8px 0 6px">${Object.entries(WoeGrafik.profiller).map(([k,g])=>`<button class="${WoeGrafik.tercih()===k?"on":""}" aria-pressed="${WoeGrafik.tercih()===k}" data-a="grafik:${k}">${g.ad}</button>`).join("")}</div><small style="color:var(--soluk)">Düşük: daha akıcı. Yüksek: daha detaylı. Sonraki savaşta uygulanır.</small></div>
    <div class="ayar">Hesap<span style="font-size:12px;color:var(--soluk)">${P.oyuncu?"Sunucuya bağlı":"Çevrim dışı"}</span></div></div>
    <button class="btn" data-a="guncelle">Güncelle</button><button class="btn koyu" data-a="onlineKosul">Çevrim içi kurallar ve gizlilik</button><button class="btn koyu" data-a="engeller">Engellenen oyuncular</button>${P.oyuncu?`<button class="btn koyu" data-a="silmeBilgi">Hesap silme erişim bilgilerim</button>`:""}<button class="btn koyu" data-a="nasil">Nasıl oynanır?</button><button class="btn koyu" data-a="sifirla" style="font-size:14px">İlerlemeyi sıfırla</button>${P.oyuncu?`<button class="btn koyu" data-a="hesapSil" style="font-size:14px">Çevrim içi hesabımı sil</button>`:""}
    <button class="btn koyu" data-a="kolYardim">Oyun kolu tuşları</button>
    <p class="bos">World of Empires • sürüm ${window.AKINCI_SURUM||""}</p></div>`;
  // Optional native TEST-only presence. No web identity/payload and no default consent.
  const fkP = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FkPresence;
  if (fkP && typeof fkP.available === "function") {
    const row = document.createElement("button");
    row.type = "button"; row.className = "btn koyu"; row.textContent = "İsteğe bağlı test ölçümü";
    row.addEventListener("click", () => { if(row.isConnected) fkP.showConsent().catch(()=>{}); });
    const target = ana().querySelector(".icerik");
    fkP.available().then(r => { if(r && r.available === true && target && target.isConnected) target.insertBefore(row,target.querySelector("p.bos")); }).catch(()=>{});
  }
};
function nasil(){ modal(`<h3>Nasıl Oynanır?</h3><p style="text-align:left">${Sim('kilic')} <b>Savaş:</b> Sahada bir yola dokunarak yolu seç, alttaki kartla birliği o yola çıkar. Enerji kendiliğinden dolar. Düşman otağını ya da kalesini yık.<br><br>${Sim('kalkan')} <b>Üstünlükler:</b> Mızrakçı süvariyi, okçu piyadeyi, süvari okçuyu yener. Şahi Topu kaleyi döver. Güç kartları çağın silahıdır: ok, mancınık, tüfek, top; ileri yıllarda makineli, tank ve füze.<br><br>${Sim('dunya')} <b>Cihan:</b> Dünya haritasından bir devlet, sonra bir karakter seç ya da kendi karakterini oluştur. Her 10 dakikada 1 emir hakkı dolar. Çevrim içi dünyalarda gerçek bir günde 3 yıl geçer, tek kişilikte her 10 dakika bir aydır. Divanda atamalar, evlilikler ve entrikalarla hanedanını büyüt.<br><br>${Sim('cadir')} <b>Rütbe ve yetki:</b> Savaşa yalnız hükümdar karar verir. Er ve onbaşı komutanının emrini yerine getirir, ağalar akına çıkabilir, sancak sahipleri ile vezirler hükümdara sefer teklif eder. Komutanının gözüne girer, rakibini geçersen yükselirsin.<br><br>Diğer oyuncular da aynı dünyada başka karakterleri oynar.</p><button class="btn" onclick="UI.modalKapat()">Anladım</button>`); }

/* ---------------- OLAYLAR ---------------- */
function icerikDugmesi(s,t,id){const h=s+"."+t+"."+id;return /^s[0-9]+\.[kd]\.[A-Za-z0-9_-]{1,40}$/.test(h)? `<button class="kbtn gr" data-a="icerikBildir:${h}">İçeriği bildir</button>`:"";}
function icerikBildir(id){if(!/^s[0-9]+\.[kd]\.[A-Za-z0-9_-]{1,40}$/.test(id))return; modal('<h3>Uygunsuz içeriği bildir</h3><p>Bu oyun adının değerlendirilmesini iste.</p><button id="iBildir" class="btn">Bildir</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>');$("iBildir").onclick=async()=>{try{await Net.guvenlik(id,"bildir","uygunsuz-ad");modalKapat();toast("Bildirim kaydedildi.");}catch(e){toast(e.message);}};}
function guvenlikDugmesi(id){return /^o[0-9a-f]{16}$/.test(id||"") && id!==P.oyuncu?.id ? `<button class="kbtn gr" data-a="guvenlik:${id}">Bildir / Engelle</button>`:"";}
function onlineKosul(){modal(`<h3>Çevrim içi kullanım kuralları</h3><p>Takma adın, oyun başarıların ve paylaştığın oyun adları diğer oyunculara görünür. Hakaret, tehdit, taciz, nefret ve kişisel bilgilerin paylaşılması yasaktır. Bildirim ve engelleme araçları bulunur. Hesabını Ayarlar veya web üzerinden silebilirsin. Çevrim dışı oyun için onay gerekmez.</p><p><a href="${SUNUCU_URL}/gizlilik" target="_blank" rel="noopener noreferrer">Gizlilik ve hesap silme</a></p><button id="onKosul" class="btn">Kuralları kabul et ve çevrim içi aç</button><button class="btn koyu" onclick="UI.modalKapat()">Çevrim dışı kal</button>`);
 $("onKosul").onclick=async()=>{P.onlineTerms=true;kaydet();modalKapat();try{await Net.hesap();toast("Çevrim içi açıldı");}catch(e){toast(e.message)}yenile();};}
function guvenlik(id){if(!/^o[0-9a-f]{16}$/.test(id)||id===P.oyuncu?.id)return;
 modal(`<h3>Oyuncu güvenliği</h3><p>Oyuncunun görünen içeriğini bildir veya kişisel görünümünde engelle.</p><select id="gNeden" class="girdi"><option value="uygunsuz-ad">Uygunsuz ad veya içerik</option><option value="taciz">Taciz / tehdit</option><option value="diger">Diğer</option></select><button id="gBildir" class="btn">Bildir</button><button id="gEngel" class="btn koyu">Engelle</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
 const yap=async islem=>{try{await Net.guvenlik(id,islem,$("gNeden").value);modalKapat();toast("İşlem kaydedildi.");yenile();}catch(e){toast(e.message);}};
 $("gBildir").onclick=()=>yap("bildir");$("gEngel").onclick=()=>yap("engelle");
}
async function engeller(){try{const r=await Net.engeller();modal('<h3>Engellenen oyuncular</h3><div id="engelListe"></div><button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>');const box=$("engelListe");for(const id of r.liste){const b=document.createElement("button");b.className="btn koyu";b.textContent="Engeli kaldır • "+id;b.onclick=async()=>{await Net.guvenlik(id,"kaldir");engeller()};box.append(b);}if(!box.children.length)box.textContent="Engellenen oyuncu yok.";}catch(e){toast(e.message);}}
function silmeBilgi(){if(!P.oyuncu)return;modal('<h3>Hesap silme erişim bilgileri</h3><p>Bu bilgileri güvenli sakla. Hesap erişimi sağlar, başkasıyla paylaşma. Uygulamayı kaldırdığında web sayfasından hesabını silebilirsin.</p><div id="sKimlik"></div><div id="sGuvenli"></div><button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>');$("sKimlik").textContent="Hesap: "+P.oyuncu.id;$("sGuvenli").textContent="Gizli anahtar: "+P.oyuncu.anahtar;}
const A = {
  topluAl:t=>gorevAl(t),
  onlineKosul, guvenlik, icerikBildir, engeller, silmeBilgi,
  geri, git:(fn,...a)=>git(fn,...a), bina:binaDetay, seferDetay:i=>git("seferDetay",+i), seferBasla:i=>seferBasla(+i), hizli:hizliSec, hizliCag:y=>{ modalKapat(); hizli(+y); }, silahDetay, kartDetay, sandik:id=>sandikAc(SANDIK.find(s=>s.id===id)),
  kilit:()=>toast("Önceki aşamayı kazan"), gorevAl, etkinlikSavas, nasil, guncelle:()=>Guncelle.bak(), guncelleDur:()=>Guncelle.dur(), guncelleAc:()=>Guncelle.ac(),
  takas:()=>{ if (P.elmas<50) return; P.elmas -= 50; P.altin += 2500; kaydet(); Ses.sfx("altin"); yenile(); },
  grafik:k=>{ if(WoeGrafik.sec(k)!==k)return; P.ayar.grafik=k; kaydet(); yenile(); },
  kolYardim:()=>modal(`<h3>Oyun kolu</h3><p>Menü: yön tuşları veya sol kol ile seç, A ile aç, B ile geri dön.</p><p>Savaş: sol/sağ ile yol seç, yukarı ile orta yol. A/B/X/Y dört birlik kartı, L1/R1 güç kartları, START mola, SELECT savaş hızı, R2 kamera.</p><p>Desteklenen standart Android oyun kolları ve klavye ok/Enter/Esc tuşlarıyla çalışır.</p><button class="btn" onclick="UI.modalKapat()">Kapat</button>`),
  ayar:k=>{ if(!["ses","muzik","uc"].includes(k))return; P.ayar[k] = !P.ayar[k]; kaydet(); Ses.ayar(); yenile(); },
  hesapSil:()=>{ modal(`<h3>Çevrim içi hesabını sil</h3><p>Sunuculardaki karakterlerini bırakırsın, zaferlerin sıralamadan ve adın hesaplardan silinir. Bu geri alınamaz. Telefonundaki kartların kalır.</p><button class="btn mavi" id="sHs">Evet, sil</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
    $("sHs").onclick = async ()=>{ modalKapat(); try { await Net.sil(); toast("Hesabın silindi.", 2000); } catch(e) { toast(e.message, 2400); } git("ayarlar"); }; },
  sifirla:()=>{ modal(`<h3>Emin misin?</h3><p>Kartlar, altın, elmas ve sefer ilerlemen silinecek. Cihan'daki karakterin silinmez.</p><button class="btn mavi" id="sEv">Evet, sıfırla</button><button class="btn koyu" onclick="UI.modalKapat()">Vazgeç</button>`);
    $("sEv").onclick = ()=>{ const ad = P.ad, o = P.oyuncu, a = P.ayar, c = P.cevrim, sm = P.sonMod, sc = P.sonCihan; P = yeniProfil(); P.cevrim = c; P.sonMod = sm; P.sonCihan = sc; P.ad = ad; P.oyuncu = o; P.ayar = a; kaydet(); modalKapat(); gecmis = []; git("baskent"); }; }
};
$("app").addEventListener("click", e => { const b = e.target.closest("[data-a],[data-n]"); if (!b || b.disabled) return; Ses.sfx("tik");
  if (b.dataset.n) { toast(b.dataset.n, 2200); return; } const [f, ...a] = b.dataset.a.split(":"); if (A[f]) A[f](...a); else if (Saltanat.A[f]) Saltanat.A[f](...a); });
// Android geri tuşu
const durumIt = () => { try { history.pushState(null, "", location.href); } catch(e){} };
durumIt();
addEventListener("popstate", () => { durumIt();
  if (!$("modal").classList.contains("gizli")) { modalKapat(); return; }
  if ($("scr-savas").classList.contains("on")) { $("sDur").click(); return; }
  if (gecmis.length > 1) geri(); });

setTimeout(yukle, 50);
return {guvenlikDugmesi,icerikDugmesi,acik:()=>gecmis.length&&gecmis[gecmis.length-1][0], ekranGoster, modal, modalKapat, toast, git, geri, yenile, EKRAN, kartHtml, fmt, ust, oduller, sonuc};
})();
