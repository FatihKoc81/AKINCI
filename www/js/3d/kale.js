/* Kaleler: yedi kültür, yedi mimari. Hepsi kodla kurulur. Taş yıkılabilir parçalar aL/aC özniteliklerini kullanır (sahne.js tasMat). */
import * as T from "../../vendor/three.module.min.js";
export const ONCEPHE=-26.5;
let tohum=7; const tr=()=>{ tohum=(tohum*16807)%2147483647; return tohum/2147483647; };

export class Tas { constructor(){ this.p=[];this.n=[];this.u=[];this.c=[];this.k=[];this.l=[];this.i=[]; }
  yuz(a,b,c,d,o){ // a,b,c,d saat yönü tersine
    const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]]; let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]]; const L=Math.hypot(...n)||1; n=n.map(v=>v/L);
    const V=this.p.length/3, ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);
    for(const q of [a,b,c,d]){ this.p.push(...q); this.n.push(...n); const S=.115; if(ay>ax&&ay>az) this.u.push(q[0]*S,q[2]*S); else if(ax>az) this.u.push(q[2]*S,q[1]*S); else this.u.push(q[0]*S,q[1]*S); const t=(o.c||[1,1,1]), g=ay>.7&&n[1]>0?1.08:1; this.c.push(t[0]*g,t[1]*g,t[2]*g); this.k.push(...(o.m||[0,0,0])); this.l.push(...(o.l||[99,0,0,0])); }
    this.i.push(V,V+1,V+2,V,V+2,V+3); }
  sekiz(q,o){ // 8 köşe; 0-3 alt (ön-sol, ön-sağ, arka-sağ, arka-sol), 4-7 üst
    const f=(a,b,c,d)=>this.yuz(q[a],q[b],q[c],q[d],o); f(0,1,5,4); f(1,2,6,5); f(2,3,7,6); f(3,0,4,7); f(4,5,6,7); }
  kutu(x0,x1,y0,y1,z0,z1,o={}){ this.sekiz([[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],o); }
  // kesik piramit: tabanı w0×d0, tepesi w1×d1 (yarı ölçüler)
  kesik(x,z,y0,y1,w0,d0,w1,d1,o={}){ this.sekiz([[x-w0,y0,z+d0],[x+w0,y0,z+d0],[x+w0,y0,z-d0],[x-w0,y0,z-d0],[x-w1,y1,z+d1],[x+w1,y1,z+d1],[x+w1,y1,z-d1],[x-w1,y1,z-d1]],o); }
  kule(x,z,r0,r1,y0,y1,o={},N=20,kapak=true){ const S=.115; for(let i=0;i<N;i++){ const a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2, V=this.p.length/3; for(const [q,h,r] of [[a,y0,r0],[b,y0,r0],[b,y1,r1],[a,y1,r1]]){ this.p.push(x+Math.sin(q)*r,h,z+Math.cos(q)*r); this.n.push(Math.sin(q),0,Math.cos(q)); this.u.push(q*Math.max(r0,r1)*S,h*S); this.c.push(...(o.c||[1,1,1])); this.k.push(0,0,0); this.l.push(99,0,0,0); } this.i.push(V,V+1,V+2,V,V+2,V+3);
      if(kapak) this.yuz([x+Math.sin(a)*r1,y1,z+Math.cos(a)*r1],[x+Math.sin(b)*r1,y1,z+Math.cos(b)*r1],[x,y1,z],[x,y1,z],o); } }
  /* eğri yüzey: f(u,v)=>[x,y,z]; normal komşulardan; uv: [u tekrarı, v tekrarı] */
  egri(f,U,V,o={},uv=[1,1]){ const B=this.p.length/3, h=.002; for(let j=0;j<=V;j++) for(let i=0;i<=U;i++){ const u=i/U,v=j/V, p=f(u,v), a=f(Math.min(1,u+h),v), a0=f(Math.max(0,u-h),v), b=f(u,Math.min(1,v+h)), b0=f(u,Math.max(0,v-h)), e=[a[0]-a0[0],a[1]-a0[1],a[2]-a0[2]], d=[b[0]-b0[0],b[1]-b0[1],b[2]-b0[2]]; let n=[e[1]*d[2]-e[2]*d[1],e[2]*d[0]-e[0]*d[2],e[0]*d[1]-e[1]*d[0]]; const L=Math.hypot(...n)||1; const t=typeof o.c==="function"?o.c(u,v):o.c||[1,1,1];
      this.p.push(...p); this.n.push(n[0]/L,L>1e-9?n[1]/L:1,n[2]/L); this.u.push(u*uv[0],v*uv[1]); this.c.push(...t); this.k.push(...(o.m||[0,0,0])); this.l.push(...(o.l||[99,0,0,0])); }
    for(let j=0;j<V;j++) for(let i=0;i<U;i++){ const a=B+j*(U+1)+i,b=a+1,c=a+U+1,d=c+1; this.i.push(a,b,d,a,d,c); } }
  // kubbe; sogan>0 ise soğan biçimli
  kubbe(x,y,z,r,h,o={},sogan=0,N=28){ this.egri((u,v)=>{ const a=u*Math.PI*2, t=v*Math.PI/2, k=Math.cos(t)*(1+sogan*Math.sin(Math.min(1,v*1.9)*Math.PI)*.42), R=r*k; return [x+Math.sin(a)*R,y+h*(sogan?Math.pow(v,.92)*(1-.0*v):Math.sin(t)),z+Math.cos(a)*R]; },N,sogan?14:9,o,[8,1]); }
  alem(x,y,z,s=1){ const o={c:[.95,.7,.24]}; this.kule(x,z,.07*s,.05*s,y-.1,y+.9*s,o,8,false); this.kubbe(x,y+.12*s,z,.2*s,.3*s,o,.5,10); this.kubbe(x,y+.5*s,z,.12*s,.24*s,o,.5,8); }
  // köşeleri kalkık, içbükey kiremit çatı (Uzak Doğu)
  cati(x,z,y,w,d,h,w1,d1,o={},kalk=.55,egim=1.7){ for(let s=0;s<4;s++){ const c=[1,0,-1,0][s], q=[0,1,0,-1][s], W=s%2?d:w, D=s%2?w:d, W1=s%2?d1:w1, D1=s%2?w1:d1; this.egri((u,v)=>{ const k=u*2-1, hw=W+(W1-W)*v, dd=D+(D1-D)*v, X=k*hw, Z=dd, Y=y+h*Math.pow(v,egim)+kalk*Math.pow(Math.abs(k),3.2)*(1-v)*(1-v); return [x+X*c+Z*q,Y,z+Z*c-X*q]; },12,6,o,[W*1.1,2.2]); }
    if(o.alt){ const a=o.alt; this.yuz([x-w,y+kalk*.2,z-d],[x+w,y+kalk*.2,z-d],[x+w,y+kalk*.2,z+d],[x-w,y+kalk*.2,z+d],{c:a}); } }
  mazgalliKule(x,z,r,h,cati,c=[1,1,1],N=22,kc){ const k=f=>c.map(v=>v*f); this.kule(x,z,r*1.12,r,0,h,{c},N,false); this.kule(x,z,r,r*1.2,h,h+.8,{c:k(.6)},N,false); this.kule(x,z,r*1.2,r*1.2,h+.8,h+2,{c},N); const M=11, R=r*1.2; for(let i=0;i<M;i++){ const a=i/M*Math.PI*2, w=R*.19, cs=Math.cos(a), s=Math.sin(a), q=[]; for(const y of [h+2,h+3.1]) for(const [u,v] of [[-w,R],[w,R],[w,R-.55],[-w,R-.55]]) q.push([x+u*cs+v*s,y,z-u*s+v*cs]); this.sekiz(q,{c}); }
    for(let i=0;i<3;i++){ const y=h*(.35+.22*i), a=(i-1)*.5; this.yuzKoyu(x+Math.sin(a)*r*1.115,y,z+Math.cos(a)*r*1.115,.22,1.1,a); }
    if(cati) this.kule(x,z,R*1.18,.05,h+2.6,h+2.6+r*2.6,{c:kc||[.62,.27,.2]},N,false); }
  yuzKoyu(x,y,z,w,h,a,c=[.05,.05,.05]){ const cs=Math.cos(a),s=Math.sin(a),f=(u,v)=>[x+u*cs+s*.03,y+v,z-u*s+cs*.03]; this.yuz(f(-w,-h/2),f(w,-h/2),f(w,h/2),f(-w,h/2),{c}); }
  // sivri kemerli pencere ya da niş
  kemer(x,y,z,w,h,a=0,c=[.06,.05,.05]){ const cs=Math.cos(a),s=Math.sin(a),f=(u,v)=>[x+u*cs+s*.04,y+v,z-u*s+cs*.04], g=h*.62; this.yuz(f(-w,0),f(w,0),f(w,g),f(-w,g),{c}); this.yuz(f(-w,g),f(w,g),f(w*.55,g+(h-g)*.62),f(-w*.55,g+(h-g)*.62),{c}); this.yuz(f(-w*.55,g+(h-g)*.62),f(w*.55,g+(h-g)*.62),f(0,h),f(0,h),{c}); }
  get bos(){ return !this.i.length; }
  bitir(){ const g=new T.BufferGeometry(), F=T.Float32BufferAttribute; g.setAttribute("position",new F(this.p,3)); g.setAttribute("normal",new F(this.n,3)); g.setAttribute("uv",new F(this.u,2)); g.setAttribute("color",new F(this.c,3)); g.setAttribute("aC",new F(this.k,3)); g.setAttribute("aL",new F(this.l,4)); g.setIndex(this.i); return g; } }

