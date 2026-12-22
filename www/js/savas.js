/* SALTANAT — 3 yollu canlı savaş motoru */
"use strict";
const Savas = (function(){
const YOLLAR=[0.2,0.5,0.8], DW=360;
let G=null, cv, cx, olcek=1, DH=600, dpr=1, bg=null, dongu=0, son=0, panelSon=0, cfg=null;
const $=id=>document.getElementById(id);
function rnd(a,b){return a+Math.random()*(b-a);}

// 3D sahne (js/3d/sahne.js). Yüklenemezse ya da kapatılırsa resimli 2B savaş çalışır.
let cv3=null, kamDugme=null;
const uc=()=>!!(window.Sahne3D&&window.Sahne3D.hazir&&G&&P.ayar.uc!==false);
const olay=(ad,v)=>{ if(uc()) window.Sahne3D.olay(ad,v); };
function ucHazirla(){
  if(!window.Sahne3D||cv3) return Promise.resolve(false);
  cv3=document.createElement("canvas"); cv3.id="cv3"; cv3.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%;display:none"; cv.parentNode.insertBefore(cv3,cv);
  kamDugme=document.createElement("button"); kamDugme.className="hb"; kamDugme.innerHTML=Sim('kamera'); kamDugme.style.cssText="position:absolute;right:8px;top:8px;z-index:2;display:none"; kamDugme.onclick=()=>{ window.Sahne3D.kamera(); Ses.sfx("tik"); }; cv.parentNode.appendChild(kamDugme);
  return window.Sahne3D.kur(cv3).catch(e=>{ console.warn("3D sahne açılamadı, 2B savaş kullanılacak:",e&&e.message); return false; });
}
function kur(){ cv=$("cv"); cx=cv.getContext("2d");
  cv.addEventListener("pointerdown",e=>{ if(!G) return; Ses.baslat(); const r=cv.getBoundingClientRect(); const px=(e.clientX-r.left)/olcek;
    const y=uc()?window.Sahne3D.yolBul(e.clientX-r.left,e.clientY-r.top):px<DW/3?0:px<DW*2/3?1:2; if(y!==G.yol){G.yol=y;Ses.sfx("tik");} });
  $("sHiz").onclick=()=>{ if(!G) return; G.hiz=G.hiz===1?2:1; $("sHiz").innerHTML=Sim('hiz'+G.hiz); Ses.sfx("tik"); };
  $("sDur").onclick=()=>duraklat();
  addEventListener("resize",()=>{ if(G) boyutla(); });
  document.addEventListener("visibilitychange",()=>{ if(document.hidden&&G&&!G.bitti&&!G.dur) duraklat(); });
}
function duraklat(){ if(!G||G.bitti) return; G.dur=true; Ses.sfx("tik");
  UI.modal(`<h3>Mola</h3><p>${cfg.ad}</p><button class="btn" id="dDevam">Devam et</button><button class="btn mavi" id="dYeni">Yeniden başla</button><button class="btn koyu" id="dCik">Savaştan çekil</button>`);
  $("dDevam").onclick=()=>{UI.modalKapat();G.dur=false;son=performance.now();};
  $("dYeni").onclick=()=>{UI.modalKapat();baslat(cfg);};
  $("dCik").onclick=()=>{UI.modalKapat();const c=cfg;bitirSessiz();if(c.cekil)c.cekil();else c.bitti(false,0,{cekildi:1});};
}
function bitirSessiz(){ cancelAnimationFrame(dongu); G=null; Ses.mod("menu"); }
function boyutla(){
  dpr=Math.min(2,window.devicePixelRatio||1);
  const w=cv.clientWidth||360,h=cv.clientHeight||600; cv.width=w*dpr; cv.height=h*dpr; olcek=w/DW; DH=h/olcek;
  const u3=uc(); if(cv3){ cv3.style.display=u3?"block":"none"; kamDugme.style.display=u3?"flex":"none"; }
  if(u3){ DH=600; G.ustY=78; G.altY=554; return; }
  if(G){G.ustY=Math.round(Math.max(96,Math.min(150,DH*.26)));G.altY=DH-46;} bgHazirla();
}
const vakitAd=()=>{ const c=G&&G.c||{}; return c.vakit==="gece"&&!c.deniz?"gece":c.vakit==="yagmur"&&!c.arazi?"yagmur":""; };
// ülkenin kendi askeriyle çizilmiş kart resmi (Türk kartlarının özgün resimleri kalır)
const kartlar={}; function kartResmi(k){ const c=G&&G.c||{}, z=`url(img/${BIRLIK[k].resim}.jpg)`; if(!c.bizTip||c.bizTip===1||!uc()) return z; const a=k+c.bizTip+c.bizRenk; if(!(a in kartlar)){ try{ kartlar[a]=window.Sahne3D.kart(k,c.bizTip,c.bizRenk); }catch(e){ console.warn("kart: "+e.message); kartlar[a]=null; } } return kartlar[a]?`url(${kartlar[a]})`:z; }
function birimOzellik(tur){
  const b=BIRLIK[tur], c=G.car, h=c.h, sv=(P.kartlar[tur]||{sv:1}).sv, svc=1+(sv-1)*.08;
  let can=b.can*c.can*svc, hasar=b.hasar*c.hasar*svc, menzil=b.menzil, hiz=b.hiz*(1+(h.hiz||0)), enerji=b.enerji;
  if(b.cls==="inf") can*=1+(h.infCan||0); if(b.cls==="cav"||b.cls==="eli") can*=1+(h.cavCan||0);
  hasar*=1+(h.hasar||0); if(b.okcu) {hasar*=1+(h.okcu||0); menzil+=(h.menzil||0);}
  if(tur==="top"&&h.top){enerji-=h.top;hasar*=1.3;} if((tur==="akinci"||tur==="deli")&&h.akinci) enerji-=h.akinci; if(tur==="deli"&&h.deli) hasar*=1+h.deli;
  return {can,hasar,menzil,hiz,enerji:Math.max(1,enerji)};
}
function baslat(c){
  cfg=c; const car=carpanlar();
  G={c,car,t:0,birim:[],ok:[],parca:[],yazi:[],zaman:[],enerji:car.basEnerji,maxE:car.maxEnerji,dEnerji:3,yol:1,hiz:1,dur:false,bitti:false,
    pMax:1100*car.otag*(c.bizCanCarpan||1),dMax:c.can,pKule:0,dKule:0,dSonra:3,dalgaT:Math.max(30,55-c.guc*8),mehterT:0,kalkanT:0,sarsinti:0,flas:0,ustY:78,altY:554,olu:0,kayip:0,bekle:{}};
  G.pCan=G.pMax; G.dCan=G.dMax;
  for(const k in jeton) delete jeton[k];
  UI.ekranGoster("savas"); panelKur(); boyutla(); if(uc()) window.Sahne3D.baslat(G);
  $("sBaslik").textContent=c.ad; $("sDusman").textContent=c.dusman; { const ko=$("sKomutan"); if(c.komutan&&c.komutan.yz) ko.dataset.yz=c.komutan.yz; else delete ko.dataset.yz; ko.style.backgroundImage=c.komutan?`url("${c.komutan.u}")`:`url(img/${KAHRAMAN[P.deste.kahraman].resim}.jpg)`; }
  $("sHiz").innerHTML=Sim('hiz1'); Ses.mod("savas"); Ses.sfx("boru"); UI.toast(c.ad,1800); { const v=vakitAd(), g0=G; if(v) setTimeout(()=>{ if(G===g0&&!G.bitti) UI.toast(v==="gece"?"Gece savaşı: okçuların menzili kısa":"Yağmur: okçular ve toplar zayıf",2200); },2100); }
  for(let y=0;y<3;y++){ const u=birimYap(P.deste.birlik[y%P.deste.birlik.length],1,y); u.y-=30; const e=birimYap(y===1?"yeniceri":"solak",-1,y); e.y+=30; }
  son=performance.now(); cancelAnimationFrame(dongu); dongu=requestAnimationFrame(kare);
}
function birimYap(tur,taraf,yol){
  const b=BIRLIK[tur], biz=taraf===1;
  const oz=biz?birimOzellik(tur):{can:b.can*(.7+G.c.guc*.17),hasar:b.hasar*(.75+G.c.guc*.12),menzil:b.menzil,hiz:b.hiz,enerji:b.enerji};
  // hava ve vakit iki tarafı da etkiler: yağmurda yay kirişi ıslanır, gece uzak görünmez
  if(b.okcu&&G.c.vakit==="yagmur"&&!G.c.arazi) oz.hasar*=.85; if(b.okcu&&G.c.vakit==="gece"&&!G.c.deniz) oz.menzil*=.85;
  const u={tur,b,oz,taraf,yol,x:YOLLAR[yol]*DW+rnd(-11,11),y:biz?G.altY-10:G.ustY+12,can:oz.can,max:oz.can,bek:rnd(0,.3),dur:false,vurT:0,adim:Math.random()*6,olum:0};
  G.birim.push(u); return u;
}
function oyuncuCikar(tur){
  if(!G||G.dur||G.bitti) return; const oz=birimOzellik(tur);
  if(G.enerji<oz.enerji){ UI.toast("Enerji yetersiz",800); Ses.sfx("tik"); return; }
  if(G.birim.filter(u=>u.taraf===1&&!u.olum).length>=34){ UI.toast("Ordu dolu",800); return; }
  G.enerji-=oz.enerji; birimYap(tur,1,G.yol); Ses.sfx(tur==="deli"||tur==="boru"?"boru":tur==="top"?"top":"tik"); panelYenile();
}
function hasarVer(h,hed,kay){
  if(hed.olum) return; if(hed.taraf===1&&G.kalkanT>0) h*=.6;
  hed.can-=h; hed.vurT=.12;
  G.yazi.push({x:hed.x+rnd(-4,4),y:hed.y-12,t:.7,s:Math.round(h),r:kay&&kay.taraf===1?"#ffe08a":"#ff9a8a"});
  if(hed.can<=0){ hed.olum=.6;
    for(let i=0;i<8;i++) G.parca.push({x:hed.x,y:hed.y,vx:rnd(-40,40),vy:rnd(-50,10),t:rnd(.4,.8),r:rnd(1.5,3),c:hed.taraf===1?"#ff8f8f":G.c.renk});
    if(hed.taraf===-1){ G.enerji=Math.min(G.maxE,G.enerji+.35); G.olu++; } else { G.kayip++; G.dEnerji+=.3; } }
}
function usHasar(h,taraf){ if(taraf===-1) G.dCan-=h; else G.pCan-=h*(G.kalkanT>0?.6:1); G.sarsinti=Math.max(G.sarsinti,.12); }
function bonus(u){ return (u.taraf===1&&G.mehterT>0)?1.4:1; }

function guncelle(dt){
  const c=G.c; G.t+=dt;
  G.enerji=Math.min(G.maxE,G.enerji+dt/2.4*G.car.enerjiHiz);
  G.dEnerji=Math.min(12,G.dEnerji+dt/2.4*(.55+c.guc*.3));
  for(const k in G.bekle) G.bekle[k]=Math.max(0,G.bekle[k]-dt);
  if(G.mehterT>0) G.mehterT-=dt; if(G.kalkanT>0) G.kalkanT-=dt;
  for(let i=G.zaman.length-1;i>=0;i--){ const z=G.zaman[i]; z.t-=dt; if(z.t<=0){ z.f(); G.zaman.splice(i,1);} }
  G.dSonra-=dt; if(G.dSonra<=0){ yz(); G.dSonra=rnd(1.2,2.4)/Math.sqrt(c.guc); }
  G.dalgaT-=dt; if(G.dalgaT<=0){ G.dalgaT=Math.max(28,55-c.guc*8); const n=1+Math.min(4,Math.floor(c.guc)); UI.toast(c.dusman+" hücumda!",1400); Ses.sfx("boru");
    const havuz=c.guc>1.5?["solak","yeniceri","akinci","deli","top"]:["solak","yeniceri","akinci","deli"];
    for(let i=0;i<n;i++) birimYap(havuz[Math.random()*havuz.length|0],-1,Math.random()*3|0); }
  const canli=G.birim.filter(u=>!u.olum);
  for(const u of G.birim){
    if(u.olum){u.olum-=dt;continue;} if(u.vurT>0)u.vurT-=dt; u.bek-=dt;
    const ileri=-u.taraf; let hed=null,hm=1e9;
    for(const e of canli){ if(e.taraf===u.taraf||e.yol!==u.yol||e.olum) continue; const d=(e.y-u.y)*ileri; if(d<-12) continue; const dd=d-e.b.r; if(dd<=u.oz.menzil&&dd<hm){hm=dd;hed=e;} }
    const usY=u.taraf===1?G.ustY+24:G.altY-24, usD=(usY-u.y)*ileri, usM=usD<=u.oz.menzil;
    let dur=false;
    if(hed||usM){ dur=true;
      if(u.bek<=0){ u.bek=u.b.bekle*rnd(.9,1.1); const m=bonus(u);
        if(hed){ const h=u.oz.hasar*m*(u.b.karsi[hed.b.cls]||1)*rnd(.9,1.1);
          if(u.b.okcu){ G.ok.push({x:u.x,y:u.y,hx:hed,h,taraf:u.taraf,t:0,gulle:u.b.gulle,alan:u.b.alan,yol:u.yol}); olay("ates",u); Ses.sfx(u.b.gulle?"top":"ok"); }
          else { hasarVer(h,hed,u); Ses.sfx("vur"); for(let i=0;i<3;i++)G.parca.push({x:(u.x+hed.x)/2,y:(u.y+hed.y)/2,vx:rnd(-30,30),vy:rnd(-30,30),t:.25,r:1.5,c:"#ffe9b0"}); }
        } else { const h=u.oz.hasar*m*.8*(u.b.karsi.kale||1)*(c.kale&&u.taraf===1&&!u.b.karsi.kale?.75:1);
          if(u.b.okcu) G.ok.push({x:u.x,y:u.y,usx:u.x,usy:usY,h,taraf:u.taraf,t:0,gulle:u.b.gulle}), olay("ates",u); else { usHasar(h,-u.taraf); Ses.sfx("vur"); } }
      }
    } else {
      for(const f of canli){ if(f===u||f.taraf!==u.taraf||f.yol!==u.yol||!f.dur) continue; const d=(f.y-u.y)*ileri; if(d>0&&d<u.b.r+f.b.r-3&&Math.abs(f.x-u.x)<16){dur=true;break;} }
      if(!dur){ const hz=u.oz.hiz*bonus(u); u.y+=ileri*hz*dt; u.adim+=dt*hz*.35;
        if((u.b.cls==="cav"||u.b.cls==="eli")&&Math.random()<dt*6) G.parca.push({x:u.x+rnd(-4,4),y:u.y-ileri*8,vx:rnd(-8,8),vy:-ileri*rnd(4,14),t:.5,r:rnd(2,4),c:c.deniz?"rgba(220,240,255,.5)":"rgba(160,130,80,.5)",toz:1}); }
    }
    u.dur=dur;
  }
  G.birim=G.birim.filter(u=>!(u.olum&&u.olum<=0));
  G.pKule-=dt; G.dKule-=dt;
  if(G.pKule<=0){ const e=yakin(-1,G.altY,140); if(e){ G.pKule=1.1; G.ok.push({x:DW/2+rnd(-60,60),y:G.altY-12,hx:e,h:10*G.car.hasar*(1+(G.car.h.bizKule||0)),taraf:1,t:0,kule:1}); } }
  if(G.dKule<=0){ const e=yakin(1,G.ustY,140); if(e){ G.dKule=1.2; G.ok.push({x:DW/2+rnd(-60,60),y:G.ustY+12,hx:e,h:(6+c.guc*4)*(1-(G.car.h.kule||0)),taraf:-1,t:0,kule:1}); } }
  for(const o of G.ok){ o.t+=dt;
    const tx=o.hx?o.hx.x:o.usx, ty=o.hx?o.hx.y:o.usy, dx=tx-o.x, dy=ty-o.y, d=Math.hypot(dx,dy)||1, v=(o.gulle?220:300)*dt;
    o.a=Math.atan2(dy,dx);
    if(d<=v||(o.hx&&o.hx.olum)){ o.bit=true;
      if(o.gulle){ const px=tx,py=ty; olay("gulle",{x:px,y:py}); for(let i=0;i<10;i++)G.parca.push({x:px,y:py,vx:rnd(-50,50),vy:rnd(-50,20),t:rnd(.3,.6),r:rnd(1.5,3.5),c:i%2?"#ffb347":"#6b5a48"});
        if(o.hx&&!o.hx.olum) hasarVer(o.h,o.hx,{taraf:o.taraf}); else if(!o.hx) usHasar(o.h,-o.taraf);
        if(o.alan) for(const e of G.birim) if(!e.olum&&e.taraf!==o.taraf&&e!==o.hx&&Math.hypot(e.x-px,e.y-py)<o.alan) hasarVer(o.h*.5,e,{taraf:o.taraf}); }
      else if(o.hx&&!o.hx.olum) hasarVer(o.h,o.hx,{taraf:o.taraf}); else if(!o.hx) usHasar(o.h,-o.taraf); }
    else { o.x+=dx/d*v; o.y+=dy/d*v; } if(o.t>3) o.bit=true; }
  G.ok=G.ok.filter(o=>!o.bit);
  for(const p of G.parca){ p.t-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; if(!p.toz) p.vy+=80*dt; } G.parca=G.parca.filter(p=>p.t>0);
  for(const y of G.yazi){ y.t-=dt; y.y-=24*dt; } G.yazi=G.yazi.filter(y=>y.t>0);
  if(G.sarsinti>0)G.sarsinti-=dt; if(G.flas>0)G.flas-=dt;
  if(G.dCan<=0&&!G.bitti){G.dCan=0;bitir(true);} else if(G.pCan<=0&&!G.bitti){G.pCan=0;bitir(false);}
}
function yakin(taraf,y,m){ let en=null,b=1e9; for(const u of G.birim){ if(u.olum||u.taraf!==taraf) continue; const d=Math.abs(u.y-y); if(d<m&&d<b){b=d;en=u;} } return en; }
const KARSI={inf:"akinci",rng:"deli",cav:"solak",sie:"deli",eli:"solak"};
function yz(){
  const c=G.c, havuz=c.guc>1.25?["solak","yeniceri","akinci","deli","top"]:["solak","yeniceri","akinci","deli"]; if(c.guc>1.9) havuz.push("boru");
  const guc=[0,0,0], sinif=[{},{},{}];
  for(const u of G.birim){ if(u.olum||u.taraf!==1) continue; const yak=1+Math.max(0,G.altY-u.y)/DH; guc[u.yol]+=u.b.enerji*yak; sinif[u.yol][u.b.cls]=(sinif[u.yol][u.b.cls]||0)+u.b.enerji; }
  const top=guc[0]+guc[1]+guc[2]; const yol=top>0&&Math.random()<.7?guc.indexOf(Math.max(...guc)):Math.random()*3|0;
  let tur=null; const en=Object.keys(sinif[yol]).sort((a,b)=>sinif[yol][b]-sinif[yol][a])[0];
  if(en&&Math.random()<.45+c.guc*.12){ const k=KARSI[en]; if(havuz.includes(k)) tur=k; }
  if(!tur) tur=havuz[Math.random()*havuz.length|0];
  if(G.dEnerji>=BIRLIK[tur].enerji){ G.dEnerji-=BIRLIK[tur].enerji; birimYap(tur,-1,yol); }
}
function gucKullan(k){
  if(!G||G.dur||G.bitti) return; const g=GUC[k], sv=(P.kartlar[k]||{sv:1}).sv, svc=1+(sv-1)*.1;
  if(G.bekle[k]>0){ UI.toast("Hazırlanıyor…",700); return; } if(G.enerji<g.enerji){ UI.toast("Enerji yetersiz",800); return; }
  G.enerji-=g.enerji; G.bekle[k]=g.bekle*(1-(G.car.h.gucBekle||0));
  if(k==="ok"){ const yol=G.yol, lx=YOLLAR[yol]*DW; Ses.sfx("yagmur"); UI.toast("Ok Yağmuru!",900); olay("okyagmuru",yol);
    for(let i=0;i<40;i++){ const ty=rnd(G.ustY+20,G.altY-40); G.parca.push({x:lx+rnd(-26,26)-60,y:ty-140,vx:150,vy:350,t:.4+rnd(0,.25),r:1.2,c:"#f3e6c4",okp:1}); }
    G.zaman.push({t:.45,f:()=>{ for(const u of G.birim) if(!u.olum&&u.taraf===-1&&u.yol===yol) hasarVer(70*svc*G.car.hasar,u,{taraf:1}); }}); }
  else if(k==="mehter"){ G.mehterT=8; Ses.sfx("mehter"); UI.toast("Mehter Hücumu!",1200); }
  else if(k==="sancak"){ G.pCan=Math.min(G.pMax,G.pCan+G.pMax*.1*svc); G.kalkanT=6; Ses.sfx("boru"); UI.toast("Sancak Emri!",1000); }
  else if(k==="buyruk"){ const hed=G.birim.filter(u=>!u.olum&&u.taraf===-1).sort((a,b)=>b.can-a.can).slice(0,5);
    Ses.sfx("yildirim"); G.flas=.35; G.sarsinti=.4; UI.toast("Hükümdar Buyruğu!",1200); olay("yildirim",hed);
    hed.forEach(u=>{ G.parca.push({x:u.x,y:u.y,t:.35,simsek:1,r:0,vx:0,vy:0,c:"#fff"}); hasarVer(170*svc*G.car.hasar,u,{taraf:1}); }); usHasar(60*svc,-1); }
  panelYenile();
}
function panelKur(){
  $("sBirlik").innerHTML=P.deste.birlik.map(k=>{const b=BIRLIK[k];return `<button class="skart n-${b.n}" data-b="${k}" style="background-image:${kartResmi(k)}"><span class="sen">${birimOzellik(k).enerji}</span><span class="sad">${(G&&G.c.adlar&&G.c.adlar[k])||b.ad}</span><i class="sort"></i></button>`;}).join("");
  $("sGuc").innerHTML=P.deste.guc.map(k=>{const g=GUC[k];return `<button class="skart guc n-${g.n}" data-g="${k}" style="background-image:url(img/${g.resim}.jpg)"><span class="sen">${g.enerji}</span><span class="sad">${g.ad}</span><i class="sort"></i></button>`;}).join("");
  document.querySelectorAll("#sBirlik .skart").forEach(b=>b.onpointerdown=e=>{e.preventDefault();Ses.baslat();oyuncuCikar(b.dataset.b);});
  document.querySelectorAll("#sGuc .skart").forEach(b=>b.onpointerdown=e=>{e.preventDefault();gucKullan(b.dataset.g);});
  panelYenile();
}
function panelYenile(){
  if(!G) return;
  $("sEnerji").innerHTML=Array.from({length:G.maxE},(_,i)=>`<i class="${i<Math.floor(G.enerji)?"d":""}" style="${i===Math.floor(G.enerji)?`--p:${(G.enerji%1)*100}%`:""}"></i>`).join("");
  $("sEnSay").textContent=Math.floor(G.enerji)+"/"+G.maxE;
  $("sPHp").style.width=Math.max(0,G.pCan/G.pMax*100)+"%"; $("sDHp").style.width=Math.max(0,G.dCan/G.dMax*100)+"%";
  $("sPHpT").textContent=Math.ceil(G.pCan)+" / "+Math.round(G.pMax); $("sDHpT").textContent=Math.ceil(G.dCan)+" / "+Math.round(G.dMax);
  document.querySelectorAll("#sBirlik .skart").forEach(b=>{ const e=birimOzellik(b.dataset.b).enerji; b.classList.toggle("yok",G.enerji<e); b.querySelector(".sort").style.height=Math.max(0,1-G.enerji/e)*100+"%"; });
  document.querySelectorAll("#sGuc .skart").forEach(b=>{ const g=GUC[b.dataset.g], bk=G.bekle[b.dataset.g]||0; b.classList.toggle("yok",G.enerji<g.enerji||bk>0); b.querySelector(".sort").style.height=(bk>0?bk/(g.bekle*(1-(G.car.h.gucBekle||0)))*100:Math.max(0,1-G.enerji/g.enerji)*100)+"%"; });
  $("sDurum").textContent=G.mehterT>0?`Mehter ${Math.ceil(G.mehterT)} sn`:G.kalkanT>0?`Kalkan ${Math.ceil(G.kalkanT)} sn`:vakitAd()==="gece"?"Gece":vakitAd()==="yagmur"?"Yağmur":"";
}

/* ---------- ÇİZİM ---------- */
const jeton={};
function jetonAl(tur,taraf){
  const k=tur+taraf; if(jeton[k]) return jeton[k];
  const S=96, c=document.createElement("canvas"); c.width=c.height=S; const x=c.getContext("2d");
  const im=new Image(); im.src="img/"+BIRLIK[tur].resim+".jpg";
  const ciz=()=>{ x.clearRect(0,0,S,S); x.save(); x.beginPath(); x.arc(S/2,S/2,S/2-7,0,7); x.clip();
    x.fillStyle="#2a2030"; x.fillRect(0,0,S,S);
    if(im.complete&&im.naturalWidth){ const w=im.naturalWidth, h=w; if(taraf===-1) x.filter="grayscale(.75) brightness(.8) contrast(1.1)"; x.drawImage(im,0,im.naturalHeight*.06,w,h,0,0,S,S); x.filter="none"; }
    if(taraf===-1){ x.globalCompositeOperation="source-atop"; x.fillStyle=G?G.c.renk:"#777"; x.globalAlpha=.32; x.fillRect(0,0,S,S); x.globalAlpha=1; x.globalCompositeOperation="source-over"; }
    const gr=x.createRadialGradient(S/2,S/2,S*.25,S/2,S/2,S/2); gr.addColorStop(0,"rgba(0,0,0,0)"); gr.addColorStop(1,"rgba(0,0,0,.45)"); x.fillStyle=gr; x.fillRect(0,0,S,S);
    x.restore();
    x.lineWidth=7; x.strokeStyle=taraf===1?"#c0262d":(G?G.c.renk:"#777"); x.beginPath(); x.arc(S/2,S/2,S/2-4,0,7); x.stroke();
    x.lineWidth=2.5; x.strokeStyle=taraf===1?"#f0c45a":"#1a1a1a"; x.beginPath(); x.arc(S/2,S/2,S/2-1.5,0,7); x.stroke(); };
  im.onload=ciz; ciz(); jeton[k]=c; return c;
}
// --- fotoğraf gerçekliğinde sahneler. Koordinatlar 1129x2000'lik görsel birimidir; "taban" düşman hattının ayak bastığı çizgi.
const GB=DW/1129;
const SAHNE={
  kusatma:{taban:600,sancak:[[165,262,.7],[560,300,.75],[992,222,.7]],ates:[[757,505,1.1],[330,318,.9],[900,350,1.2],[565,325,1],[255,520,1],[1000,235,1.1]]},
  meydan:{taban:690,sancak:[[905,540,.7],[985,520,.7],[1062,545,.75]],ates:[[1010,500,.8],[880,470,.7],[1085,560,.9],[930,590,1],[780,440,.7],[1050,640,1.1]]},
  deniz:{taban:545,sancak:[[835,272,.45],[1061,175,.5]],ates:[[835,430,.9],[1010,440,1.1],[740,430,.7],[1080,400,1],[610,440,1],[880,450,.9]]}
};
const resim={};
function resimAl(ad,hazir){ let i=resim[ad]; if(!i){ i=resim[ad]=new Image(); i.src="img/"+ad; } if(!(i.complete&&i.naturalWidth)&&hazir) i.addEventListener("load",hazir,{once:true}); return i; }
function sahneAdi(){ const c=G?G.c:{}; return c.deniz?"deniz":c.kale?"kusatma":"meydan"; }
function kayma(){ return SAHNE[sahneAdi()].taban*GB-((G?G.ustY:150)+8); }
function bgHazirla(){
  bg=document.createElement("canvas"); bg.width=cv.width; bg.height=cv.height;
  const x=bg.getContext("2d"); x.scale(dpr*olcek,dpr*olcek);
  const oyun=G, ad=sahneAdi(), ar=G&&!G.c.deniz&&G.c.arazi||"", tekrar=()=>{ if(G&&G===oyun) bgHazirla(); };
  x.fillStyle=ad==="deniz"?"#27414a":ar==="kar"?"#aebccb":ar==="col"?"#b39a64":"#4a3524"; x.fillRect(0,0,DW,DH);
  const im=resimAl("sahne_"+ad+(ar?"_"+ar:"")+".jpg",tekrar), ot=resimAl("cadir_otag.webp",tekrar);
  const ky=kayma(), ay=G?G.altY:DH-46;
  if(im.complete&&im.naturalWidth){
    const o=im.naturalWidth/1129, bol=SAHNE[ad].taban+110, y1=bol*GB-ky, dogal=(2000-bol)*GB, kalan=DH-y1, kb=Math.min(2000-bol,kalan/GB);
    x.drawImage(im,0,ky/GB*o,im.naturalWidth,(bol-ky/GB)*o,0,0,DW,y1);
    x.drawImage(im,0,bol*o,im.naturalWidth,(kalan>dogal?2000-bol:kb)*o,0,y1-.5,DW,kalan+.5);
  }
  // ilerleme yolları: zemine karışan hafif izler
  const iz=ad==="deniz"?"190,225,235":ar==="kar"?"88,104,128":ar==="col"?"120,88,44":"226,190,130", kuv=ad==="deniz"?.07:.10;
  const ust=(G?G.ustY:150)+16;
  YOLLAR.forEach(l=>{ const lx=l*DW; for(let k=0;k<5;k++){ const w=34-k*5, d=x.createLinearGradient(0,ust,0,ay); d.addColorStop(0,`rgba(${iz},0)`); d.addColorStop(.18,`rgba(${iz},${kuv/4})`); d.addColorStop(1,`rgba(${iz},${kuv/3})`); x.fillStyle=d;
    x.beginPath(); x.moveTo(lx-w*.8,ust); x.lineTo(lx+w*.8,ust); x.lineTo(lx+w,ay); x.lineTo(lx-w,ay); x.fill(); } });
  // deniz seferinde ordugâh kıyıda
  if(ad==="deniz"){ const kum=resimAl("sahne_meydan_col.jpg",tekrar), kiyi=e=>{ x.beginPath(); x.moveTo(0,DH); x.lineTo(0,ay-2+e); for(let i=0;i<=DW;i+=12) x.lineTo(i,ay-4+e+Math.sin(i*.035)*4+Math.sin(i*.11)*1.6); x.lineTo(DW,DH); x.closePath(); };
    x.fillStyle="rgba(235,245,250,.35)"; kiyi(-4); x.fill(); x.fillStyle="rgba(245,250,252,.75)"; kiyi(-1.5); x.fill();
    x.save(); kiyi(1); x.clip(); x.fillStyle="#a88f5c"; x.fillRect(0,ay-14,DW,DH); if(kum.complete&&kum.naturalWidth){ const o=kum.naturalWidth/1129; x.drawImage(kum,0,1100*o,kum.naturalWidth,200*o,0,ay-14,DW,DH-ay+14); } x.fillStyle="rgba(70,40,15,.3)"; x.fillRect(0,ay-14,DW,DH); x.restore(); }
  const g=x.createLinearGradient(0,ay-26,0,DH); g.addColorStop(0,"rgba(15,8,4,0)"); g.addColorStop(1,"rgba(15,8,4,.6)"); x.fillStyle=g; x.fillRect(0,ay-26,DW,DH-ay+26);
  // Osmanlı ordugâhı
  if(ot.complete&&ot.naturalWidth) for(const [ox,h,ters] of [[104,46,0],[DW-104,46,1],[38,58,0],[DW-38,58,1],[DW/2,74,0]]){ const w=h*ot.naturalWidth/ot.naturalHeight, oy=DH+h*.12;
    x.fillStyle="rgba(0,0,0,.4)"; x.beginPath(); x.ellipse(ox+4,Math.min(DH-2,oy-2),w*.62,6,0,0,7); x.fill();
    x.save(); x.translate(ox,oy-h); if(ters) x.scale(-1,1); x.drawImage(ot,-w/2,0,w,h); x.restore(); }
}
// tuğ ve dönem sancağı (dalgalanır)
function sancak(x,px,py,renk,t,hilal){
  x.strokeStyle="#3a2810"; x.lineWidth=2; x.beginPath(); x.moveTo(px,py); x.lineTo(px,py-46); x.stroke();
  x.fillStyle="#e8b84a"; x.beginPath(); x.arc(px,py-48,2.8,0,7); x.fill();
  if(hilal){ x.fillStyle="#2a1a10"; for(let i=-2;i<=2;i++){ x.beginPath(); x.moveTo(px,py-45); x.quadraticCurveTo(px+i*3+Math.sin(t*3+i)*1.5,py-38,px+i*2.5,py-30); x.lineTo(px+i*2.5+1,py-30); x.quadraticCurveTo(px+i*3+1,py-38,px+.6,py-45); x.fill(); } }
  x.fillStyle=renk; x.beginPath(); x.moveTo(px,py-44);
  for(let i=0;i<=8;i++){ const xx=px+i*4, yy=py-44+Math.sin(t*4+i*.8)*1.6; x.lineTo(xx,yy); }
  for(let i=8;i>=0;i--){ const xx=px+i*4, yy=py-30+Math.sin(t*4+i*.8)*1.6-(i>6?(i-6)*2:0); x.lineTo(xx,yy); } x.closePath(); x.fill();
  if(hilal){ const cx2=px+15, cy2=py-37+Math.sin(t*4+3)*1.6; x.fillStyle="#f0c45a"; x.beginPath(); x.arc(cx2,cy2,4.4,0,7); x.fill(); x.fillStyle=renk; x.beginPath(); x.arc(cx2+1.8,cy2-.4,3.7,0,7); x.fill(); }
}
function kayikCiz(x,u,R,yon,bob){ // deniz seferinde her birlik kendi kayığında
  const L=R*1.95, w=R*1.12, t=u.adim*2.2;
  x.strokeStyle="rgba(225,240,245,.4)"; x.lineWidth=1.3; for(const k of [-1,1]){ x.beginPath(); x.moveTo(k*w*.5,-yon*L*.8); x.quadraticCurveTo(k*w*1.1,-yon*L*1.25,k*w*1.5,-yon*L*1.7); x.stroke(); }
  x.strokeStyle="#6b4a28"; x.lineWidth=1.3; for(let i=-1;i<=1;i++) for(const k of [-1,1]){ const s=Math.sin(t+i*.4)*3.5; x.beginPath(); x.moveTo(k*w*.85,i*R*.55); x.lineTo(k*(w+R*.75),i*R*.55-yon*(3+s)); x.stroke(); }
  const g=x.createLinearGradient(-w,0,w,0); g.addColorStop(0,"#3a220f"); g.addColorStop(.5,"#8a5c30"); g.addColorStop(1,"#3a220f"); x.fillStyle=g; x.strokeStyle=u.taraf===1?"#e0b04a":"#1c1410"; x.lineWidth=1.2;
  x.beginPath(); x.moveTo(0,yon*L); x.quadraticCurveTo(w*1.15,yon*L*.45,w*.95,-yon*L*.35); x.quadraticCurveTo(w*.8,-yon*L*.85,0,-yon*L*.88); x.quadraticCurveTo(-w*.8,-yon*L*.85,-w*.95,-yon*L*.35); x.quadraticCurveTo(-w*1.15,yon*L*.45,0,yon*L); x.fill(); x.stroke();
}
function birimCiz(x,u){
  const o=u.taraf===1, b=u.b, R=b.r*1.75, yon=o?-1:1, bob=u.dur?0:Math.sin(u.adim*3)*1.4;
  x.save(); x.translate(u.x,u.y+bob);
  if(u.olum){ x.globalAlpha=Math.max(0,u.olum/.6); x.scale(1+(.6-u.olum)*.6,1+(.6-u.olum)*.6); }
  x.fillStyle="rgba(0,0,0,.32)"; x.beginPath(); x.ellipse(1.5,R*.75-bob,R*.95,R*.38,0,0,7); x.fill();
  if(G.c.deniz) kayikCiz(x,u,R,yon,bob);
  if(b.cls==="sie"){ x.fillStyle="#3a2410"; x.beginPath(); x.arc(-R*.7,R*.55,3.2,0,7); x.arc(R*.7,R*.55,3.2,0,7); x.fill();
    const tg=x.createLinearGradient(-3,0,3,0); tg.addColorStop(0,"#8a6a2a"); tg.addColorStop(.5,"#f0c860"); tg.addColorStop(1,"#8a6a2a"); x.fillStyle=tg; x.fillRect(-3.2,0,6.4,yon*(R+9)); }
  else if(b.cls==="rng"){ x.strokeStyle="#7a4b1c"; x.lineWidth=1.6; x.beginPath(); x.arc(R*.75,yon*R*.3,R*.55,o?Math.PI*1.1:Math.PI*.1,o?Math.PI*1.9:Math.PI*.9); x.stroke(); }
  else { x.strokeStyle="#5a3c1c"; x.lineWidth=1.6; x.beginPath(); x.moveTo(R*.72,-yon*R*.3); x.lineTo(R*.72,yon*(R+7)); x.stroke(); x.fillStyle="#e6e6e6"; x.beginPath(); x.moveTo(R*.72-1.6,yon*(R+7)); x.lineTo(R*.72+1.6,yon*(R+7)); x.lineTo(R*.72,yon*(R+11)); x.fill(); }
  const asker=Math.ceil(Math.max(0,u.can/u.max)*5), renk=o?"#a81c24":G.c.renk;
  if(!G.c.deniz) for(let i=0;i<asker;i++){ const ax=(i-2)*R*.55+Math.sin(u.adim*3+i)*.6, ay=-yon*(R*1.1+(i%2)*R*.38-Math.abs(i-2)*R*.12)+Math.cos(u.adim*3+i)*.5;
    x.fillStyle="rgba(0,0,0,.3)"; x.beginPath(); x.ellipse(ax+1,ay+3,2.6,1.2,0,0,7); x.fill();
    x.fillStyle="#1a1010"; x.beginPath(); x.arc(ax,ay,3.3,0,7); x.fill(); x.fillStyle=renk; x.beginPath(); x.arc(ax,ay,2.7,0,7); x.fill(); x.fillStyle=o?"#f4f0e6":"#3a3a40"; x.beginPath(); x.arc(ax,ay-1.4,1.6,0,7); x.fill();
    x.strokeStyle="#cfcfcf"; x.lineWidth=.6; x.beginPath(); x.moveTo(ax+2,ay); x.lineTo(ax+2,ay+yon*4.5); x.stroke(); }
  x.drawImage(jetonAl(u.tur,u.taraf),-R,-R,R*2,R*2);
  if(u.vurT>0){ x.globalCompositeOperation="lighter"; x.fillStyle="rgba(255,255,255,.45)"; x.beginPath(); x.arc(0,0,R,0,7); x.fill(); x.globalCompositeOperation="source-over"; }
  if(!u.olum&&u.can<u.max){ x.lineWidth=2.4; x.strokeStyle="rgba(0,0,0,.6)"; x.beginPath(); x.arc(0,0,R+2.2,-Math.PI/2,Math.PI*1.5); x.stroke();
    x.strokeStyle=o?"#5fd17a":"#ef5a48"; x.beginPath(); x.arc(0,0,R+2.2,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,u.can/u.max)); x.stroke(); }
  if(o&&G.mehterT>0&&!u.olum){ x.strokeStyle=`rgba(255,200,80,${.5+.3*Math.sin(G.t*10)})`; x.lineWidth=1.5; x.beginPath(); x.arc(0,0,R+4.5,0,7); x.stroke(); }
  if(o&&G.kalkanT>0&&!u.olum){ x.strokeStyle="rgba(150,210,255,.6)"; x.lineWidth=1.2; x.beginPath(); x.arc(0,0,R+6,0,7); x.stroke(); }
  x.restore();
}
function atesCiz(x,y,r,t,i){ // alev ve yükselen duman
  for(let k=0;k<4;k++){ const f=((t*.35+k/4+i*.17)%1), dr=r*(5+f*13); cx.globalAlpha=(1-f)*.34; cx.fillStyle="#2a2422"; cx.beginPath(); cx.arc(x+Math.sin(t*.8+k+i)*4+f*10*r,y-f*46*r,dr,0,7); cx.fill(); }
  cx.globalAlpha=1; cx.globalCompositeOperation="lighter";
  const g=cx.createRadialGradient(x,y-6*r,1,x,y-6*r,20*r); g.addColorStop(0,`rgba(255,140,40,${.3+.08*Math.sin(t*9+i)})`); g.addColorStop(1,"rgba(200,50,0,0)"); cx.fillStyle=g; cx.beginPath(); cx.arc(x,y-6*r,20*r,0,7); cx.fill();
  cx.globalCompositeOperation="source-over"; const al=resimAl("alev.webp");
  if(al.complete&&al.naturalWidth) for(const [dx,b,f] of [[-6,.75,1.7],[5,.85,2.3],[0,1.15,0]]){ const h=24*r*b*(1+.13*Math.sin(t*8+f+i)), w=h*.9*(1+.06*Math.sin(t*11+f)); cx.save(); cx.translate(x+dx*r,y); cx.transform(f>2?-1:1,0,Math.sin(t*5+f+i)*.1,1,0,0); cx.drawImage(al,-w/2,-h*.9,w,h); cx.restore(); }
}
function surCiz(){ // düşman hattı: can azaldıkça yangın büyür
  const S=SAHNE[sahneAdi()], ky=kayma(), oran=Math.max(0,G.dCan/G.dMax), t=G.t, n=Math.min(S.ates.length,Math.floor((1-oran)*(S.ates.length+1)));
  for(let i=0;i<n;i++){ const a=S.ates[i]; atesCiz(a[0]*GB,a[1]*GB-ky,a[2]*(.8+(1-oran)*.5),t,i); }
  S.sancak.forEach((s,i)=>{ cx.save(); cx.translate(s[0]*GB,s[1]*GB-ky); cx.scale(s[2],s[2]); sancak(cx,0,0,G.c.renk,t+i,false); cx.restore(); });
  for(const sx of [70,DW-70]) sancak(cx,sx,G.altY+16,"#a81c24",t+sx,true);
}
function ustCiz(){ // 3D sahnenin üstüne can çubukları ve hasar sayıları
  const S=window.Sahne3D, k=olcek*dpr; cx.setTransform(1,0,0,1,0,0); cx.clearRect(0,0,cv.width,cv.height); cx.setTransform(dpr,0,0,dpr,0,0);
  for(const u of G.birim){ if(u.olum) continue; const [x,y,on]=S.ekran(u.x,u.y,S.boyu(u)); if(!on) continue; const w=30, o=Math.max(0,u.can/u.max);
    cx.fillStyle="rgba(8,5,4,.72)"; cx.fillRect(x-w/2-1,y-1,w+2,5.5); cx.fillStyle=u.taraf===1?"#58d06f":"#f0553f"; cx.fillRect(x-w/2,y,w*o,3.5); cx.fillStyle="rgba(255,255,255,.28)"; cx.fillRect(x-w/2,y,w*o,1.2); }
  cx.font="bold 13px sans-serif"; cx.textAlign="center"; cx.lineWidth=3; cx.strokeStyle="rgba(0,0,0,.75)";
  for(const y of G.yazi){ const [px,py,on]=S.ekran(y.x,y.y+12,3.2+(.7-y.t)*3); if(!on) continue; cx.globalAlpha=Math.min(1,y.t*2); cx.strokeText(y.s,px,py); cx.fillStyle=y.r; cx.fillText(y.s,px,py); } cx.globalAlpha=1;
  if(G.flas>0){ cx.fillStyle=`rgba(230,240,255,${G.flas*1.1})`; cx.fillRect(0,0,cv.width,cv.height); }
}
let u3son=0;
function ciz(){
  if(uc()){ const z=performance.now(), dt=Math.min(.06,(z-u3son)/1000); u3son=z; window.Sahne3D.ciz(G,G.dur?0:dt*G.hiz); ustCiz(); return; }
  if(cv3&&cv3.style.display!=="none") boyutla();
  cx.setTransform(1,0,0,1,0,0); let sx=0,sy=0; if(G.sarsinti>0){sx=rnd(-3,3);sy=rnd(-3,3);}
  cx.drawImage(bg,sx*dpr,sy*dpr); cx.setTransform(dpr*olcek,0,0,dpr*olcek,sx*dpr,sy*dpr);
  const lx=YOLLAR[G.yol]*DW, pg=cx.createLinearGradient(lx-34,0,lx+34,0);
  pg.addColorStop(0,"rgba(232,184,74,0)"); pg.addColorStop(.5,`rgba(232,184,74,${.16+.06*Math.sin(G.t*4)})`); pg.addColorStop(1,"rgba(232,184,74,0)");
  cx.fillStyle=pg; cx.fillRect(lx-34,G.ustY+20,68,G.altY-G.ustY-34);
  cx.fillStyle="rgba(232,184,74,.95)"; cx.beginPath(); cx.moveTo(lx-9,G.altY-14); cx.lineTo(lx+9,G.altY-14); cx.lineTo(lx,G.altY-26); cx.fill();
  for(const p of G.parca) if(p.toz){ cx.globalAlpha=Math.max(0,p.t*1.4); cx.fillStyle=p.c; cx.beginPath(); cx.arc(p.x,p.y,p.r,0,7); cx.fill(); } cx.globalAlpha=1;
  surCiz();
  for(const u of G.birim.slice().sort((a,b)=>a.y-b.y)) birimCiz(cx,u);
  for(const o of G.ok){ if(o.gulle){ cx.fillStyle="#1a1a1a"; cx.beginPath(); cx.arc(o.x,o.y-Math.sin(Math.min(1,o.t*1.6)*Math.PI)*10,2.6,0,7); cx.fill(); continue; }
    cx.save(); cx.translate(o.x,o.y); cx.rotate(o.a||0); cx.strokeStyle="#f5ecd0"; cx.lineWidth=1.2; cx.beginPath(); cx.moveTo(-7,0); cx.lineTo(3,0); cx.stroke(); cx.fillStyle="#bbb"; cx.beginPath(); cx.moveTo(3,-1.5); cx.lineTo(6,0); cx.lineTo(3,1.5); cx.fill(); cx.restore(); }
  for(const p of G.parca){ if(p.toz) continue;
    if(p.simsek){ cx.strokeStyle=`rgba(220,240,255,${p.t*2.5})`; cx.lineWidth=2.5; cx.beginPath(); let yy=p.y-DH, xx=p.x; cx.moveTo(xx,yy); while(yy<p.y){ yy+=rnd(14,28); xx=p.x+rnd(-10,10); cx.lineTo(xx,Math.min(yy,p.y)); } cx.stroke(); cx.fillStyle=`rgba(200,230,255,${p.t})`; cx.beginPath(); cx.arc(p.x,p.y,14,0,7); cx.fill(); continue; }
    if(p.okp){ cx.strokeStyle=`rgba(245,236,208,${Math.min(1,p.t*3)})`; cx.lineWidth=1; cx.beginPath(); cx.moveTo(p.x,p.y); cx.lineTo(p.x-4,p.y-9); cx.stroke(); continue; }
    cx.globalAlpha=Math.min(1,p.t*2.5); cx.fillStyle=p.c; cx.beginPath(); cx.arc(p.x,p.y,p.r,0,7); cx.fill(); }
  cx.globalAlpha=1; cx.font="bold 9px sans-serif"; cx.textAlign="center";
  for(const y of G.yazi){ cx.globalAlpha=Math.min(1,y.t*2); cx.fillStyle="#000"; cx.fillText(y.s,y.x+.6,y.y+.6); cx.fillStyle=y.r; cx.fillText(y.s,y.x,y.y); } cx.globalAlpha=1;
  if(G.mehterT>0){ cx.fillStyle=`rgba(255,180,60,${.05+.03*Math.sin(G.t*8)})`; cx.fillRect(0,0,DW,DH); }
  if(G.flas>0){ cx.fillStyle=`rgba(230,240,255,${G.flas*1.6})`; cx.fillRect(0,0,DW,DH); }
}
function kare(z){ if(!G) return; const dt=Math.min(.05,(z-son)/1000); son=z;
  if(!G.dur&&!G.bitti) for(let i=0;i<G.hiz;i++) guncelle(dt);
  ciz(); if(z-panelSon>110){panelSon=z;panelYenile();} dongu=requestAnimationFrame(kare); }
function bitir(zafer){
  G.bitti=true; olay("bitti",zafer); const son3=uc(); Ses.sfx(zafer?"zafer":"yenilgi");
  const oran=G.pCan/G.pMax, yildiz=zafer?(oran>=.7?3:oran>=.35?2:1):0, ist={olu:G.olu,kayip:G.kayip,oran,sure:G.t};
  setTimeout(()=>{ const c=cfg; cancelAnimationFrame(dongu); G=null; Ses.mod("menu"); c.bitti(zafer,yildiz,ist); },son3?(zafer?3200:1800):1100);
}
// test/simülasyon için
return {kur, ucHazirla, baslat, _g:()=>G, _guncelle:guncelle, _cikar:oyuncuCikar, _guc:gucKullan, _yol:y=>{G.yol=y;}, _ciz:()=>ciz(), _sim:true};
})();
