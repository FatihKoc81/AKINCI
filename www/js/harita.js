/* CİHAN HARİTASI — kabartmalı arazi üstünde vektör kıyılar, devlet sınırları, eğri devlet adları ve kaleler. Her yakınlıkta keskindir. */
"use strict";
const DunyaHarita = (function(){
const W = 4096, H = 2106, RW = 2048, RH = 1053, KW = 1024, KH = 1053;             // harita düzlemi, dokunma ızgarası, arazi karosu
const UST = 77, ALT = -57, S2 = Math.SQRT1_2, gy = e => (1+S2)*Math.tan(e*Math.PI/360), duz = (b,e) => [((b+169+360)%360)/360*W, (gy(UST)-gy(e))/(gy(UST)-gy(ALT))*H];
const SU = {"gol":[[58.3,44.5,59.5,46.3,61.0,46.6,61.4,45.0,60.0,43.8],[103.8,51.5,106.0,52.3,108.5,53.8,109.8,55.7,109.0,55.2,106.5,53.1,104.0,51.8],[31.8,-0.8,33.8,0.2,34.0,-1.5,33.0,-2.6,31.9,-2.2],[29.2,-3.5,29.6,-6.0,31.0,-8.6,30.0,-6.5],[34.0,-9.6,35.0,-11.0,35.0,-14.0,34.4,-12.0],[31.0,60.2,32.8,60.5,32.0,61.6,30.4,61.2],[35.0,61.0,36.3,61.0,35.3,62.6],[-92.0,46.7,-88.0,48.8,-84.6,46.5,-87.5,46.5],[-87.7,42.0,-86.3,41.8,-86.3,43.8,-85.3,45.8,-87.5,45.2],[-82.4,43.2,-81.7,43.4,-80.0,44.6,-82.0,46.0,-84.4,45.7,-83.3,44.5],[-83.2,41.7,-79.0,42.8,-80.5,42.6,-81.5,42.7],[-79.6,43.4,-76.4,43.6,-76.6,44.1,-79.0,43.9],[-99.0,51.0,-96.5,50.5,-98.0,53.8],[-117.0,61.2,-109.5,62.7,-114.0,62.4],[-125.0,65.3,-118.5,66.0,-123.0,66.8],[-85.8,11.9,-84.9,11.3,-85.2,11.2],[14.0,13.8,15.0,13.0,14.4,12.6]],"nehir":[[31.2,31.3,31.0,28.0,32.7,25.5,31.0,21.0,33.8,18.0,32.5,15.5,32.6,10.0,31.5,5.0,32.5,0.0],[36.0,11.8,35.0,11.0,33.5,13.0,32.5,15.6],[29.5,45.2,28.0,45.3,26.0,43.8,22.6,44.0,20.5,44.8,19.0,46.0,19.0,47.8,16.5,48.1,13.0,48.7,9.0,48.0],[47.8,46.0,45.0,48.5,47.0,52.0,49.3,54.0,45.0,56.2,40.0,57.5],[46.8,31.0,44.0,33.0,41.0,34.8,38.5,36.8,39.0,38.8,41.0,39.8],[47.5,31.0,45.3,33.0,43.3,36.0,41.5,37.6],[67.6,24.2,68.5,27.5,71.0,30.0,73.0,33.5,76.0,34.5],[89.0,22.6,87.5,24.6,84.0,25.5,80.0,26.5,78.0,29.5],[92.0,24.0,90.0,26.0,95.0,28.0,91.0,29.3,84.0,29.6],[121.5,31.6,117.0,30.8,113.0,30.0,108.0,30.5,104.0,28.5,100.0,27.0,97.5,32.5],[118.5,37.8,114.0,35.0,110.5,35.0,111.0,40.0,106.5,39.0,103.5,36.0,100.0,35.0],[106.0,10.0,105.5,13.5,104.8,17.5,101.0,20.0,99.0,25.0],[-50.5,0.0,-55.0,-2.3,-60.0,-3.2,-65.0,-3.0,-70.0,-4.0,-75.0,-5.0],[-60.0,-3.2,-62.0,1.0,-67.0,1.5],[12.6,-6.0,16.0,-4.0,18.0,0.0,22.0,2.0,25.0,1.0,26.0,-5.0],[6.0,4.8,6.6,8.0,4.0,11.5,1.0,15.0,-3.0,16.6,-6.0,14.0,-9.0,11.0],[-89.6,29.4,-91.0,33.0,-89.5,37.0,-91.0,41.0,-94.0,46.0],[-89.5,37.0,-84.0,38.5,-80.0,40.5],[-91.0,39.0,-96.0,41.5,-100.0,45.0,-106.0,47.8],[32.3,46.6,34.5,48.5,31.0,50.0,31.0,53.5],[39.3,47.2,42.0,48.7,39.5,51.0,39.0,53.0],[4.2,51.9,6.8,51.0,8.2,49.0,7.7,47.6],[72.5,66.5,67.0,64.0,69.0,61.0,73.0,57.5,78.0,54.0],[82.0,71.0,86.0,66.0,90.0,60.0,92.5,56.0,92.0,52.5],[127.0,72.0,124.0,66.0,129.5,62.5,120.0,60.0,108.0,54.5],[141.0,53.0,136.0,48.8,130.0,48.5,121.0,53.0],[60.0,43.8,62.0,41.5,66.0,37.6,71.0,37.0],[61.0,46.4,66.0,44.5,68.0,41.5,73.0,41.0],[-134.5,69.0,-128.0,65.0,-121.0,61.5],[-62.5,-38.9,-67.0,-39.0],[-58.4,-34.0,-58.0,-30.0,-56.0,-27.0,-52.0,-24.0],[35.5,-18.8,32.0,-16.5,28.0,-17.0,24.0,-17.5],[17.0,-28.6,22.0,-29.0,28.0,-30.0],[139.0,-35.4,142.0,-34.0,146.0,-34.8],[-114.8,31.8,-114.5,35.0,-111.0,37.0,-108.5,40.0]]};
let zemin = null, izgara = null, kiyi = null, yay = null, ilYol = null, ilKutu = null, golYol = null, nehir = null, yer = null, hazir = null, sonGorus = null;
const karo = new Map(), tuv = {};
const resim = s => new Promise((ok,no)=>{ const i = new Image(); i.onload = ()=>ok(i); i.onerror = no; i.src = s; });
const al = (s,t) => fetch(s).then(r=>{ if (!r.ok) throw new Error(s); return r[t](); });
const kis = (x,a,b) => Math.max(a, Math.min(b, x));
const tuval_ = (ad,w,h) => { const c = tuv[ad] || (tuv[ad] = document.createElement("canvas")); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext("2d"); x.setTransform(1,0,0,1,0,0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.shadowBlur = 0; x.shadowColor = "transparent"; x.clearRect(0,0,w,h); return [c,x]; };

function hazirla(){ return hazir || (hazir = Promise.all([resim("img/cihan.jpg"), resim("img/cihan_vilayet.png"), al("img/cihan_sinir.json","json"), al("vendor/kiyi.bin","arrayBuffer")]).then(([z,v,s,b])=>{
  // kıyılar: üç ayrıntı düzeyi
  const I = new Int32Array(b); let i = 1; kiyi = Array.from({length:I[0]}, ()=>{ const n = I[i++], boy = I.slice(i, i+=n); return Array.from(boy, l=>{ const p = new Float32Array(l*2); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for (let k=0;k<l*2;k+=2) { const x = p[k] = I[i++]/16, y = p[k+1] = I[i++]/16; if (x<x0) x0=x; if (x>x1) x1=x; if (y<y0) y0=y; if (y>y1) y1=y; } return {p,x0,y0,x1,y1}; }); });
  // sınır yayları (köşeleri yumuşatılır) ve vilayet alanları
  yay = s.yay.map(a=>{ let x = 0, y = 0; const q = []; for (let k=2;k<a.length;k+=2) q.push([(x+=a[k])/8, (y+=a[k+1])/8]); const r = [q[0]]; for (let k=0;k<q.length-1;k++) { const [ax,ay] = q[k], [bx,by] = q[k+1]; if (k) r.push([ax*.75+bx*.25, ay*.75+by*.25]); if (k<q.length-2) r.push([ax*.25+bx*.75, ay*.25+by*.75]); } r.push(q[q.length-1]);
    const Y = new Path2D(); r.forEach((n,k)=>k?Y.lineTo(n[0],n[1]):Y.moveTo(n[0],n[1])); return {l:a[0], r:a[1], n:r, Y}; });
  ilKutu = [null]; ilYol = [null].concat(s.halka.map(hs=>{ const Y = new Path2D(), K = [1e9,1e9,-1e9,-1e9]; ilKutu.push(K); for (const h of hs) { let ilk = true; for (const k of h) { const n = k>=0 ? yay[k].n : yay[~k].n, m = n.length; for (let j=0;j<m;j++) { const t = k>=0 ? n[j] : n[m-1-j]; if (t[0]<K[0]) K[0] = t[0]; if (t[1]<K[1]) K[1] = t[1]; if (t[0]>K[2]) K[2] = t[0]; if (t[1]>K[3]) K[3] = t[1]; if (ilk) { Y.moveTo(t[0],t[1]); ilk = false; } else Y.lineTo(t[0],t[1]); } } Y.closePath(); } return Y; }));
  const egri = (G,p,kapa) => { const n = p.length; if (kapa) { G.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2); for (let k=0;k<n;k++) { const a = p[k], c = p[(k+1)%n]; G.quadraticCurveTo(a[0],a[1],(a[0]+c[0])/2,(a[1]+c[1])/2); } G.closePath(); } else { G.moveTo(p[0][0],p[0][1]); for (let k=1;k<n-1;k++) G.quadraticCurveTo(p[k][0],p[k][1],(p[k][0]+p[k+1][0])/2,(p[k][1]+p[k+1][1])/2); G.lineTo(p[n-1][0],p[n-1][1]); } };
  const cift = l => { const r = []; for (let k=0;k<l.length;k+=2) r.push(duz(l[k],l[k+1])); return r; };
  golYol = new Path2D(); SU.gol.forEach(l=>egri(golYol, cift(l), true));
  // nehirler: kaynağa doğru incelen, hafif kıvrımlı
  let t = 7; const rs = () => (t = (t*16807)%2147483647)/2147483647; nehir = SU.nehir.map(l=>{ let p = cift(l); for (let a=0;a<3;a++) { const q = [p[0]]; for (let k=0;k<p.length-1;k++) { const [x,y] = p[k], [u,w] = p[k+1], L = Math.hypot(u-x,w-y)||1, s_ = (rs()+rs()-1)*.2*L; q.push([(x+u)/2-(w-y)/L*s_, (y+w)/2+(u-x)/L*s_], p[k+1]); } p = q; }
    const b_ = [], ad = Math.ceil(p.length/4); for (let k=0;k<4;k++) { const d = p.slice(k*ad, (k+1)*ad+1); if (d.length>1) { const Y = new Path2D(); egri(Y,d); b_.push(Y); } } return b_; });
  // dokunma ızgarası: yalnız kara
  const c = document.createElement("canvas"); c.width = RW; c.height = RH; const x = c.getContext("2d", {willReadFrequently:true}); x.imageSmoothingEnabled = false; x.drawImage(v,0,0); const d = x.getImageData(0,0,RW,RH).data; izgara = new Uint8Array(RW*RH); for (let k=0;k<izgara.length;k++) izgara[k] = d[k*4];
  x.clearRect(0,0,RW,RH); x.setTransform(.5,0,0,.5,0,0); x.fillStyle = "#fff"; karaYol(x, 1, [-50,-50,W+50,H+50]); x.fill("evenodd"); x.globalCompositeOperation = "destination-out"; x.fill(golYol); const m = x.getImageData(0,0,RW,RH).data; const kara = new Uint8Array(RW*RH); for (let k=0;k<kara.length;k++) { kara[k] = m[k*4+3]>110?1:0; if (!kara[k]) izgara[k] = 0; }
  // şehirler: kıyıda denize düşen nokta en yakın karaya çekilir
  yer = {}; for (const v_ of Mantik.CIHAN.iller) { let X = v_.x/100*W, Y = v_.y/100*H, gx = X/2|0, gy_ = Y/2|0; if (!kara[gy_*RW+gx]) { let en = 1e9, bul = null; for (let r=-16;r<=16;r++) for (let q=-16;q<=16;q++) { const u = r*r+q*q; if (u<en && gy_+r>=0 && gy_+r<RH && kara[(gy_+r)*RW+(gx+q+RW)%RW]) { en = u; bul = [gx+q, gy_+r]; } } if (bul) { X = bul[0]*2+1; Y = bul[1]*2+1; } } yer[v_.id] = [X,Y]; }
  zemin = z; }).catch(e=>{ hazir = null; throw e; })); }

/* görünen kıyı yolunu kurar; büyük halkalar pencereye göre kırpılır ki uzun kıyılar telefonu yormasın */
let kA = new Float32Array(1<<18), kB = new Float32Array(1<<18);
function kirp(p, r){ let a = p, n = p.length/2; for (let k=0;k<4;k++) { if (kA.length < n*4+16) { kA = new Float32Array(n*6+64); if (a===kB) a = kB.slice(); kB = new Float32Array(n*6+64); } const o = a===kA ? kB : kA, e = k%2, S = r[k], art = k<2; let m = 0; if (!n) return [a,0];
    let px = a[n*2-2], py = a[n*2-1], pi = art ? (e?py:px)>=S : (e?py:px)<=S;
    for (let i=0;i<n;i++) { const x = a[i*2], y = a[i*2+1], ic = art ? (e?y:x)>=S : (e?y:x)<=S; if (ic!==pi) { const t = e ? (S-py)/(y-py) : (S-px)/(x-px); o[m++] = px+(x-px)*t; o[m++] = py+(y-py)*t; } if (ic) { o[m++] = x; o[m++] = y; } px = x; py = y; pi = ic; } a = o; n = m/2; } return [a,n]; }
function karaYol(G, duzey, r){ G.beginPath(); for (const h of kiyi[duzey]) for (let k=-1;k<2;k++) { const s = k*W; if (h.x1+s<r[0]||h.x0+s>r[2]||h.y1<r[1]||h.y0>r[3]) continue; let p = h.p, n = p.length/2;
    if (n > 60 && (h.x0+s<r[0]||h.x1+s>r[2]||h.y0<r[1]||h.y1>r[3])) [p,n] = kirp(p, [r[0]-s,r[1],r[2]-s,r[3]]); if (n<3) continue; G.moveTo(p[0]+s,p[1]); for (let i=1;i<n;i++) G.lineTo(p[i*2]+s,p[i*2+1]); G.closePath(); } }

/* devlet rengi: haritada canlı ama gözü yormayan bir ton */
const TON = {}; function ton(h){ if (TON[h]) return TON[h]; let r = parseInt(h.slice(1,3),16)/255, g = parseInt(h.slice(3,5),16)/255, b = parseInt(h.slice(5,7),16)/255; const M_ = Math.max(r,g,b), m = Math.min(r,g,b), d = M_-m; let H_ = 0, L = (M_+m)/2, S = d ? d/(1-Math.abs(2*L-1)) : 0; if (d) H_ = M_===r ? ((g-b)/d+6)%6 : M_===g ? (b-r)/d+2 : (r-g)/d+4;
  H_ *= 60; S = d<.06 ? .08 : kis(S*.95,.34,.72); L = kis(.36+L*.5,.5,.74); return TON[h] = {ac:`hsl(${H_|0},${S*100|0}%,${L*100|0}%)`, koyu:`hsl(${H_|0},${Math.min(80,S*115)|0}%,${L*52|0}%)`}; }

/* haritanın bir dikdörtgenini istenen ölçekte çizer */
function katman(G, w, h, sc, x0, y0, o, yolu, dpr, genel, iste){
  const r = [x0-30/sc*dpr, y0-30/sc*dpr, x0+w/sc+30/sc*dpr, y0+h/sc+30/sc*dpr], dz = sc<.8 ? 0 : sc<2.6 ? 1 : 2, T_ = (X,k)=>X.setTransform(sc,0,0,sc,(k*W-x0)*sc,-y0*sc), kat = [-1,0,1].filter(k=>k*W<r[2]&&(k+1)*W>r[0]), px = dpr/sc;
  // deniz
  const dg = G.createLinearGradient(0,-y0*sc,0,(H-y0)*sc); dg.addColorStop(0,"#6f93a3"); dg.addColorStop(.16,"#2f6078"); dg.addColorStop(.45,"#1c4d68"); dg.addColorStop(.75,"#1a4560"); dg.addColorStop(1,"#2a5468"); G.setTransform(1,0,0,1,0,0); G.fillStyle = dg; G.fillRect(0,0,w,h);
  T_(G,0); G.lineJoin = "round"; karaYol(G, Math.min(dz,1), r); const s_ = genel ? .55 : 1; for (const [k,a] of [[34,.07],[21,.09],[11,.13],[5,.2]]) { G.lineWidth = k*s_*px; G.strokeStyle = `rgba(142,206,212,${a})`; G.stroke(); }
  // kara: arazi × devlet renkleri
  const [tc,T] = tuval_(genel?"gt":"t",w,h), [cc,C] = tuval_(genel?"gc":"c",w,h); T.imageSmoothingQuality = "high";
  for (const k of kat) { T_(T,k); T.drawImage(zemin,0,0,W,H); if (sc > 1.1 && iste) for (let ky=0;ky<4;ky++) for (let kx=0;kx<8;kx++) { const a = kx*512, b = ky*526.5; if (a+k*W+512<r[0]||a+k*W>r[2]||b+526.5<r[1]||b>r[3]) continue; const ad = kx+"_"+ky; let K = karo.get(ad); if (!K) { karo.set(ad, K = {}); resim("img/zemin/"+ad+".webp").then(i=>{ K.i = i; iste(); }).catch(()=>karo.delete(ad)); } if (K.i) T.drawImage(K.i, a-.25, b-.25, 512.5, 527); } }
  C.setTransform(1,0,0,1,0,0); C.fillStyle = "#e9e0c6"; C.fillRect(0,0,w,h);
  for (const k of kat) { T_(C,k); C.lineJoin = "round"; for (const id in yolu) { const D = o.devletler[id], t = ton(D.renk), q = o.kutu[id]; if (q[2]+k*W<r[0]||q[0]+k*W>r[2]||q[3]<r[1]||q[1]>r[3]) continue; C.fillStyle = C.strokeStyle = t.ac; C.lineWidth = 1.2/sc; C.fill(yolu[id]); C.stroke(yolu[id]);
      C.save(); C.clip(yolu[id]); C.strokeStyle = t.koyu; for (const [g,a] of genel ? [[9,.3]] : [[22,.14],[12,.2],[5.5,.34]]) { C.globalAlpha = a; C.lineWidth = g*px; C.stroke(yolu[id]); } C.restore(); } }
  T.setTransform(1,0,0,1,0,0); T.globalCompositeOperation = "multiply"; T.drawImage(cc,0,0); T.globalCompositeOperation = "source-over";
  for (const k of kat) { T_(T,k); T.lineCap = T.lineJoin = "round"; if (!genel) { T.strokeStyle = "rgba(38,92,120,.62)"; for (const n of nehir) n.forEach((Y,i)=>{ T.lineWidth = (2.6-i*.55)*px*kis(sc/dpr*1.4,.45,1.25); T.stroke(Y); }); }
    if (sc/dpr > .42) { T.setLineDash([3.2*px,3.4*px]); T.strokeStyle = "rgba(38,20,10,.42)"; T.lineWidth = 1*px; for (const a of yay) if (a.l && a.r && o.sah[a.l]===o.sah[a.r]) T.stroke(a.Y); T.setLineDash([]); }
    T.strokeStyle = "rgba(250,232,190,.35)"; T.lineWidth = 3.2*px*s_; const S = yay.filter(a=>o.sah[a.l]!==o.sah[a.r]); if (!genel) for (const a of S) T.stroke(a.Y); T.strokeStyle = "rgba(34,14,8,.9)"; T.lineWidth = 1.7*px*s_; for (const a of S) T.stroke(a.Y); }
  T_(T,0); T.globalCompositeOperation = "destination-in"; karaYol(T, dz, r); T.fill("evenodd"); T.globalCompositeOperation = "destination-out"; for (const k of kat) { T_(T,k); T.fill(golYol); } T.globalCompositeOperation = "source-over";
  G.setTransform(1,0,0,1,0,0); if (!genel) { G.shadowColor = "rgba(4,16,26,.75)"; G.shadowBlur = 7*dpr; G.shadowOffsetX = 2*dpr; G.shadowOffsetY = 3*dpr; } G.drawImage(tc,0,0); G.shadowColor = "transparent"; G.shadowBlur = G.shadowOffsetX = G.shadowOffsetY = 0;
  T_(G,0); G.strokeStyle = "rgba(30,18,10,.9)"; G.lineWidth = 1.5*px*s_; karaYol(G, dz, r); G.stroke(); for (const k of kat) { T_(G,k); G.lineWidth = .9*px*s_; G.strokeStyle = "rgba(30,40,48,.7)"; G.stroke(golYol); }
  // seçili devlet öne çıkar
  if (o.secili && yolu[o.secili]) { C.setTransform(1,0,0,1,0,0); C.clearRect(0,0,w,h); for (const k of kat) { T_(C,k); C.fillStyle = "#000"; C.fill(yolu[o.secili]); } C.setTransform(1,0,0,1,0,0); C.globalCompositeOperation = "source-in"; C.drawImage(tc,0,0); C.globalCompositeOperation = "source-over";
    G.setTransform(1,0,0,1,0,0); G.fillStyle = `rgba(10,8,14,${o.benim?.16:.34})`; G.fillRect(0,0,w,h); G.shadowColor = "#ffd76a"; G.shadowBlur = (genel?3:9)*dpr; G.drawImage(cc,0,0); G.drawImage(cc,0,0); G.shadowBlur = 0; G.shadowColor = "transparent"; }
}

/* küçük kale: taş surlar, devlet renginde külahlar, başkentte sancak */
const KALE = new Map();
function kaleResmi(s, renk, bas){ const ad = renk+(bas?1:0)+s; let c = KALE.get(ad); if (c) return c; if (KALE.size>400) KALE.clear(); c = document.createElement("canvas"); c.width = c.height = Math.ceil(s*1.5); const G = c.getContext("2d"); G.scale(s,s); G.translate(.75,1.12); G.lineJoin = "round";
  G.fillStyle = "rgba(10,5,0,.42)"; G.beginPath(); G.ellipse(.03,.02,.56,.17,0,0,7); G.fill();
  const tas = (x,w,h,k) => { const g = G.createLinearGradient(x,0,x+w,0); g.addColorStop(0,"#fff3d6"); g.addColorStop(.45,"#dcc79c"); g.addColorStop(1,"#8d7450"); G.fillStyle = g; G.strokeStyle = "#2a180c"; G.lineWidth = .045; G.beginPath(); G.moveTo(x,0); G.lineTo(x,-h); const n = k||3, a = w/(n*2-1); for (let i=0;i<n;i++) { G.lineTo(x+a*i*2,-h-.08); G.lineTo(x+a*(i*2+1),-h-.08); if (i<n-1) { G.lineTo(x+a*(i*2+1),-h); G.lineTo(x+a*(i*2+2),-h); } } G.lineTo(x+w,-h); G.lineTo(x+w,0); G.closePath(); G.fill(); G.stroke(); };
  const kulah = (x,w,y,h) => { const g = G.createLinearGradient(x,0,x+w,0); g.addColorStop(0,renk); g.addColorStop(1,"#1c0d08"); G.fillStyle = renk; G.beginPath(); G.moveTo(x-.05,y); G.lineTo(x+w/2,y-h); G.lineTo(x+w+.05,y); G.closePath(); G.fill(); G.fillStyle = g; G.globalAlpha = .55; G.fill(); G.globalAlpha = 1; G.stroke(); };
  if (bas) { tas(-.17,.34,.66,3); kulah(-.17,.34,-.72,.26); G.beginPath(); G.moveTo(0,-.97); G.lineTo(0,-1.1); G.stroke(); G.fillStyle = "#ffcf3f"; G.beginPath(); G.moveTo(0,-1.1); G.lineTo(.2,-1.04); G.lineTo(0,-.97); G.closePath(); G.fill(); G.stroke(); }
  tas(-.4,.8,.3,6); tas(-.52,.24,.44,2); tas(.28,.24,.44,2); if (bas) { kulah(-.52,.24,-.5,.2); kulah(.28,.24,-.5,.2); }
  G.fillStyle = "#3a2010"; G.beginPath(); G.moveTo(-.09,0); G.lineTo(-.09,-.12); G.arc(0,-.12,.09,Math.PI,0); G.lineTo(.09,0); G.closePath(); G.fill(); if (!bas) { G.fillStyle = renk; G.fillRect(-.055,-.3,.11,.1); }
  KALE.set(ad, c); return c; }

/* devlet adını toprağın içine sığdırır: eksen boyunca hafif eğri, gerekirse iki satır */
const OL = document.createElement("canvas").getContext("2d"); const olc = ad => { OL.font = "900 100px Alegreya,Georgia,serif"; return OL.measureText(ad).width/100 + ad.length*.05; };
function adlar(o, mx, my, z, gen, yuk, bos){
  const x0 = mx-gen/2/z+6/z, y0 = my-yuk/2/z+(bos[0]+6)/z, x1 = mx+gen/2/z-6/z, y1 = my+yuk/2/z-(bos[1]+6)/z, ad = Math.max(2, Math.sqrt((x1-x0)*(y1-y0)/42000)), nx = Math.floor((x1-x0)/ad), ny = Math.floor((y1-y0)/ad), out = []; if (nx<4||ny<4) return out;
  const say = {}, ters = [null]; const g = new Int16Array(nx*ny); for (let j=0;j<ny;j++) { const Y = (y0+(j+.5)*ad)/2|0; if (Y<0||Y>=RH) continue; for (let i=0;i<nx;i++) { const X = (((x0+(i+.5)*ad)%W+W)%W)/2|0, n = izgara[Y*RW+X]; if (!n) continue; const s = o.sah[n]; if (!s) continue; g[j*nx+i] = say[s] || (say[s] = ters.push(s)-1); } }
  const gor = new Uint8Array(nx*ny), st = [], par = {}; for (let k=0;k<g.length;k++) { if (!g[k]||gor[k]) continue; const s = g[k], c = []; st.push(k); gor[k] = 1; while (st.length) { const q = st.pop(), i = q%nx; c.push(q); if (i&&g[q-1]===s&&!gor[q-1]) { gor[q-1]=1; st.push(q-1); } if (i<nx-1&&g[q+1]===s&&!gor[q+1]) { gor[q+1]=1; st.push(q+1); } if (q>=nx&&g[q-nx]===s&&!gor[q-nx]) { gor[q-nx]=1; st.push(q-nx); } if (q<g.length-nx&&g[q+nx]===s&&!gor[q+nx]) { gor[q+nx]=1; st.push(q+nx); } } if (!par[s]||par[s].length<c.length) par[s] = c; }
  const icinde = (x,y,s) => { const i = Math.floor((x-x0)/ad), j = Math.floor((y-y0)/ad); return i>=0&&j>=0&&i<nx&&j<ny&&g[j*nx+i]===s; };
  for (const s in par) { const c = par[s], D = o.devletler[ters[s]], yaz = D.ad.toLocaleUpperCase("tr"), sec = D.id===o.secili||D.id===o.benim; if (c.length*ad*ad*z*z < 260) continue;
    let ox=0, oy=0; for (const q of c) { ox += q%nx; oy += q/nx|0; } ox /= c.length; oy /= c.length; let a=0,b=0,d=0; for (const q of c) { const u = q%nx-ox, v = (q/nx|0)-oy; a += u*u; b += u*v; d += v*v; } let th = .5*Math.atan2(2*b,a-d); if (Math.abs(th)>1.05) th = 0;
    const kel = yaz.split(/\s+/), tek = olc(yaz); let en = null;
    const dene = (aci, satir) => { const ge = Math.max(...satir.map(olc)), kc = Math.cos(aci), ks = Math.sin(aci), bin = {}; for (const q of c) { const u = q%nx-ox, v = (q/nx|0)-oy, U = Math.round(u*kc+v*ks), V = -u*ks+v*kc, B = bin[U]||(bin[U] = [0,0]); B[0]++; B[1] += V; } const us = Object.keys(bin).map(Number).sort((p,q)=>p-q);
      for (let f = 30; f >= 7.9; f *= .91) { if (en && f <= en.f*(satir.length>1?1.22:1.0)) return; const gen_ = ge*f/z/ad, kal = f*(satir.length*1.05)/z/ad; let best = null; for (let m0 = us[0]; m0+gen_ <= us[us.length-1]+1; m0 += Math.max(1,gen_/10)) { let ok = true, n = 0; const p = []; for (let k=Math.floor(m0); k<=m0+gen_; k++) { const B = bin[k]; if (!B || B[0] < kal) { ok = false; break; } p.push([k,B[1]/B[0]]); n += B[0]; } if (!ok || p.length<1) continue; const or = m0+gen_/2, puan = n/p.length/kal - Math.abs(or)/(gen_+4)*1.2; if (!best || puan>best.puan) best = {puan, or, p}; }
        if (!best) continue; // yay: ortalamalara en yakın hafif eğri
        let S0=0,S1=0,S2_=0,S3=0,S4=0,T0=0,T1=0,T2=0; for (const [k,v] of best.p) { const u = k-best.or; S0++; S1+=u; S2_+=u*u; S3+=u*u*u; S4+=u*u*u*u; T0+=v; T1+=v*u; T2+=v*u*u; } let A2=0, A1 = 0, A0 = T0/S0; if (satir.length===1 && best.p.length>4) { const dt = S4*(S2_*S0-S1*S1)-S3*(S3*S0-S1*S2_)+S2_*(S3*S1-S2_*S2_); if (Math.abs(dt)>1e-6) { A2 = (T2*(S2_*S0-S1*S1)-S3*(T1*S0-T0*S1)+S2_*(T1*S1-T0*S2_))/dt; A1 = (S4*(T1*S0-T0*S1)-T2*(S3*S0-S1*S2_)+S2_*(S3*T0-S2_*T1))/dt; A0 = (S4*(S2_*T0-S1*T1)-S3*(S3*T0-T1*S2_)+T2*(S3*S1-S2_*S2_))/dt; } const sn = .16/Math.max(1,gen_/2)*2; A2 = kis(A2,-sn*.5,sn*.5); A1 = kis(A1,-.25,.25); }
        const ix = x0+(ox+.5+best.or*kc-A0*ks)*ad, iy = y0+(oy+.5+best.or*ks+A0*kc)*ad, nok = u=>{ const v = A2/ad*u*u+A1*u; return [ix+u*kc-v*ks, iy+u*ks+v*kc]; }; let ic = 0, tp = 0; for (let k=0;k<=10;k++) { const [X,Y] = nok((k/10-.5)*ge*f/z); for (const e of [-.36,.36]) { tp++; if (icinde(X-ks*e*f*satir.length/z, Y+kc*e*f*satir.length/z, +s)) ic++; } } if (ic/tp < .86 || !icinde(ix,iy,+s)) continue;
        en = {id:D.id, satir, f, z, x:ix, y:iy, aci, a2:A2/ad, a1:A1, ge, sec}; return; } };
    dene(th, [yaz]); if (Math.abs(th)>.12) dene(0, [yaz]); if (Math.abs(th)>.5) dene(th*.5,[yaz]);
    if (kel.length>1) { let iyi = null; for (let k=1;k<kel.length;k++) { const l = [kel.slice(0,k).join(" "),kel.slice(k).join(" ")], m = Math.max(...l.map(olc)); if (!iyi||m<iyi.m) iyi = {l,m}; } if (iyi.m < tek*.8) dene(0, iyi.l); }
    // sığmıyorsa kısa adı: "Mali İmparatorluğu" → "Mali", "Karamanoğulları" → "Karaman"
    const kis_ = yaz.replace(/ (İMPARATORLUĞU|KRALLIĞI|SULTANLIĞI|HANLIĞI|HANEDANI|ŞERİFLİĞİ|ÇARLIĞI|BEYLİĞİ|BİRLİĞİ|ŞÖVALYELERİ|RESULÎLERİ|PRENSLİĞİ|KNEZLİĞİ|DEVLETİ|DESPOTLUĞU|DÜKALIĞI|CUMHURİYETİ|HALKI)$/,"").replace(/OĞULLARI$/,""); if (kis_!==yaz && (!en || en.f<12.5)) { const e1 = en; en = null; dene(th,[kis_]); dene(0,[kis_]); if (e1 && (!en || en.f<e1.f*1.35)) en = e1; }
    if (!en) for (const a of [.35,-.35,.7,-.7,1.05,-1.05]) { dene(a,[kis_]); if (en) break; } if (!en && kis_.includes("-")) { const l = kis_.split("-"); dene(0,[l[0]+"-",l.slice(1).join("-")]); }
    if (en) out.push(en); else if (sec) { let k = c[0], ek = 1e9; for (const q of c) { const u = (q%nx-ox)**2+((q/nx|0)-oy)**2; if (u<ek) { ek = u; k = q; } } out.push({id:D.id, satir:[yaz], f:12, z, x:x0+(k%nx+.5)*ad, y:y0+((k/nx|0)+.5)*ad, aci:0, a2:0, a1:0, ge:tek, sec, dis:1}); } }
  return out.sort((p,q)=>q.sec-p.sec||q.f-p.f); }

function kur(kap, o){
  const iller = Mantik.CIHAN.iller, cv = document.createElement("canvas"), cx = cv.getContext("2d"); cv.className = "cihanCv"; kap.querySelectorAll(".cihanCv").forEach(e=>e.remove()); kap.prepend(cv);
  let gen = 0, yuk = 0, dpr = 1, z = 1, mx = W*.55, my = H*.33, kirli = true, etiket = [], durduruldu = false, anim = null, ilkBoy = true, yolu = null, genel = null, on = null, sonHar = 0, onEski = true, sah = [null], oz = null;
  const bos = o.bosluk || [0,0], enAz = () => Math.max(yuk/H, gen/W*1.02), enCok = 2.6;
  function boya(){ if (!zemin) return; sah = [null]; const y = {}, q = {}; iller.forEach((v,i)=>{ const s = o.iller[v.id], D = s && o.devletler[s.sahip]; sah.push(D ? D.id : null); if (D) { (y[D.id] = y[D.id]||new Path2D()).addPath(ilYol[i+1]); const a = ilKutu[i+1], b = q[D.id] = q[D.id]||[1e9,1e9,-1e9,-1e9]; b[0] = Math.min(b[0],a[0]); b[1] = Math.min(b[1],a[1]); b[2] = Math.max(b[2],a[2]); b[3] = Math.max(b[3],a[3]); } }); yolu = y; oz = Object.assign(Object.create(o), {sah, kutu:q, secili:o.secili, benim:o.benim, devletler:o.devletler});
    const gw = Math.min(2560, 1536*(window.devicePixelRatio>1.5?1.6667:1))|0, gh = Math.round(gw*H/W), c = genel || document.createElement("canvas"); c.width = gw; c.height = gh; katman(c.getContext("2d"), gw, gh, gw/W, 0, 0, oz, yolu, 1.6, true); genel = c; onEski = true; kirli = true; }
  function sinirla(){ z = kis(z, enAz(), enCok); mx = ((mx%W)+W)%W; const yy = yuk/2/z; my = kis(my, Math.min(yy,H/2), Math.max(H-yy,H/2)); }
  const ekr = (x,y) => { let dx = x-mx; if (dx>W/2) dx -= W; if (dx<-W/2) dx += W; return [gen/2+dx*z, yuk/2+(y-my)*z]; };
  function boyut(){ gen = kap.clientWidth; yuk = kap.clientHeight; if (!gen||!yuk) return false; dpr = Math.min(3, window.devicePixelRatio||1); cv.width = Math.round(gen*dpr); cv.height = Math.round(yuk*dpr); if (ilkBoy) { ilkBoy = false; if (o.gorus && sonGorus) { [mx,my,z] = sonGorus; } else z = o.z || Math.max(enAz(), gen/1500); } onEski = true; sinirla(); kirli = true; return true; }
  // görünen yeri tam çözünürlükte hazırla (kenar payıyla)
  function onHazirla(){ const pay = 1.24, w = Math.round(gen*dpr*pay), h = Math.round(yuk*dpr*pay), sc = z*dpr, x0 = mx-w/2/sc, y0 = my-h/2/sc, c = tuv.on || (tuv.on = document.createElement("canvas")); if (c.width!==w||c.height!==h) { c.width = w; c.height = h; } katman(c.getContext("2d"), w, h, sc, x0, y0, oz, yolu, dpr, false, ()=>{ onEski = true; kirli = true; }); on = {c, sc, mx, my, w, h, sahip:h_}; onEski = false;
    const yeni = adlar(oz, mx, my, z, gen, yuk, bos), eski = Object.fromEntries(etiket.map(e=>[e.id,e])); etiket = yeni.map(e=>{ const k = eski[e.id]; if (!k || k.dis || Math.abs(Math.log(k.z/z))>.18 || k.f<e.f*.8) return e; const [x,y] = ekr(k.x,k.y), y_ = k.ge*k.f*z/k.z/2; return sah[izgara[(kis(k.y,0,H-1)/2|0)*RW+((k.x%W+W)%W/2|0)]]===k.id && x-y_>4 && x+y_<gen-4 && y>bos[0]+14 && y<yuk-bos[1]-14 ? k : e; }); }
  const icerde = () => { if (!on||on.sahip!==h_) return false; let dx = mx-on.mx; if (dx>W/2) dx -= W; if (dx<-W/2) dx += W; return Math.abs(dx)*on.sc+gen*dpr*on.sc/(z*dpr)/2 <= on.w/2+1 && Math.abs(my-on.my)*on.sc+yuk*dpr*on.sc/(z*dpr)/2 <= on.h/2+1; };
  function ciz(t){
    if (durduruldu) return; if (!cv.isConnected) { durduruldu = true; return; } requestAnimationFrame(ciz); if (document.hidden) return;
    if (kap.clientWidth !== gen || kap.clientHeight !== yuk) { if (!boyut()) return; }
    if (anim) { const f = Math.min(1,(t-anim.t)/anim.s), k = f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2; mx = anim.x0+anim.dx*k; my = anim.y0+(anim.y1-anim.y0)*k; z = anim.z0*Math.pow(anim.z1/anim.z0,k); sinirla(); kirli = true; if (f>=1) { anim = null; sonHar = 0; } }
    if (!zemin || !genel) return; const nabiz = nabizVar() || o.ilim;
    if (!anim && !par.size && t-sonHar > 90 && (onEski || !icerde() || Math.abs(on.sc/(z*dpr)-1) > .004)) { onHazirla(); kirli = true; }
    if (!kirli && (!nabiz || t-(ciz.s||0)<70)) return; ciz.s = t;
    // dururken resim bir kez saklanır, yalnız iğne ve hedef halkaları yeniden çizilir
    if (kirli) { kirli = false; saklı = false; tuval(); } else if (saklı) { cx.setTransform(1,0,0,1,0,0); cx.drawImage(dur,0,0); } else { tuval(); if (dur.width!==cv.width||dur.height!==cv.height) { dur.width = cv.width; dur.height = cv.height; } dur.getContext("2d").drawImage(cv,0,0); saklı = true; } vurgu(t); }
  let saklı = false, vur = []; const dur = document.createElement("canvas");
  function vurgu(t){ const G = cx; G.setTransform(dpr,0,0,dpr,0,0); for (const [x,y,b,bas,ben,hd] of vur) {
      if (hd) { const p = .5+.5*Math.sin(t/260); G.beginPath(); G.ellipse(x,y,b*.72+p*7,(b*.72+p*7)*.6,0,0,7); G.strokeStyle = `rgba(255,92,60,${.95-p*.6})`; G.lineWidth = 2.6; G.stroke(); }
      if (ben) { const p = Math.sin(t/300)*3, Y = y-b*(bas?1.2:.7)-13+p; G.beginPath(); G.moveTo(x,Y+11); G.lineTo(x-7,Y); G.arc(x,Y-1.5,7.2,Math.PI*.93,Math.PI*.07); G.closePath(); G.fillStyle = "#c81e28"; G.strokeStyle = "#ffe9a8"; G.lineWidth = 2; G.fill(); G.stroke(); G.beginPath(); G.arc(x,Y-2,2.6,0,7); G.fillStyle = "#fff3cf"; G.fill(); } } }
  function tuval(){ vur = []; const G = cx; G.setTransform(dpr,0,0,dpr,0,0); G.fillStyle = "#1c4d68"; G.fillRect(0,0,gen,yuk); G.imageSmoothingQuality = "high";
    if (!on || on.sahip!==h_ || !icerde() || on.sc < z*dpr*.3) for (const k of [-1,0,1]) { const x = gen/2+(k*W-mx)*z, y = yuk/2-my*z; if (x>gen || x+W*z<0) continue; if (genel) G.drawImage(genel,x,y,W*z,H*z); }
    if (on && on.sahip===h_) { const k = z*dpr/on.sc, w = on.w/dpr*k, h = on.h/dpr*k, [x,y] = ekr(on.mx,on.my); if (k===1) { G.setTransform(1,0,0,1,0,0); G.drawImage(on.c, Math.round((x-w/2)*dpr), Math.round((y-h/2)*dpr)); G.setTransform(dpr,0,0,dpr,0,0); } else G.drawImage(on.c, x-w/2, y-h/2, w, h); }
    const kutu = [], sig = (x,y,w,h) => { for (const b of kutu) if (x<b[0]+b[2]&&x+w>b[0]&&y<b[1]+b[3]&&y+h>b[1]) return false; return true; };
    G.textAlign = "center"; G.textBaseline = "middle"; G.lineJoin = "round";
    // şehirler
    const sehir = z > .78, boy = kis(8+z*10, 12, 30), gorunen = []; if (z > .3 || nabizVar()) for (const v of iller) { const s = o.iller[v.id]; if (!s) continue; const D = o.devletler[s.sahip], bas = D.baskent===v.id, hd = o.hedef&&o.hedef.has(v.id), ben = v.id===o.ilim; if (!sehir && !hd && !ben && !(bas && z>.42)) continue;
      const [x,y] = ekr(yer[v.id][0], yer[v.id][1]); if (x<-30||x>gen+30||y<-30||y>yuk+30) continue; const b = sehir ? (bas?boy*1.22:boy) : bas ? 14 : 11;
      if (hd||ben) vur.push([x,y,b,bas,ben,hd]); if (hd) { G.beginPath(); G.ellipse(x,y,b*.62,b*.37,0,0,7); G.fillStyle = "rgba(220,40,30,.32)"; G.fill(); }
      gorunen.push([v,x,y,b,bas,ben,D]); }
    gorunen.sort((a,b)=>a[2]-b[2]); for (const [v,x,y,b,bas,ben,D] of gorunen) { const s = Math.round(b*dpr), c = kaleResmi(s, D.renk, bas), w = c.width/dpr; G.drawImage(c, x-w/2, y-w*.747, w, w); kutu.push([x-b*.5,y-b*(bas?1.05:.55),b,b*(bas?1.05:.6)]);
      if (ben) kutu.push([x-8,y-b*(bas?1.2:.7)-25,16,24]); }
    // devlet adları
    for (const e of etiket) { const f = e.f*z/e.z, [X,Y] = ekr(e.x,e.y); if (X<-200||X>gen+200||Y<-60||Y>yuk+60) continue; const kc = Math.cos(e.aci), ks = Math.sin(e.aci), hr = []; G.font = `900 ${f}px Alegreya,Georgia,serif`;
      e.satir.forEach((l,si)=>{ const gn = [...l].map(c=>G.measureText(c).width+f*.05), tp = gn.reduce((a,b)=>a+b,0), v0 = (si-(e.satir.length-1)/2)*f*1.02; let u = -tp/2; [...l].forEach((c,i)=>{ const U = u+gn[i]/2; u += gn[i]; const m = U/z, V = (e.a2*m*m+e.a1*m)*z+v0; hr.push([c, X+U*kc-V*ks, Y+U*ks+V*kc, e.aci+Math.atan(2*e.a2*m+e.a1)]); }); });
      const renk = e.sec ? "#ffe07a" : "#fff8e6", yaz = (h,dolu)=>{ G.save(); G.translate(h[1],h[2]); if (h[3]) G.rotate(h[3]); dolu ? G.fillText(h[0],0,0) : G.strokeText(h[0],0,0); G.restore(); };
      G.lineWidth = Math.max(2.4,f*.2); G.strokeStyle = "rgba(26,12,4,.88)"; hr.forEach(h=>yaz(h)); G.fillStyle = renk; hr.forEach(h=>yaz(h,1)); hr.forEach(h=>kutu.push([h[1]-f*.36,h[2]-f*.42,f*.72,f*.84])); }
    if (z > .78) { const f = kis(9.5+z*2.6, 11.5, 15); G.font = `800 ${f}px "Alegreya Sans",Alegreya,sans-serif`; for (const [v,x,y,b,bas,ben] of gorunen.sort((p,q)=>(q[5]-p[5])||(q[4]-p[4])||(q[0].gelir-p[0].gelir))) { const w = G.measureText(v.ad).width; for (const [X,Y] of [[x,y+f*.75+3],[x,y-b*(bas?1.15:.68)-f*.5],[x+b*.62+w/2,y-b*.2],[x-b*.62-w/2,y-b*.2]]) { if (X-w/2<5||X+w/2>gen-5||Y-f/2<bos[0]+2||Y+f/2>yuk-bos[1]-2||(!ben&&!sig(X-w/2-1,Y-f*.42,w+2,f*.84))) continue; kutu.push([X-w/2-2,Y-f*.5,w+4,f]); G.lineWidth = 3; G.strokeStyle = "rgba(24,12,4,.86)"; G.strokeText(v.ad,X,Y); G.fillStyle = bas ? "#ffe9a8" : "#fff8ea"; G.fillText(v.ad,X,Y); break; } } }
    if (o.gorus) sonGorus = [mx,my,z];
  }
  const nabizVar = () => o.hedef && o.hedef.size;
  function uc(x,y,z1,s){ let dx = x-mx; if (dx>W/2) dx -= W; if (dx<-W/2) dx += W; anim = {t:performance.now(), s:s||650, x0:mx, dx, y0:my, y1:y, z0:z, z1:kis(z1,enAz(),enCok)}; }
  function vilayetBul(px,py){ let x = mx+(px-gen/2)/z, y = my+(py-yuk/2)/z; x = ((x%W)+W)%W;
    let en = null, ed = 24; if (z>.78) for (const v of iller) { if (!o.iller[v.id]) continue; const [a,b] = ekr(yer[v.id][0],yer[v.id][1]), d = Math.hypot(a-px,b-8-py); if (d<ed) { ed = d; en = v; } } if (en) return en;
    const ix = x/2|0, iy = y/2|0; for (const r of [0,3,6,10]) for (let a=0;a<(r?8:1);a++) { const n = izgara && izgara[kis(iy+Math.round(Math.sin(a*.785)*r),0,RH-1)*RW+((ix+Math.round(Math.cos(a*.785)*r))%RW+RW)%RW]; if (n) return iller[n-1]; } return null; }
  // dokunma: tek parmak kaydır (bırakınca akar), iki parmak yakınlaştır
  const par = new Map(); let oy = 0, basT = 0, sonDok = 0, pin = null, hizX = 0, hizY = 0, hizT = 0;
  const yer_ = e => { const r = cv.getBoundingClientRect(); return [(e.clientX-r.left)*(gen/r.width||1), (e.clientY-r.top)*(yuk/r.height||1)]; };
  cv.addEventListener("pointerdown", e=>{ cv.setPointerCapture&&cv.setPointerCapture(e.pointerId); par.set(e.pointerId, yer_(e)); oy = par.size>1 ? 99 : 0; basT = e.timeStamp; anim = null; pin = null; hizX = hizY = 0; });
  cv.addEventListener("pointermove", e=>{ const p = par.get(e.pointerId); if (!p) return; const n = yer_(e);
    if (par.size === 1) { const dx = n[0]-p[0], dy = n[1]-p[1], dt = Math.max(1,e.timeStamp-hizT); mx -= dx/z; my -= dy/z; oy += Math.abs(dx)+Math.abs(dy); hizX = hizX*.6+dx/dt*.4; hizY = hizY*.6+dy/dt*.4; hizT = e.timeStamp; par.set(e.pointerId,n); }
    else { par.set(e.pointerId,n); const [a,b] = [...par.values()], ox = (a[0]+b[0])/2, oyy = (a[1]+b[1])/2, u = Math.hypot(a[0]-b[0],a[1]-b[1]); if (pin) { yakin(u/pin[2], ox, oyy); mx -= (ox-pin[0])/z; my -= (oyy-pin[1])/z; } pin = [ox,oyy,u]; }
    sinirla(); sonHar = performance.now(); kirli = true; });
  const birak = e=>{ const p = par.get(e.pointerId); par.delete(e.pointerId); pin = null; sonHar = performance.now(); if (e.type!=="pointerup" || !p || par.size) return;
    if (oy > 10 || e.timeStamp-basT > 500) { if (oy<90 || e.timeStamp-hizT < 60) { const h = Math.hypot(hizX,hizY); if (h > .25 && oy !== 99) { const s = Math.min(520, 220+h*160); uc(((mx-hizX*s*.45/z)%W+W)%W, my-hizY*s*.45/z, z, s); anim.akis = 1; } } return; }
    if (e.timeStamp-sonDok < 300) { sonDok = 0; const x = mx+(p[0]-gen/2)/z, y = my+(p[1]-yuk/2)/z; uc(((x%W)+W)%W, y, z*2, 350); return; } sonDok = e.timeStamp;
    const v = vilayetBul(p[0],p[1]); if (v && o.iller[v.id]) o.sec && o.sec(v.id, o.iller[v.id].sahip); };
  cv.addEventListener("pointerup", birak); cv.addEventListener("pointercancel", birak);
  cv.addEventListener("wheel", e=>{ e.preventDefault(); const p = yer_(e); yakin(Math.exp(-e.deltaY*.0016), p[0], p[1]); sonHar = performance.now(); kirli = true; }, {passive:false});
  function yakin(k, px, py){ const x = mx+(px-gen/2)/z, y = my+(py-yuk/2)/z; z = kis(z*k, enAz(), enCok); mx = x-(px-gen/2)/z; my = y-(py-yuk/2)/z; sinirla(); kirli = true; }
  const h_ = {o, boya, guncelle(y){ const f = ["iller","devletler","secili","benim"].some(a=>a in y && (typeof y[a]!=="object" || y[a]===null ? y[a]!==o[a] : a==="iller" ? Object.keys(y[a]).some(i=>!o[a][i]||o[a][i].sahip!==y[a][i].sahip) : Object.keys(y[a]).some(i=>!o[a][i]||o[a][i].renk!==y[a][i].renk||o[a][i].ad!==y[a][i].ad||o[a][i].baskent!==y[a][i].baskent))); Object.assign(o,y); if (f) boya(); kirli = true; }, ilGit(id,z1,s){ const v = Mantik.ILLER[id]; if (v) { if (s===0) { mx = v.x/100*W; my = v.y/100*H; z = z1||z; if (gen) sinirla(); else ilkBoy = false; onEski = true; kirli = true; } else uc(v.x/100*W, v.y/100*H, z1||Math.max(z,.75), s); } }, git:uc, artir:k=>uc(mx,my,z*k,250),
    gor:()=>({x:mx/W*100, y:my/H*100, z, etiket:etiket.map(e=>{ const [x,y] = ekr(e.x,e.y); return {id:e.id, ad:e.satir.join(" "), f:+(e.f*z/e.z).toFixed(1), x:x|0, y:y|0, toprak:sah[izgara[(kis(e.y,0,H-1)/2|0)*RW+((e.x%W+W)%W/2|0)]]===e.id}; }), sure:on&&on.ms}),
    simdi(){ if (kap.clientWidth) { boyut(); if (anim) { mx = anim.x0+anim.dx; my = anim.y1; z = anim.z1; anim = null; } sinirla(); const t0 = performance.now(); onHazirla(); on.ms = Math.round(performance.now()-t0); kirli = false; saklı = false; tuval(); vurgu(0); } }, karolar:()=>Promise.all([...karo.values()].map(k=>new Promise(r=>{ let n = 0; const b = ()=>k.i||n++>100?r():setTimeout(b,50); b(); })))};
  h_.hazir = Promise.all([hazirla(), document.fonts ? Promise.all([["900","Alegreya"],["800","Alegreya Sans"]].map(([w,a])=>document.fonts.load(`${w} 16px "${a}"`,"AİŞĞı"))).catch(()=>{}) : 0]).then(()=>{ boya(); return h_; }); h_.hazir.catch(e=>{ console.warn("harita: "+(e&&e.message||e)); kap.insertAdjacentHTML("beforeend", `<p class="bos" style="position:absolute;left:0;right:0;top:40%">Harita yüklenemedi.</p>`); });
  requestAnimationFrame(ciz);
  return h_;
}
return {kur, hazirla, W, H, unut:()=>{ sonGorus = null; }};
})();