const Z=ONCEPHE, D=3.2, H=11, BX=[-12.6,-4.2,4.2,12.6];
/* üç yıkılabilir sur parçası; duvar(j)=>[kalıp,renk] satıra göre malzeme, tepe(k,X0,X1,o,i)=>mazgal */
function surlar(duvar,tepe,egik=0,duz=-1){
  for(let s=0;s<3;s++){ const x0=BX[s]+1.6, x1=BX[s+1]-1.6, C=7, S=8, kap=s===1; const kx=(i,j)=>x0+(x1-x0)*i/C+(i>0&&i<C?(tr()-.5)*.55:0), ky=j=>H*j/S; const gx=[],gy=[]; for(let j=0;j<=S;j++){ gx.push([]);gy.push([]); for(let i=0;i<=C;i++){ gx[j].push(kx(i,j)); gy[j].push(ky(j)+(j>0&&j<S&&j!==duz&&i>0&&i<C?(tr()-.5)*.5:0)); } }
    for(let j=0;j<S;j++) for(let i=0;i<C;i++){ const u=Math.abs((i+.5)/C-.5)*2, v=(j+.5)/S; if(kap&&u<.45&&v<.52) continue;
      let sv=u*1.5+(1-v)*1.9+tr()*.7-.35; sv=sv<.75?1:sv<1.35?2:sv<1.95?3:sv<2.55?4:99; if(j===0) sv=99;
      const zz=J=>Z+egik*(1-J/S), A=(J,I,z)=>[gx[J][I],gy[J][I],z], q=[A(j,i,zz(j)),A(j,i+1,zz(j)),A(j,i+1,Z-D),A(j,i,Z-D),A(j+1,i,zz(j+1)),A(j+1,i+1,zz(j+1)),A(j+1,i+1,Z-D),A(j+1,i,Z-D)]; const m=[0,1,2].map(a=>q.reduce((T,p)=>T+p[a],0)/8), c=.93+tr()*.12, [k,rn]=duvar(j);
      const o={m,l:[sv,tr(),tr(),tr()]}; k.sekiz(q,{...o,c:rn.map(v=>v*c)}); if(j===S-1) tepe(gx[S][i],gx[S][i+1],o,i); }
    if(kap){ const [k,rn]=duvar(3), a=[(x0+x1)/2,2.8,Z], c=rn.map(v=>v*.88); for(const e of [-1,1]) k.kutu(a[0]+e*1.35-.45,a[0]+e*1.35+.45,0,5.6,Z-.5,Z+.45+egik*.6,{m:a,l:[3,.3,.5+e*.3,.5],c}); k.kutu(a[0]-1.9,a[0]+1.9,5.4,6.4,Z-.5,Z+.5+egik*.5,{m:[a[0],5.9,Z],l:[3,.1,.5,.6],c}); } } }

