/* CİHAN HARİTASI — parmakla kaydırılan, yakınlaştırılan siyasi dünya haritası */
"use strict";
const DunyaHarita = (function(){
const W = 4096, H = 2106, RW = 2048;             // zemin resmi ve vilayet ızgarası
let zemin = null, izgara = null, RH = 0, hazir = null;
const resim = s => new Promise((ok,no)=>{ const i = new Image(); i.onload = ()=>ok(i); i.onerror = no; i.src = s; });
function hazirla(){ return hazir || (hazir = Promise.all([resim("img/cihan.jpg"), resim("img/cihan_vilayet.png")]).then(([z,v])=>{ zemin = z; RH = v.height;
  const c = document.createElement("canvas"); c.width = RW; c.height = RH; const x = c.getContext("2d", {willReadFrequently:true}); x.drawImage(v,0,0); const d = x.getImageData(0,0,RW,RH).data;
  izgara = new Uint8Array(RW*RH); for (let i=0;i<izgara.length;i++) izgara[i] = d[i*4]; }).catch(e=>{ hazir = null; throw e; })); }
const rgb = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
const kis = (x,a,b) => Math.max(a, Math.min(b, x));
let sonGorus = null;

function kur(kap, o){
  const iller = Mantik.CIHAN.iller, cv = document.createElement("canvas"), cx = cv.getContext("2d"); cv.className = "cihanCv"; kap.innerHTML = ""; kap.appendChild(cv);
  const ortu = document.createElement("canvas"); ortu.width = RW;
  let gen = 0, yuk = 0, dpr = 1, z = 1, mx = W*.55, my = H*.33, kirli = true, etiket = [], durduruldu = false, anim = null, ilkBoy = true;
  const enAz = () => Math.max(yuk/H, gen/W*1.02), enCok = 3.2;
  function boya(){ // vilayetleri sahibinin rengiyle boya, sınırları çiz
    if (!izgara) return; ortu.height = RH; const x = ortu.getContext("2d"), im = x.createImageData(RW,RH), p = im.data, renk = [null], sah = [null], sv = o.secili;
    for (const v of iller) { const s = o.iller[v.id], D = s && o.devletler[s.sahip]; renk.push(D ? rgb(D.renk) : null); sah.push(D ? D.id : null); }
    for (let y=0,i=0;y<RH;y++) for (let q=0;q<RW;q++,i++) { const n = izgara[i]; if (!n || !renk[n]) continue; const c = renk[n], k = i*4, s = sah[n];
      const sag = izgara[q<RW-1?i+1:i], alt = y<RH-1?izgara[i+RW]:n, sol = izgara[q?i-1:i], us = y?izgara[i-RW]:n;
      const ulke = (sag&&sah[sag]!==s)||(alt&&sah[alt]!==s)||(sol&&sah[sol]!==s)||(us&&sah[us]!==s), ic = sag!==n||alt!==n, sec = sv && s===sv;
      if (sec && (ulke || !sag || !alt || !sol || !us)) { p[k]=255; p[k+1]=236; p[k+2]=170; p[k+3]=255; }
      else if (ulke) { p[k]=c[0]*.35; p[k+1]=c[1]*.35; p[k+2]=c[2]*.35; p[k+3]=235; }
      else { p[k]=c[0]; p[k+1]=c[1]; p[k+2]=c[2]; p[k+3]= sec ? 175 : ic ? 170 : sv ? 88 : 112; } }
    x.putImageData(im,0,0);
    // devlet adlarının yerleri: başkentin çevresindeki toprakların ortası
    const top = {}; for (const v of iller) { const s = o.iller[v.id]; if (s) (top[s.sahip] = top[s.sahip]||[]).push(v); }
    etiket = Object.keys(top).map(d=>{ const D = o.devletler[d], b = Mantik.ILLER[D.baskent] || top[d][0]; // başkente komşu toprakları izle; ad denize ya da başka ülkeye düşmesin
      const l = [top[d].find(v=>v.id===b.id)||top[d][0]]; for (let i=0;i<l.length;i++) for (const v of top[d]) if (!l.includes(v) && Math.abs(v.x-l[i].x)<5 && Math.abs(v.y-l[i].y)<8 && Math.abs(v.x-l[0].x)<13) l.push(v); const g = top[d].reduce((t,v)=>t+v.gelir,0);
      let x = l.reduce((t,v)=>t+v.x,0)/l.length/100*W, y = l.reduce((t,v)=>t+v.y,0)/l.length/100*H; const n = izgara[kis(y/H*RH|0,0,RH-1)*RW+kis(x/W*RW|0,0,RW-1)];
      if (!n || sah[n]!==d) { const m = l.slice().sort((p,q)=>Math.hypot(p.x/100*W-x,p.y/100*H-y)-Math.hypot(q.x/100*W-x,q.y/100*H-y))[0]; x = m.x/100*W; y = m.y/100*H; }
      return {id:d, ad:D.ad.toLocaleUpperCase("tr"), n:top[d].length, g, x, y}; }).sort((a,b)=>(b.id===o.secili)-(a.id===o.secili)||(b.id===o.benim)-(a.id===o.benim)||b.g-a.g);
    kirli = true;
  }
  function sinirla(){ z = kis(z, enAz(), enCok); mx = ((mx%W)+W)%W; const yy = yuk/2/z; my = kis(my, Math.min(yy,H/2), Math.max(H-yy,H/2)); }
  const ekr = (x,y) => { let dx = x-mx; if (dx>W/2) dx -= W; if (dx<-W/2) dx += W; return [gen/2+dx*z, yuk/2+(y-my)*z]; };
  function ciz(t){
    if (durduruldu) return; if (!cv.isConnected) { durduruldu = true; return; } requestAnimationFrame(ciz);
    if (kap.clientWidth !== gen || kap.clientHeight !== yuk) { gen = kap.clientWidth; yuk = kap.clientHeight; if (!gen || !yuk) return; dpr = Math.min(2, devicePixelRatio||1); cv.width = gen*dpr; cv.height = yuk*dpr;
      if (ilkBoy) { ilkBoy = false; if (o.gorus && sonGorus) { [mx,my,z] = sonGorus; } else z = o.z || Math.max(enAz(), gen/1500); } sinirla(); kirli = true; }
    if (anim) { const f = Math.min(1,(t-anim.t)/anim.s), k = f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2; mx = anim.x0+anim.dx*k; my = anim.y0+(anim.y1-anim.y0)*k; z = anim.z0*Math.pow(anim.z1/anim.z0,k); sinirla(); kirli = true; if (f>=1) anim = null; }
    const nabiz = o.hedef && o.hedef.size; if (!zemin || (!kirli && !nabiz) || (!kirli && t-(ciz.s||0)<45)) return; ciz.s = t; kirli = false; tuval(t);
  }
  function tuval(t){ const G = cx; G.setTransform(dpr,0,0,dpr,0,0); G.fillStyle = "#16324a"; G.fillRect(0,0,gen,yuk); G.imageSmoothingQuality = "high";
    for (const k of [-1,0,1]) { const x = gen/2+(k*W-mx)*z, y = yuk/2-my*z; if (x>gen || x+W*z<0) continue; G.drawImage(zemin,x,y,W*z,H*z); if (izgara) G.drawImage(ortu,x,y,W*z,H*z); }
    // yakın mesafe: şehirler; uzak: devlet adları
    const kutu = [], sig = (x,y,w,h) => { for (const b of kutu) if (x<b[0]+b[2]&&x+w>b[0]&&y<b[1]+b[3]&&y+h>b[1]) return false; kutu.push([x,y,w,h]); return true; };
    const sehir = z > .62; G.textAlign = "center"; G.textBaseline = "middle"; G.lineJoin = "round";
    if (sehir || nabizVar()) for (const v of iller) { const s = o.iller[v.id]; if (!s) continue; const [x,y] = ekr(v.x/100*W, v.y/100*H); if (x<-40||x>gen+40||y<-30||y>yuk+30) continue; const D = o.devletler[s.sahip], bas = D.baskent===v.id, hd = o.hedef&&o.hedef.has(v.id), r = kis(3+z*2.2,3.5,8);
      if (hd) { const p = .5+.5*Math.sin(t/240); G.beginPath(); G.arc(x,y,r+4+p*6,0,7); G.strokeStyle = `rgba(255,214,90,${.95-p*.55})`; G.lineWidth = 2.5; G.stroke(); }
      if (!sehir && !hd) continue;
      G.beginPath(); if (bas) { G.moveTo(x-r,y+r*.7); G.lineTo(x-r,y-r*.5); G.lineTo(x-r*.4,y); G.lineTo(x,y-r); G.lineTo(x+r*.4,y); G.lineTo(x+r,y-r*.5); G.lineTo(x+r,y+r*.7); G.closePath(); } else G.arc(x,y,r*.72,0,7);
      G.fillStyle = bas ? "#ffd766" : v.id===o.ilim ? "#fff" : "#f6e9cc"; G.fill(); G.lineWidth = 1.6; G.strokeStyle = v.id===o.ilim ? "#ffcf3f" : "#24140a"; G.stroke(); kutu.push([x-r,y-r,r*2,r*2]); }
    const yazi = (ad,x,y,b,renk,kal) => { G.font = `${kal||700} ${b}px Alegreya,Georgia,serif`; if ("letterSpacing" in G) G.letterSpacing = kal===900 ? (b*.07).toFixed(1)+"px" : "0px"; const w = G.measureText(ad).width; if (x-w/2<4) x = w/2+4; if (x+w/2>gen-4) x = gen-4-w/2; if (!sig(x-w/2-5,y-b*.66,w+10,b*1.32)) return false; G.lineWidth = Math.max(3,b*.26); G.strokeStyle = "rgba(24,12,4,.9)"; G.strokeText(ad,x,y);
      if (kal===900) { const g = G.createLinearGradient(0,y-b*.5,0,y+b*.45); g.addColorStop(0,"#fffdf2"); g.addColorStop(.55,renk); g.addColorStop(1,"#d9a94e"); G.fillStyle = g; } else G.fillStyle = renk; G.fillText(ad,x,y); return true; };
    for (const e of etiket) { const [x,y] = ekr(e.x,e.y); if (x<-10||x>gen+10||y<-10||y>yuk+10) continue; const b = kis((7+Math.sqrt(e.g)*.62)*Math.pow(z/.3,.42), 0, 27); if (b < 10.5 && e.id!==o.secili && e.id!==o.benim) continue;
      const bb = Math.max(b,12); if (!yazi(e.ad, x, y-(sehir?14:0), bb, e.id===o.secili||e.id===o.benim?"#ffe38f":"#fff6df", 900) && sehir) yazi(e.ad, x, y+24, bb*.8, "#fff6df", 900); }
    if (z > .8) for (const v of iller) { const s = o.iller[v.id]; if (!s) continue; const [x,y] = ekr(v.x/100*W, v.y/100*H); if (x<-40||x>gen+40||y<-30||y>yuk+30) continue; yazi(v.ad, x, y+kis(3+z*2.2,3.5,8)+8, kis(9+z*1.6,10,13), "#fbeccb", 700); }
    if (o.gorus) sonGorus = [mx,my,z];
  }
  const nabizVar = () => o.hedef && o.hedef.size;
  function uc(x,y,z1,s){ let dx = x-mx; if (dx>W/2) dx -= W; if (dx<-W/2) dx += W; anim = {t:performance.now(), s:s||650, x0:mx, dx, y0:my, y1:y, z0:z, z1:kis(z1,enAz(),enCok)}; }
  function vilayetBul(px,py){ let x = mx+(px-gen/2)/z, y = my+(py-yuk/2)/z; x = ((x%W)+W)%W;
    // önce yakındaki şehir noktası, sonra toprağın kendisi
    let en = null, ed = 20; if (z>.62) for (const v of iller) { if (!o.iller[v.id]) continue; const [a,b] = ekr(v.x/100*W,v.y/100*H), d = Math.hypot(a-px,b-py); if (d<ed) { ed = d; en = v; } } if (en) return en;
    const ix = x/W*RW|0, iy = y/H*RH|0; for (const r of [0,3,6,10]) for (let a=0;a<(r?8:1);a++) { const n = izgara && izgara[kis(iy+Math.round(Math.sin(a*.785)*r),0,RH-1)*RW+((ix+Math.round(Math.cos(a*.785)*r))%RW+RW)%RW]; if (n) return iller[n-1]; } return null; }
  // dokunma: tek parmak kaydır, iki parmak yakınlaştır
  const par = new Map(); let oy = 0, basT = 0, sonDok = 0, pin = null;
  const yer = e => { const r = cv.getBoundingClientRect(); return [(e.clientX-r.left)*(gen/r.width||1), (e.clientY-r.top)*(yuk/r.height||1)]; };
  cv.addEventListener("pointerdown", e=>{ cv.setPointerCapture&&cv.setPointerCapture(e.pointerId); par.set(e.pointerId, yer(e)); oy = par.size>1 ? 99 : 0; basT = e.timeStamp; anim = null; pin = null; });
  cv.addEventListener("pointermove", e=>{ const p = par.get(e.pointerId); if (!p) return; const n = yer(e);
    if (par.size === 1) { mx -= (n[0]-p[0])/z; my -= (n[1]-p[1])/z; oy += Math.abs(n[0]-p[0])+Math.abs(n[1]-p[1]); par.set(e.pointerId,n); }
    else { par.set(e.pointerId,n); const [a,b] = [...par.values()], ox = (a[0]+b[0])/2, oyy = (a[1]+b[1])/2, u = Math.hypot(a[0]-b[0],a[1]-b[1]); if (pin) { yakin(u/pin[2], ox, oyy); mx -= (ox-pin[0])/z; my -= (oyy-pin[1])/z; } pin = [ox,oyy,u]; }
    sinirla(); kirli = true; });
  const birak = e=>{ const p = par.get(e.pointerId); par.delete(e.pointerId); pin = null; if (e.type!=="pointerup" || !p || par.size || oy > 10 || e.timeStamp-basT > 500) return;
    if (e.timeStamp-sonDok < 300) { sonDok = 0; const x = mx+(p[0]-gen/2)/z, y = my+(p[1]-yuk/2)/z; uc(((x%W)+W)%W, y, z*2, 350); return; } sonDok = e.timeStamp;
    const v = vilayetBul(p[0],p[1]); if (v && o.iller[v.id]) o.sec && o.sec(v.id, o.iller[v.id].sahip); };
  cv.addEventListener("pointerup", birak); cv.addEventListener("pointercancel", birak);
  cv.addEventListener("wheel", e=>{ e.preventDefault(); const p = yer(e); yakin(Math.exp(-e.deltaY*.0016), p[0], p[1]); kirli = true; }, {passive:false});
  function yakin(k, px, py){ const x = mx+(px-gen/2)/z, y = my+(py-yuk/2)/z; z = kis(z*k, enAz(), enCok); mx = x-(px-gen/2)/z; my = y-(py-yuk/2)/z; sinirla(); kirli = true; }
  requestAnimationFrame(ciz);
  const h = {o, boya, guncelle(y){ Object.assign(o,y); boya(); }, ilGit(id,z1,s){ const v = Mantik.ILLER[id]; if (v) { if (s===0) { mx = v.x/100*W; my = v.y/100*H; z = z1||z; if (gen) sinirla(); else ilkBoy = false; kirli = true; } else uc(v.x/100*W, v.y/100*H, z1||Math.max(z,.75), s); } }, git:uc, artir:k=>uc(mx,my,z*k,250),
    simdi(){ if (kap.clientWidth) { gen = kap.clientWidth; yuk = kap.clientHeight; dpr = Math.min(2,devicePixelRatio||1); cv.width = gen*dpr; cv.height = yuk*dpr; if (anim) { mx = anim.x0+anim.dx; my = anim.y1; z = anim.z1; anim = null; } else if (ilkBoy) { ilkBoy = false; z = o.z||Math.max(enAz(),gen/1500); } sinirla(); tuval(0); } }};
  h.hazir = Promise.all([hazirla(), document.fonts ? Promise.all(["700","900"].map(w=>document.fonts.load(w+" 16px Alegreya","AİŞĞı"))).catch(()=>{}) : 0]).then(()=>{ boya(); return h; }); h.hazir.catch(()=>{ kap.insertAdjacentHTML("beforeend", `<p class="bos" style="position:absolute;left:0;right:0;top:40%">Harita yüklenemedi.</p>`); });
  return h;
}
return {kur, hazirla, W, H};
})();
