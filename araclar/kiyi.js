// Kıyı çizgileri: Natural Earth (kamu malı) verisini taşıyan world-atlas paketinden (ISC) oyunun harita düzlemine çevrilir.
// Çıktı www/vendor/kiyi.bin: Int32 dizisi [ayrıntı sayısı, sonra her ayrıntı için: halka sayısı, halka uzunlukları…, noktalar (x*16, y*16)…]
const fs = require("fs"), path = require("path");
const W = 4096, H = 2106, UST = 77, ALT = -57, S2 = Math.SQRT1_2, R = Math.PI/180, gy = e => (1+S2)*Math.tan(e*R/2);
const Y = en => (gy(UST)-gy(Math.max(-89, en)))/(gy(UST)-gy(ALT))*H, X = b => (b+169)/360*W;
function halkalar(topo){ const {scale:[kx,ky], translate:[tx,ty]} = topo.transform;
  const yay = topo.arcs.map(a=>{ let x = 0, y = 0; return a.map(p=>[(x+=p[0])*kx+tx, (y+=p[1])*ky+ty]); }), out = [];
  const poli = l => l.forEach(h=>{ let r = []; h.forEach(i=>{ const a = i<0 ? yay[~i].slice().reverse() : yay[i]; r = r.concat(r.length ? a.slice(1) : a); }); out.push(r); });
  const gez = g => g.type==="GeometryCollection" ? g.geometries.forEach(gez) : g.type==="Polygon" ? poli(g.arcs) : g.type==="MultiPolygon" ? g.arcs.forEach(poli) : 0; gez(topo.objects.land); return out; }
function duz(r){ // boylamı kesintisiz yap, düzleme çevir
  let on = null, k = 0; const p = r.map(([b,e])=>{ if (on!==null) { if (b-on > 180) k -= 360; else if (b-on < -180) k += 360; } on = b; return [X(b+k), Y(e)]; });
  const o = p.reduce((t,q)=>t+q[0],0)/p.length, kay = -Math.floor(o/W)*W; if (kay) p.forEach(q=>q[0]+=kay); return p; }
function sade(P, tol){ const n = P.length, k = new Uint8Array(n); k[0] = k[n-1] = 1; let m = 0, en = -1; for (let i=1;i<n-1;i++) { const d = (P[i][0]-P[0][0])**2+(P[i][1]-P[0][1])**2; if (d>en) { en = d; m = i; } } if (n<4) return P; k[m] = 1; const st = [[0,m],[m,n-1]];
  while (st.length) { const [a,b] = st.pop(); if (b-a<2) continue; const vx = P[b][0]-P[a][0], vy = P[b][1]-P[a][1], L = Math.hypot(vx,vy); let e = -1, j = 0; for (let i=a+1;i<b;i++) { const wx = P[i][0]-P[a][0], wy = P[i][1]-P[a][1], d = L ? Math.abs(wx*vy-wy*vx)/L : Math.hypot(wx,wy); if (d>e) { e = d; j = i; } } if (e>tol) { k[j] = 1; st.push([a,j],[j,b]); } }
  return P.filter((_,i)=>k[i]); }
const HAZAR = [[47.5,45.6],[49,46.5],[51.2,47],[53,46.8],[53,45.2],[51.2,44.5],[50.3,44.4],[51.5,43],[52.6,42.5],[52.5,41.2],[53.9,40.8],[53.2,39.9],[53.8,38.8],[54,37],[52,36.6],[50.2,37.4],[48.9,38.3],[49.4,40.2],[48.6,41.8],[47.5,43],[47.4,44.4],[47.5,45.6]];
module.exports = function(pk, hedef){
  const uc = p => p.reduce((k,q)=>[Math.min(k[0],q[0]),Math.min(k[1],q[1]),Math.max(k[2],q[0]),Math.max(k[3],q[1])], [1e9,1e9,-1e9,-1e9]), alan = p => { const k = uc(p); return Math.max(k[2]-k[0], k[3]-k[1]); };
  const oku = n => halkalar(JSON.parse(fs.readFileSync(path.join(pk, n+".json")))).map(duz).filter(p=>uc(p)[1] < H+20);   // Antarktika haritada yok
  const icinde = (l,x,y) => l.reduce((t,p)=>{ let c = false; for (let i=0,j=p.length-1;i<p.length;j=i++) if ((p[i][1]>y)!==(p[j][1]>y) && x < (p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0]) c = !c; return t!==c; }, false);
  const h10 = oku("land-10m"); if (!icinde(h10, X(33), Y(39)) || icinde(h10, X(34), Y(43.3)) || icinde(h10, X(18), Y(35))) throw new Error("kıyı verisi beklenen gibi değil");
  if (icinde(h10, X(50.5), Y(42))) { console.log("Hazar elle eklendi"); h10.push(HAZAR.map(([b,e])=>[X(b),Y(e)])); }      // veride Hazar kara sayılmışsa göl olarak kesilir
  const ay = [[1.1,2.2],[.3,.9],[.06,.35]].map(([tol,en])=>h10.filter(p=>alan(p)>=en).map(p=>sade(p,tol)).filter(p=>p.length>3)), d = [ay.length];
  for (const l of ay) { d.push(l.length); l.forEach(p=>d.push(p.length)); l.forEach(p=>p.forEach(q=>d.push(Math.round(q[0]*16), Math.round(q[1]*16)))); }
  fs.writeFileSync(hedef, Buffer.from(Int32Array.from(d).buffer)); return ay.map(l=>l.length+" halka "+l.reduce((t,p)=>t+p.length,0)+" nokta").join(", ");
};