const STIL={
  /* Avrupa: yuvarlak burçlar, kırmızı külahlar */
  "-1"(t){ surlar(()=>[t,[1,1,1]],(a,b,o,i)=>{ if(i%2===0) t.kutu(a-.05,b-.15,H,H+1.5,Z-.7,Z+.1,o); });
    BX.forEach((x,i)=>t.mazgalliKule(x,Z-1.2,i%3?2.35:2.7,i%3?13.8:15.5,0));
    for(const e of [-1,1]){ const a=e*15, b=e*46; t.kutu(Math.min(a,b),Math.max(a,b),0,H-.6,Z-5.4,Z-2.6); for(let x=16;x<46;x+=2.1) t.kutu(e*x-.65,e*x+.65,H-.6,H+.8,Z-3.3,Z-2.6); t.mazgalliKule(e*27,Z-3.6,2.7,14.5,0); t.mazgalliKule(e*40,Z-4.6,2.7,14,1); }
    t.kutu(-17,17,0,14.5,Z-23,Z-20); for(let x=-16;x<17;x+=2.2) t.kutu(x-.7,x+.7,14.5,16.1,Z-20.8,Z-20);
    t.mazgalliKule(-15,Z-21,3,20,1); t.mazgalliKule(15.5,Z-21,3,19,0); t.kutu(-6.2,4.2,0,25,Z-34,Z-25); for(let x=-5.6;x<4.4;x+=2) t.kutu(x-.65,x+.65,25,26.7,Z-25.7,Z-25); for(const [x,y] of [[-4,17],[-1,17],[2,17],[-2.5,21],[.5,21]]) t.yuzKoyu(x,y,Z-25,.32,1.7,0);
    t.mazgalliKule(4.6,Z-26,2.3,29,1); t.mazgalliKule(-6.6,Z-26,2.1,26.5,1); t.kule(-24,Z-30,6,6,0,15,{},24); t.kule(-24,Z-30,6.4,.05,15,22,{c:[.5,.42,.38]},24,false); t.kutu(16,26,0,13,Z-38,Z-29); t.sekiz([[15.6,13,Z-28.6],[26.4,13,Z-28.6],[26.4,13,Z-38.4],[15.6,13,Z-38.4],[15.6,18,Z-33.4],[26.4,18,Z-33.4],[26.4,18,Z-33.6],[15.6,18,Z-33.6]],{c:[.6,.27,.2]});
    return {bayrak:[[-12.6,Z-1.2,18.6],[12.6,Z-1.2,18.6],[-4.2,Z-1.2,16.8],[4.2,Z-1.2,16.8],[-1,Z-29,25]],nobet:1}; },
  /* Türk ve İslam: sekizgen burçlar, kurşun kubbeli cami, minareler */
  "1"(t,s){ const K=[1.06,.97,.82], kr=[.46,.55,.60], ac=[1.15,1.08,.94]; surlar(()=>[t,K],(a,b,o,i)=>{ const w=(b-a)*.5, x=(a+b)/2; t.kutu(x-w*.62,x+w*.62,H,H+.9,Z-.7,Z+.1,{...o,c:K}); t.sekiz([[x-w*.62,H+.9,Z+.1],[x+w*.62,H+.9,Z+.1],[x+w*.62,H+.9,Z-.7],[x-w*.62,H+.9,Z-.7],[x-.06,H+1.75,Z+.1],[x+.06,H+1.75,Z+.1],[x+.06,H+1.75,Z-.7],[x-.06,H+1.75,Z-.7]],{...o,c:K}); });
    BX.forEach((x,i)=>{ const h=i%3?13.8:15.5, r=i%3?2.4:2.75; t.mazgalliKule(x,Z-1.2,r,h,0,K,8); t.kule(x,Z-1.2,r*1.08,r*1.08,h*.62,h*.62+.5,{c:[.72,.5,.38]},8,false); });
    for(const e of [-1,1]){ const a=e*15, b=e*46; t.kutu(Math.min(a,b),Math.max(a,b),0,H-.6,Z-5.4,Z-2.6,{c:K}); for(let x=16;x<46;x+=2.1) t.kutu(e*x-.65,e*x+.65,H-.6,H+.8,Z-3.3,Z-2.6,{c:K}); t.mazgalliKule(e*27,Z-3.6,2.7,14.5,0,K,8); t.mazgalliKule(e*40,Z-4.6,2.7,14,0,K,8); }
    const minare=(x,z,h)=>{ s.kesik(x,z,0,h*.42,1.25,1.25,1.1,1.1,{c:ac}); s.kule(x,z,.82,.74,h*.42,h,{c:ac},16,false); for(const k of [.72,.9]){ s.kule(x,z,.76,1.3,h*k-.7,h*k,{c:ac.map(v=>v*.8)},16,false); s.kule(x,z,1.3,1.3,h*k,h*k+.7,{c:ac},16); } s.kule(x,z,.92,.03,h,h+4.6,{c:kr},16,false); s.alem(x,h+4.4,z,1.1); };
    // cami: ana kubbe, yarım kubbeler, revak
    const cz=Z-31, cx=0; s.kutu(cx-9.5,cx+9.5,0,14.5,cz-9.5,cz+7.5,{c:ac}); s.kutu(cx-10,cx+10,14.3,14.9,cz-10,cz+8,{c:ac.map(v=>v*.78)}); s.kule(cx,cz,6.6,6.4,14.9,18.4,{c:ac},24,false); for(let i=0;i<24;i++){ const a=(i+.5)/24*Math.PI*2; s.kemer(cx+Math.sin(a)*6.5,15.6,cz+Math.cos(a)*6.5,.4,2.1,a); } s.kubbe(cx,18.4,cz,6.7,5.6,{c:kr},0,40); s.alem(cx,23.9,cz,2.2);
    for(const e of [-1,1]){ s.kubbe(cx+e*6.6,14.9,cz+4.4,2.6,2.3,{c:kr}); s.alem(cx+e*6.6,17.1,cz+4.4,1); s.kubbe(cx+e*6.6,14.9,cz-5.6,2.6,2.3,{c:kr}); } s.kubbe(cx,14.9,cz+5.2,4.4,3.2,{c:kr}); for(let i=0;i<7;i++) s.kemer(cx-7.8+i*2.6,9.6,cz+7.5,.62,3,0);
    minare(-13.2,cz+4,30); minare(13.2,cz+4,30); minare(-22,cz-8,23);
    t.kutu(-34,-19,0,12.5,Z-30,Z-18,{c:K}); s.kubbe(-26.5,12.5,Z-24,4.6,3.6,{c:kr}); s.alem(-26.5,16,Z-24,1.3); t.kutu(19,33,0,13.5,Z-32,Z-19,{c:K}); for(const x of [22,26,30]){ s.kubbe(x,13.5,Z-22,1.9,1.8,{c:kr}); s.alem(x,15.2,Z-22,.8); }
    return {bayrak:[[-12.6,Z-1.2,18.6],[12.6,Z-1.2,18.6],[-4.2,Z-1.2,16.8],[4.2,Z-1.2,16.8]],nobet:1}; },
  /* Japon: eğimli taş taban, beyaz sıva, katlı tenşu */
  "2"(t,s,k){ const tb=[.74,.76,.80], ak=[1.02,1.0,.95], ko=[.16,.13,.12], kt={c:[.42,.46,.53],alt:[.3,.26,.22]}, al=[.95,.72,.25];
    surlar(j=>j<5?[t,tb]:[s,ak],(a,b,o)=>{ k.egri((u,v)=>[a+(b-a)*u,H+.1+1.0*Math.pow(v,1.3),Z+.75-1.95*v],3,3,{...kt,...o},[2,1]); k.egri((u,v)=>[a+(b-a)*u,H+1.1-1.0*Math.pow(v,.8),Z-1.2-1.6*v],3,3,{...kt,...o},[2,1]); s.yuzKoyu((a+b)/2,9.6,Z,.16,.55,0,ko); },1.5,5);
    const yagura=(x,z,h,r,kat)=>{ t.kesik(x,z,0,h,r+1.1,r+1.1,r,r,{c:tb}); let y=h, w=r*.94; for(let i=0;i<kat;i++){ const q=2.5; s.kutu(x-w,x+w,y,y+q,z-w,z+w,{c:ak}); s.kutu(x-w-.04,x+w+.04,y,y+.7,z-w-.04,z+w+.04,{c:ko}); for(const u of [-.5,0,.5]) s.yuzKoyu(x+u*w*1.2,y+1.6,z+w,.2,.8,0,ko); k.cati(x,z,y+q-.25,w+1.15,w+1.15,i===kat-1?2.2:1.5,i===kat-1?w*.42:w*.8,i===kat-1?.12:w*.8,kt,.6); y+=q+.9; w*=.8; } return y; };
    BX.forEach((x,i)=>yagura(x,Z-1.4,i%3?8.4:9.4,i%3?1.9:2.25,2)); for(const e of [-1,1]){ const a=e*15,b=e*46; t.sekiz([[Math.min(a,b),0,Z-1.6],[Math.max(a,b),0,Z-1.6],[Math.max(a,b),0,Z-5.4],[Math.min(a,b),0,Z-5.4],[Math.min(a,b),6.8,Z-2.6],[Math.max(a,b),6.8,Z-2.6],[Math.max(a,b),6.8,Z-5.4],[Math.min(a,b),6.8,Z-5.4]],{c:tb}); s.kutu(Math.min(a,b),Math.max(a,b),6.8,9.6,Z-3.6,Z-2.9,{c:ak}); k.cati((a+b)/2,Z-3.25,9.6,Math.abs(b-a)/2+.4,1.1,.9,Math.abs(b-a)/2,.1,kt,.1); yagura(e*27,Z-3.6,8.5,2.2,2); yagura(e*41,Z-6,9.5,2.6,3); }
    // tenşu
    const cz=Z-30; t.kesik(0,cz,0,13,13,11,9.6,8,{c:tb}); let y=13, w=8.6, d=7; for(let i=0;i<5;i++){ const q=3.1-.12*i; s.kutu(-w,w,y,y+q,cz-d,cz+d,{c:ak}); s.kutu(-w-.06,w+.06,y,y+.95,cz-d-.06,cz+d+.06,{c:ko}); for(let u=-3;u<=3;u++) s.yuzKoyu(u*w*.27,y+2,cz+d,w*.075,1.05,0,ko); const son=i===4; k.cati(0,cz,y+q-.35,w+1.7,d+1.7,son?3.6:1.9,son?w*.55:w*.83,son?.15:d*.83,kt,.95);
      if(i===1||i===3){ const gw=w*.42, gy=y+q-.2, gz=cz+d+1.2; s.yuz([-gw,gy,gz],[gw,gy,gz],[0,gy+gw*.95,gz-.2],[0,gy+gw*.95,gz-.2],{c:ak}); for(const e of [-1,1]) k.egri((u,v)=>[e*(gw+.5)*(1-v),gy-.15+gw*1.12*Math.pow(v,1.25),gz+.45-u*3.2],3,5,kt,[1.4,2]); } y+=q+1.15; w*=.8; d*=.79; }
    for(const e of [-1,1]) s.egri((u,v)=>{ const a=u*6.283, r=.3*(1-v)*(1+.7*Math.sin(v*3)); return [e*(w*.62)+e*Math.sin(v*2.6)*.5+Math.sin(a)*r*.6,y+1.75+v*1.7,cz+Math.cos(a)*r]; },8,8,{c:al});
    yagura(-20,Z-24,11,3.2,3); yagura(20,Z-26,10,3.4,3); k.cati(-31,Z-20,8.6,8,5,3.4,4.2,.15,kt,.8); s.kutu(-37,-25,0,8.8,Z-24,Z-16,{c:ak}); k.cati(33,Z-22,9.4,8,5,3.4,4.2,.15,kt,.8); s.kutu(27,39,0,9.6,Z-26,Z-18,{c:ak});
    return {bayrak:[[-8.4,Z-3,12.2],[8.4,Z-3,12.2],[-26,Z-4,14],[26,Z-4,14]],nobet:0}; },
  /* Çin, Kore, Vietnam: gri tuğla sur, kızıl sütunlu kapı köşkleri, pagoda */
  "3"(t,s,k){ const K=[.66,.68,.70], kz=[.62,.12,.08], ks=[.78,.62,.42], kt={c:[.86,.62,.22],alt:[.2,.34,.32]}, gt={c:[.40,.46,.46],alt:[.2,.34,.32]}, ye=[.12,.36,.32];
    surlar(()=>[t,K],(a,b,o)=>{ for(const e of [.02,.52]) t.kutu(a+(b-a)*e,a+(b-a)*(e+.32),H,H+1.35,Z-.6,Z+.1,{...o,c:K}); },.9);
    const kosk=(x,z,y,w,d,kat,ct,sut=4)=>{ for(let i=0;i<kat;i++){ const q=3.2-.3*i; s.kutu(x-w*.8,x+w*.8,y,y+q,z-d*.8,z+d*.8,{c:ks}); for(let u=0;u<=sut;u++){ const X=x-w+2*w*u/sut; s.kule(X,z+d,.2,.2,y,y+q,{c:kz},8,false); if(u<sut) s.kemer(X+w/sut,y+.3,z+d*.8,w/sut*.62,q*.72,0,[.22,.05,.04]); } s.kutu(x-w-.1,x+w+.1,y+q-.55,y+q-.1,z-d-.1,z+d+.1,{c:ye}); s.kutu(x-w-.15,x+w+.15,y,y+.75,z+d+.05,z+d+.14,{c:kz}); const son=i===kat-1; k.cati(x,z,y+q-.15,w+1.7,d+1.7,son?3.1:1.7,son?w*.6:w*.84,son?.14:d*.84,ct,1.25,1.9); y+=q+1.1; if(son) for(const e of [-1,1]) s.kubbe(x+e*w*.62,y+1.55,z,.26,.8,{c:[.9,.66,.24]},.5,8); w*=.82; d*=.82; } return y; };
    BX.forEach((x,i)=>{ const h=i%3?12.6:14.2, r=i%3?2.3:2.7; t.kesik(x,Z-1.4,0,h,r+.7,r+.7,r,r,{c:K}); t.kesik(x,Z-1.4,h,h+.5,r+.25,r+.25,r+.25,r+.25,{c:K.map(v=>v*.7)}); for(const e of [-1,1]) for(let u=-2;u<=2;u++){ t.kutu(x+u*r*.42-.3,x+u*r*.42+.3,h+.5,h+1.6,Z-1.4+e*r-.25,Z-1.4+e*r+.25,{c:K}); t.kutu(x+e*r-.25,x+e*r+.25,h+.5,h+1.6,Z-1.4+u*r*.42-.3,Z-1.4+u*r*.42+.3,{c:K}); } if(i%3===0) kosk(x,Z-1.4,h+.4,r*.62,r*.62,1,gt,2); });
    kosk(0,Z-7.5,H,6.2,3,2,kt,6); t.kutu(-7.5,7.5,0,H,Z-11.5,Z-3.2,{c:K});
    for(const e of [-1,1]){ const a=e*15,b=e*46; t.kutu(Math.min(a,b),Math.max(a,b),0,H-.6,Z-5.4,Z-2.6,{c:K}); for(let x=16;x<46;x+=1.5) t.kutu(e*x-.45,e*x+.45,H-.6,H+.7,Z-3.2,Z-2.6,{c:K}); t.kesik(e*28,Z-3.8,0,13,3.4,3.4,2.9,2.9,{c:K}); kosk(e*28,Z-3.8,13,2.3,2.3,2,gt,3); }
    // pagoda ve saray
    let y=0,w=4.6; t.kesik(-17,Z-27,0,8,6.4,6.4,5.2,5.2,{c:K}); y=8; for(let i=0;i<7;i++){ const q=2.5-.1*i; s.kule(-17,Z-27,w*.86,w*.84,y,y+q,{c:ks},8,false); for(let u=0;u<8;u++){ const a=(u+.5)/8*6.283; s.kemer(-17+Math.sin(a)*w*.80,y+.3,Z-27+Math.cos(a)*w*.80,w*.16,q*.7,a,[.22,.05,.04]); } const Y=y+q-.1, W=w; k.egri((u,v)=>{ const a=u*6.2832, kk=Math.abs(((u*8)%1+1)%1-.5)*2, r=(W+1.25)*(1-v)+W*.78*v; return [-17+Math.sin(a)*r,Y+1.25*Math.pow(v,1.8)+.5*Math.pow(1-kk<0?0:kk,4)*(1-v),Z-27+Math.cos(a)*r]; },48,4,{c:kt.c},[24,1.6]); y+=q+.9; w*=.89; } s.kule(-17,Z-27,.5,.05,y-.2,y+4,{c:[.9,.66,.24]},10,false); for(let i=0;i<4;i++) s.kule(-17,Z-27,.8-.15*i,.7-.15*i,y+.3+i*.7,y+.5+i*.7,{c:[.9,.66,.24]},12);
    t.kutu(-2,30,0,9.5,Z-40,Z-20,{c:K}); kosk(14,Z-28,9.5,10.5,5,2,kt,9);
    return {bayrak:[[-8.4,Z-2.6,12],[8.4,Z-2.6,12],[-4.2,Z-1.2,13.6],[4.2,Z-1.2,13.6]],nobet:2}; },
  /* Amerika: basamaklı tapınaklar, boyalı kireçtaşı */
  "4"(t,s){ const K=[1.14,1.07,.94], kz=[.42,.075,.05], ye=[.05,.235,.22], sa=[.90,.68,.26];
    surlar(j=>j===6?[s,kz]:[t,K],(a,b,o,i)=>{ t.kutu(a,b,H,H+.45,Z-1.2,Z+.35,{...o,c:K}); if(i%2===0) t.kesik((a+b)/2,Z-.4,H+.45,H+1.5,.42,.4,.16,.3,{...o,c:K}); s.kule((a+b)/2,Z+.02,.26,.26,9.0,9.02,{...o,c:sa},10,false); },1.3);
    const piramit=(x,z,w,kat,h,tap=1)=>{ let y=0; const adim=h/kat; for(let i=0;i<kat;i++){ const a=w*(1-i/kat*.68), b=w*(1-(i+.62)/kat*.68); t.kesik(x,z,y,y+adim*.8,a,a,b,b,{c:K}); s.kutu(x-b-.12,x+b+.12,y+adim*.8,y+adim,z-b-.12,z+b+.12,{c:i%2?ye:kz}); y+=adim; }
      const ew=w*.24, ust=w*.36; for(let i=0;i<24;i++){ const f=i/24; t.kutu(x-ew,x+ew,0,h*(i+1)/24,z+w+1.6-(w+1.6-ust)*f-.9,z+w+1.6-(w+1.6-ust)*f,{c:K.map(v=>v*(i%2?.9:1))}); } for(const e of [-1,1]) s.sekiz([[x+e*ew-.4,0,z+w+1.9],[x+e*ew+.4,0,z+w+1.9],[x+e*ew+.4,0,z],[x+e*ew-.4,0,z],[x+e*ew-.4,h+.3,z+ust+.4],[x+e*ew+.4,h+.3,z+ust+.4],[x+e*ew+.4,h+.3,z],[x+e*ew-.4,h+.3,z]],{c:kz});
      const T1=(X,W)=>{ t.kutu(X-W,X+W,h,h+W*1.5,z-W*.8,z+W*.6,{c:K}); s.yuzKoyu(X,h+W*.6,z+W*.6,W*.36,W*1.2,0); s.kutu(X-W-.2,X+W+.2,h+W*1.5,h+W*1.8,z-W*.8-.2,z+W*.6+.2,{c:kz}); t.kesik(X,z-W*.1,h+W*1.8,h+W*3.1,W,W*.7,W*.72,W*.45,{c:K}); for(const u of [-.55,0,.55]) s.kule(X+u*W,z+W*.52,.16*W,.16*W,h+W*2.2,h+W*2.21,{c:sa},10); s.kutu(X-W*.7,X+W*.7,h+W*3.1,h+W*3.8,z-W*.12,z+W*.02,{c:ye}); };
      if(tap===2){ T1(x-w*.17,w*.13); T1(x+w*.17,w*.13); } else T1(x,w*.2); return h; };
    BX.forEach((x,i)=>{ const h=i%3?12.8:14.5, r=i%3?2.3:2.7; let y=0; for(let q=0;q<4;q++){ t.kesik(x,Z-1.2,y,y+h/4-.5,r+1.0-.26*q,r+1.0-.26*q,r+.8-.26*q,r+.8-.26*q,{c:K}); s.kesik(x,Z-1.2,y+h/4-.5,y+h/4,r+.95-.26*q,r+.95-.26*q,r+.95-.26*q,r+.95-.26*q,{c:q%2?kz:ye}); y+=h/4; } t.kesik(x,Z-1.2,h,h+1.2,.7,.7,1.0,1.0,{c:K}); });
    for(const e of [-1,1]){ const a=e*15,b=e*46; t.sekiz([[Math.min(a,b),0,Z-1.6],[Math.max(a,b),0,Z-1.6],[Math.max(a,b),0,Z-5.4],[Math.min(a,b),0,Z-5.4],[Math.min(a,b),9,Z-2.8],[Math.max(a,b),9,Z-2.8],[Math.max(a,b),9,Z-5.4],[Math.min(a,b),9,Z-5.4]],{c:K}); s.kutu(Math.min(a,b),Math.max(a,b),9,9.7,Z-5.5,Z-2.6,{c:kz}); piramit(e*30,Z-16,8,4,13); }
    piramit(0,Z-33,16,7,27,2); piramit(-19,Z-27,7.5,4,15); piramit(20,Z-29,8.5,5,17);
    return {bayrak:[[-8.4,Z-2,11.4],[8.4,Z-2,11.4],[0,Z-37,30]],nobet:0,ates:[[-12.6,15.8,Z-1.2],[12.6,15.8,Z-1.2],[-4.2,14.1,Z-1.2],[4.2,14.1,Z-1.2]]}; },
  /* Hint: kızıl kumtaşı, mermer kubbeler, çatri köşkleri */
  "5"(t,s){ const K=[1.2,.66,.48], mr=[1.08,1.04,.97], ac=[1.24,.80,.60];
    surlar(j=>[t,j===6?K.map(v=>v*1.16):K],(a,b,o)=>{ const n=2; for(let i=0;i<n;i++){ const x=a+(b-a)*(i+.5)/n, w=(b-a)/n*.42; t.kutu(x-w,x+w,H,H+.75,Z-.6,Z+.12,{...o,c:K}); for(const [q,y0,y1] of [[.86,.75,1.15],[.5,1.15,1.5]]) t.kutu(x-w*q,x+w*q,H+y0,H+y1,Z-.6,Z+.12,{...o,c:K}); } });
    const catri=(x,y,z,r,sg=0)=>{ s.kule(x,z,r*1.15,r*1.15,y,y+.25,{c:ac},8); for(let i=0;i<8;i++){ const a=(i+.5)/8*6.283; s.kule(x+Math.sin(a)*r*.92,z+Math.cos(a)*r*.92,.11*r,.1*r,y+.25,y+r*1.35,{c:ac},6,false); } s.kule(x,z,r*1.42,r*1.05,y+r*1.35,y+r*1.55,{c:ac},8); s.kubbe(x,y+r*1.55,z,r,r*(sg?1.35:1.0),{c:mr},sg,24); s.alem(x,y+r*(sg?2.85:2.5),z,r*.6); };
    BX.forEach((x,i)=>{ const h=i%3?12.6:14.4, r=i%3?2.35:2.75; t.kule(x,Z-1.2,r*1.2,r,0,h,{c:K},24,false); for(const y of [.3,.6]) t.kule(x,Z-1.2,r*1.16,r*1.16,h*y,h*y+.4,{c:ac},24,false); t.kule(x,Z-1.2,r,r*1.22,h,h+.7,{c:ac},24,false); t.kule(x,Z-1.2,r*1.22,r*1.22,h+.7,h+1.4,{c:K},24); catri(x,h+1.4,Z-1.2,r*.78); for(let q=0;q<5;q++){ const a=(q-2)*.5; t.kemer(x+Math.sin(a)*r*1.12,h*.7,Z-1.2+Math.cos(a)*r*1.12,.24,1.3,a); } });
    for(const e of [-1,1]){ const a=e*15,b=e*46; t.kutu(Math.min(a,b),Math.max(a,b),0,H-.6,Z-5.4,Z-2.6,{c:K}); for(let x=16;x<46;x+=1.5) t.kutu(e*x-.45,e*x+.45,H-.6,H+.6,Z-3.2,Z-2.6,{c:K}); for(const [x,h] of [[27,13],[40,14]]){ t.kule(e*x,Z-3.8,3.1,2.7,0,h,{c:K},24,false); t.kule(e*x,Z-3.8,2.7,3.1,h,h+.7,{c:ac},24); catri(e*x,h+.7,Z-3.8,2); } }
    // saray: üç soğan kubbe, cepheler, ince kuleler
    const cz=Z-31; t.kutu(-18,18,0,13,cz-8,cz+8,{c:K}); s.kutu(-18.4,18.4,12.8,13.5,cz-8.4,cz+8.4,{c:ac}); for(let i=0;i<11;i++) s.kemer(-15.5+i*3.1,8.4,cz+8,.95,3.4,0); s.kutu(-7,7,0,20,cz-6.5,cz+8.6,{c:mr}); s.kutu(-7.4,7.4,19.8,20.4,cz-6.9,cz+9,{c:mr.map(v=>v*.82)}); s.kemer(0,8.5,cz+8.6,3.2,9.4,0); for(const e of [-1,1]) for(const y of [10,14.6]) s.kemer(e*5.2,y,cz+8.6,.9,2.9,0);
    s.kule(0,cz+1,4.3,4.2,20.4,23,{c:mr},28,false); s.kubbe(0,23,cz+1,4.6,7.4,{c:mr},1,40); s.alem(0,30.2,cz+1,2.4); for(const e of [-1,1]){ s.kule(e*12.6,cz+2,2.6,2.6,13.5,15.4,{c:mr},24,false); s.kubbe(e*12.6,15.4,cz+2,2.8,4.4,{c:mr},1,32); s.alem(e*12.6,19.7,cz+2,1.5); catri(e*5.9,20.4,cz+6.8,1.35,1); catri(e*17,13.5,cz+6.6,1.3); s.kule(e*21,cz+6,1.35,1.0,0,25,{c:mr},16,false); for(const y of [9,17,25]) s.kule(e*21,cz+6,1.05,1.6,y-.6,y,{c:mr.map(v=>v*.85)},16); catri(e*21,25,cz+6,1.05); }
    return {bayrak:[[-8.4,Z-2,11.6],[8.4,Z-2,11.6],[-26,Z-6,12],[26,Z-6,12]],nobet:2}; },
  /* Afrika: kerpiç surlar, ahşap hatıllı Sudan mimarisi */
  "6"(t,s){ const K=[.50,.315,.18], ko=[.40,.25,.14], ah=[.28,.17,.09], ak=[.8,.72,.58], kn=(x,y,z,r,h)=>{ s.egri((u,v)=>{ const a=u*6.2832, R=r*Math.pow(1-v,.62)*(1+.04*Math.sin(a*5)); return [x+Math.sin(a)*R,y+h*v,z+Math.cos(a)*R]; },12,6,{c:K}); s.kubbe(x,y+h*.96,z,r*.22,r*.42,{c:ak},.4,8); }, hatil=(x,y,z,w,n,a=0)=>{ for(let i=0;i<n;i++){ const u=(i+.5)/n*2-1, c=Math.cos(a), q=Math.sin(a), X=x+u*w*c, Zz=z-u*w*q; s.kutu(X-.09+q*.0-(q?.55:0),X+.09+(q?.55:0),y-.09,y+.09,Zz-(q?.09:.05),Zz+(q?.09:.62),{c:ah}); } };
    surlar(()=>[s,K],(a,b,o,i)=>{ const x=(a+b)/2,w=(b-a)*.42; s.kesik(x,Z-.6,H,H+1.6,w,.6,w*.35,.3,{...o,c:K}); if(i%2) s.kutu(x-.09,x+.09,8.1,8.28,Z,Z+.7,{...o,c:ah}); s.kutu(x-.09,x+.09,5.4+(i%2)*.0,5.58,Z,Z+.75,{...o,c:ah}); },.8);
    const kule=(x,z,r,h)=>{ s.kesik(x,z,0,h,r*1.4,r*1.4,r*.86,r*.86,{c:K}); for(const e of [-1,1]) for(const f of [-1,1]){ s.kesik(x+e*r*.95,z+f*r*.95,0,h+.6,r*.42,r*.42,r*.2,r*.2,{c:ko}); kn(x+e*r*.80,h+.4,z+f*r*.80,r*.26,1.7); } kn(x,h,z,r*.6,r*1.7); for(let i=0;i<4;i++) hatil(x,h*(.35+.17*i),z+r*(1.2-.09*i),r*.7,4); s.yuzKoyu(x,h*.9,z+r*.93,.22,.8,0); };
    BX.forEach((x,i)=>kule(x,Z-1.4,i%3?2.2:2.6,i%3?13:14.8)); for(const e of [-1,1]){ const a=e*15,b=e*46; s.sekiz([[Math.min(a,b),0,Z-1.8],[Math.max(a,b),0,Z-1.8],[Math.max(a,b),0,Z-5.4],[Math.min(a,b),0,Z-5.4],[Math.min(a,b),9.4,Z-2.8],[Math.max(a,b),9.4,Z-2.8],[Math.max(a,b),9.4,Z-5.4],[Math.min(a,b),9.4,Z-5.4]],{c:K}); for(let x=16.5;x<46;x+=2.4) kn(e*x,9.3,Z-3.6,.55,1.5); hatil(e*30,7,Z-2.6,14,16); kule(e*27,Z-3.8,2.6,13.5); kule(e*41,Z-5,2.8,14.5); }
    // ulu cami ve saray
    const cz=Z-28; s.kutu(-17,17,0,14.5,cz-12,cz,{c:K}); for(let i=0;i<15;i++){ const x=-16.3+i*2.33; s.kesik(x,cz+.3,0,15.2,.62,.8,.36,.4,{c:ko}); kn(x,15,cz+.2,.42,2.2); } for(const y of [5.5,8.5,11.5]) hatil(0,y,cz+.5,16.4,28);
    for(const [x,h,r] of [[0,23,3.0],[-9.3,20,2.5],[9.3,20,2.5]]){ s.kesik(x,cz+.8,0,h,r*1.25,r,r*.8,r*.66,{c:K}); for(let i=0;i<5;i++) hatil(x,h*(.62+.08*i),cz+.8+r*.74,r*.78,5); kn(x,h-.1,cz+.8,r*.66,r*1.9); for(const e of [-1,1]) kn(x+e*r*.66,h-.3,cz+.8+r*.4,r*.2,1.6); s.yuzKoyu(x,h*.56,cz+.8+r*.93,.3,1.3,0); }
    for(const [x,z,w,h] of [[-28,Z-22,6,9.5],[29,Z-23,6.5,10],[-36,Z-32,5,12]]){ s.kesik(x,z,0,h,w,w*.8,w*.94,w*.74,{c:ko}); for(let i=-2;i<=2;i++) kn(x+i*w*.42,h-.1,z+w*.7,.5,1.4); hatil(x,h*.7,z+w*.77,w*.85,9); for(const u of [-.5,.5]) s.yuzKoyu(x+u*w,h*.45,z+w*.785,.4,1.2,0); }
    return {bayrak:[[-8.4,Z-2,11.4],[8.4,Z-2,11.4],[-26,Z-6,12],[26,Z-6,12]],nobet:0}; }
};
/* bir mimariyi kurar: taş, sıva ve kiremit kalıpları + bayrak yerleri */
export function kaleKalip(stil){ tohum=7; const t=new Tas(), s=new Tas(), k=new Tas(), b=(STIL[stil]||STIL["-1"])(t,s,k); return {tas:t.bos?null:t.bitir(),siva:s.bos?null:s.bitir(),kiremit:k.bos?null:k.bitir(),...b}; }
