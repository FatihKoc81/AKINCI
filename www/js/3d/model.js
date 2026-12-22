/* AKINCI 3D — asker, at, top ve yapı modelleri. Hepsi bu dosyada kodla üretilir (dışarıdan model yok). */
import * as T from "../../vendor/three.module.min.js";
const renk = h => { const c = new T.Color(h); return [c.r,c.g,c.b]; };
const YOK = [0,0,0,0];

/* Kesitlerden organik gövde: nokta = [x,y,z,yanYarıçap,dikYarıçap] */
export function yol(n, seg=9, kapak=true, yan){
  const p=[], ix=[], X=yan?new T.Vector3(...yan):new T.Vector3(1,0,0), t=new T.Vector3(), B=new T.Vector3(), N=n.length;
  for(let i=0;i<N;i++){ const a=n[Math.max(0,i-1)], b=n[Math.min(N-1,i+1)]; t.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(); B.crossVectors(t,X).normalize();
    for(let j=0;j<seg;j++){ const q=j/seg*Math.PI*2, c=Math.cos(q)*n[i][3], s=Math.sin(q)*n[i][4]; p.push(n[i][0]+X.x*c+B.x*s, n[i][1]+X.y*c+B.y*s, n[i][2]+X.z*c+B.z*s); } }
  for(let i=0;i<N-1;i++) for(let j=0;j<seg;j++){ const a=i*seg+j,b=i*seg+(j+1)%seg,c=a+seg,d=b+seg; ix.push(a,b,c,b,d,c); }
  if(kapak){ const k=p.length/3; p.push(n[0][0],n[0][1],n[0][2],n[N-1][0],n[N-1][1],n[N-1][2]); for(let j=0;j<seg;j++){ ix.push(k,(j+1)%seg,j); ix.push(k+1,(N-1)*seg+j,(N-1)*seg+(j+1)%seg); } }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(p,3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const _m=new T.Matrix4(), _e=new T.Euler(), _q=new T.Quaternion(), _p=new T.Vector3(), _s=new T.Vector3();
const yer=(g,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{ g.applyMatrix4(_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz))); return g; };
export const kutu=(w,h,d,...a)=>yer(new T.BoxGeometry(w,h,d),...a);
export const kure=(r,x,y,z,sx=1,sy=1,sz=1,a=9,b=7)=>yer(new T.SphereGeometry(r,a,b),x,y,z,0,0,0,sx,sy,sz);
export const boru=(r1,r2,h,n,...a)=>yer(new T.CylinderGeometry(r1,r2,h,n),...a);
export const halka=(R,r,n,...a)=>yer(new T.TorusGeometry(R,r,5,n),...a);

export class Kalip {
  constructor(){ this.p=[];this.n=[];this.c=[];this.s=[];this.a=[];this.b=[];this.i=[];this.v=0; }
  /* c: renk ya da (x,y,z,nx,ny,nz)=>renk ; r pürüz, m metal, t takım rengi ; A eklem, B vuruş/diz */
  ekle(g,o){ const P=g.attributes.position, N=g.attributes.normal, f=typeof o.c==="function"||o.c==="takim"?o.c:null, k=f?null:renk(o.c), A=o.A||YOK, B=o.B||YOK, r=o.r??.85, m=o.m||0;
    for(let i=0;i<P.count;i++){ const x=P.getX(i),y=P.getY(i),z=P.getZ(i),nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i);
      this.p.push(x,y,z); this.n.push(nx,ny,nz); let t=o.t||0, c=k; if(f){ let h=f; while(typeof h==="function") h=h(x,y,z,nx,ny,nz); if(h==="takim"){c=[1,1,1];t=1;} else c=renk(h); }
      const g0=(.78+.22*(ny*.5+.5))*(o.g||1); this.c.push(c[0]*g0,c[1]*g0,c[2]*g0); this.s.push(r,m,t); this.a.push(...(o.Af?o.Af(x,y,z):A)); this.b.push(...B); }
    if(g.index) for(const q of g.index.array) this.i.push(q+this.v); else for(let q=0;q<P.count;q++) this.i.push(q+this.v);
    this.v+=P.count; return this; }
  bitir(){ const g=new T.BufferGeometry(), F=T.Float32BufferAttribute; g.setAttribute("position",new F(this.p,3)); g.setAttribute("normal",new F(this.n,3)); g.setAttribute("color",new F(this.c,3)); g.setAttribute("aS",new F(this.s,3)); g.setAttribute("aA",new F(this.a,4)); g.setAttribute("aB",new F(this.b,4)); g.setIndex(this.i); return g; }
}

const TEN="#c08a63", CELIK="#b9c0c8", ORGU="#6f757c", ALTIN="#d9a63a", DERI="#5a3a22", KOYU="#1c1512";
const benek=(a,b)=>(x,y,z)=>{ const h=Math.sin(x*91+y*47)*Math.cos(z*83+y*61+x*13); return h>.25?a:b; };

function insan(b,o){
  const ox=o.x||0, oy=o.y||0, oz=o.z||0;
  const Y=(n,q,seg,yan)=>b.ekle(yol(n.map(p=>[p[0]+ox,p[1]+oy,p[2]+oz,p[3],p[4]]),seg||9,true,yan),q);
  const G=(g,q)=>b.ekle(g.translate(ox,oy,oz),q);
  const ek=(y,z,w,f)=>[y+oy,z+oz,w,f];
  const kol1=ek(1.42,0,.38,Math.PI), kol2=ek(1.42,0,.3,0), V=[o.vur??1.6,0,0,0], S=[o.vur2||0,0,0,0];
  // bacaklar
  for(const s of [-1,1]){ const f=s>0?0:Math.PI;
    if(o.binek){ Y([[s*.12,.98,.05,.13,.14],[s*.27,.86,-.14,.125,.13],[s*.36,.72,-.32,.095,.1]],{c:o.salvar,r:.95}); Y([[s*.36,.76,-.32,.09,.09],[s*.38,.52,-.2,.07,.08],[s*.38,.3,-.12,.055,.06]],{c:o.cizme,r:.6}); Y([[s*.38,.29,-.05,.05,.05],[s*.39,.27,-.2,.055,.045],[s*.4,.27,-.31,.025,.02]],{c:o.cizme,r:.6}); }
    else { const A=ek(.93,0,.52,f), K=[0,.5+oy,oz,.8];
      Y([[s*.09,.99,0,.12,.13],[s*.115,.78,0,.135,.145],[s*.115,.58,-.01,.12,.13],[s*.11,.43,0,.075,.085]],{c:o.salvar,r:.95,A});
      Y([[s*.11,.5,0,.086,.096],[s*.11,.3,.015,.07,.08],[s*.11,.1,.01,.055,.062]],{c:o.cizme,r:.6,A,B:K}); Y([[s*.11,.055,.07,.05,.05],[s*.115,.05,-.09,.056,.048],[s*.118,.035,-.2,.028,.024]],{c:o.cizme,r:.6,A,B:K}); } }
  // etek + gövde
  const et=o.etek??.42, ser=o.serit;
  if(!o.binek){ const Af=(x,y)=>[1.02+oy,oz,.44*Math.min(1,Math.abs(x-ox)/.13)*Math.min(1,(1.05-(y-oy))/.4),x>ox?0:Math.PI];
    Y([[0,1.08,0,.175,.135],[0,.94,0,.205,.17],[0,.76,.01,.245,.225],[0,et+.06,.02,.285,.28]],{c:o.kaftan,r:o.kr??.92,m:o.km||0,Af},18); Y([[0,et+.065,.02,.287,.282],[0,et,.02,.29,.285]],{c:ser||o.kaftan,r:.8,Af},18);
    if(ser&&!o.gm){ Y([[0,1.44,-.128,.018,.008],[0,1.29,-.146,.02,.008],[0,1.14,-.132,.02,.008]],{c:ser,r:.5,m:.4},5); for(const s of [-1,1]) for(let i=0;i<4;i++) G(kutu(.075,.012,.012,s*.045,1.17+i*.065,-.137),{c:ser,r:.5,m:.4}); } }
  else for(const s of [-1,1]) Y([[s*.06,1.08,.03,.15,.13],[s*.24,.92,-.05,.16,.17],[s*.38,.66,-.1,.09,.2]],{c:o.kaftan,r:.9});
  Y([[0,1.0,0,.17,.13],[0,1.14,0,.165,.125],[0,1.29,-.005,.2,.14],[0,1.42,0,.2,.13],[0,1.49,.005,.14,.1],[0,1.55,.01,.07,.075]],{c:o.govde||o.kaftan,r:o.gr??o.kr??.92,m:o.gm||0},14);
  Y([[0,1.0,0,.182,.142],[0,1.05,0,.19,.15],[0,1.11,0,.18,.14]],{c:o.kusak||DERI,r:.9},12);
  if(o.pelerin) Y([[0,1.47,.07,.2,.06],[0,1.25,.15,.23,.05],[0,.95,.2,.26,.05],[0,.62,.26,.27,.045]],{c:o.pelerin,r:1,A:ek(1.4,.1,.16,1)},9);
  // baş
  Y([[0,1.5,.01,.06,.065],[0,1.6,0,.055,.06]],{c:TEN,r:.7},7);
  G(kure(.1,0,1.665,0,.94,1.2,1.08,10,8),{c:TEN,r:.62}); G(yol([[0,1.7,-.1,.012,.012],[0,1.655,-.118,.02,.018],[0,1.645,-.1,.02,.01]],6),{c:TEN,r:.62}); for(const s of [-1,1]){ G(kutu(.034,.012,.014,s*.038,1.69,-.1),{c:KOYU}); G(kutu(.044,.01,.016,s*.038,1.712,-.1,0,0,s*-.18),{c:o.sakal||"#3a2718"}); }
  if(o.sakal) { Y([[0,1.625,-.05,.078,.055],[0,1.585,-.07,.064,.045],[0,1.535,-.075,.034,.03],[0,1.5,-.07,.008,.01]],{c:o.sakal,r:1},9); Y([[-.055,1.625,-.092,.008,.01],[0,1.638,-.118,.014,.012],[.055,1.625,-.092,.008,.01]],{c:o.sakal,r:1},5,[0,0,1]); }
  baslik(Y,G,o.bas,o);
  // sağ kol (silah), sol kol
  const kc=o.kolr||o.kaftan, kr=o.gr??.9, km=o.kolm||0;
  Y([[.17,1.44,0,.085,.09],[.25,1.3,.02,.08,.085],[.28,1.14,.03,.062,.066]],{c:kc,r:kr,m:km,A:kol1,B:V},8); Y([[.28,1.16,.04,.06,.062],[.27,1.1,-.12,.05,.05],[.25,1.1,-.25,.042,.042]],{c:o.kolluk||kc,r:kr,m:km,A:kol1,B:V},8); G(kure(.046,.25,1.1,-.29,1,1,1,7,5),{c:TEN,r:.7,A:kol1,B:V});
  if(o.silah==="yay"){ Y([[-.17,1.44,0,.085,.09],[-.21,1.38,-.2,.07,.07],[-.2,1.36,-.42,.05,.05],[-.18,1.36,-.58,.042,.042]],{c:kc,r:kr,A:ek(1.42,0,.05,0)},8);
    const Q={c:"#6b3d1a",r:.5,A:ek(1.42,0,.05,0)}; Y([[-.18,1.95,-.5,.008,.01],[-.18,1.86,-.64,.014,.02],[-.18,1.6,-.72,.016,.026],[-.18,1.36,-.64,.018,.026],[-.18,1.12,-.72,.016,.026],[-.18,.86,-.64,.014,.02],[-.18,.77,-.5,.008,.01]],Q,5);
    Y([[-.18,1.95,-.5,.004,.004],[-.02,1.36,-.34,.004,.004],[-.18,.77,-.5,.004,.004]],{c:"#e8dcc0"},3); G(kutu(.12,.42,.1,.2,1.15,.2,.35,0,-.3),{c:"#7a2a1a",r:.8}); for(let i=0;i<4;i++) G(kutu(.012,.2,.012,.24+i*.02,1.42,.28,.35,0,-.3),{c:"#efe6cf"}); }
  else { Y([[-.17,1.44,0,.085,.09],[-.26,1.3,.0,.08,.085],[-.29,1.15,-.02,.062,.066]],{c:kc,r:kr,m:km,A:kol2,B:S},8); Y([[-.29,1.17,0,.06,.062],[-.27,1.12,-.14,.05,.05],[-.24,1.13,-.25,.042,.042]],{c:o.kolluk||kc,r:kr,m:km,A:kol2,B:S},8); G(kure(.046,-.24,1.13,-.28,1,1,1,7,5),{c:TEN,r:.7,A:kol2,B:S}); }
  if(o.omuz) for(const s of [-1,1]) G(kure(.1,s*.2,1.45,0,1.15,.75,1.1,8,5),{c:o.omuz,r:.35,m:.85});
  silah(Y,G,o,kol1,V); kalkan(Y,G,o,kol2,S);
}
function baslik(Y,G,b,o){
  if(b==="bork"){ Y([[0,1.72,0,.112,.122],[0,1.77,0,.116,.126]],{c:ALTIN,r:.35,m:.9},12); Y([[0,1.76,0,.112,.12],[0,1.9,0,.114,.118],[0,2.06,.01,.108,.1],[0,2.16,.05,.1,.075],[0,2.17,.12,.095,.05]],{c:"#efe9da",r:1},12);
    Y([[0,2.17,.09,.095,.03],[0,2.08,.17,.1,.022],[0,1.86,.19,.105,.018],[0,1.62,.18,.1,.014]],{c:"#efe9da",r:1},8); G(kutu(.03,.2,.02,0,1.87,-.125),{c:ALTIN,r:.3,m:.9}); Y([[0,1.95,-.135,.012,.008],[0,2.12,-.15,.03,.008],[0,2.28,-.11,.006,.004]],{c:"#ffffff"},5); }
  else if(b==="sarik"){ const f=(x,y,z)=>Math.sin(Math.atan2(z,x)*5+y*46)>.1?(o.sar1||"#f1e6e2"):(o.sar2||"#c9667a"); Y([[0,1.71,0,.11,.12],[0,1.745,0,.165,.175],[0,1.81,0,.19,.2],[0,1.88,0,.175,.185],[0,1.93,0,.11,.12]],{c:f,r:1},18); Y([[0,1.9,0,.1,.11],[0,1.99,0,.075,.08],[0,2.03,0,.02,.02]],{c:"#8f1a20",r:1},9); Y([[.06,1.86,-.19,.01,.008],[.07,2.02,-.21,.028,.008],[.09,2.16,-.17,.005,.004]],{c:"#fff"},5); }
  else if(b==="kalpak"){ Y([[0,1.7,0,.125,.135],[0,1.75,0,.15,.16],[0,1.83,0,.15,.16],[0,1.88,0,.12,.13]],{c:benek("#3b2a1c","#2a1d13"),r:1},12); Y([[0,1.86,0,.11,.12],[0,1.96,.03,.07,.08],[0,1.98,.12,.025,.03]],{c:"#9d1b22",r:1},9); }
  else if(b==="deli"){ Y([[0,1.7,0,.122,.132],[0,1.76,0,.14,.15],[0,1.9,.01,.125,.13],[0,2.0,.03,.06,.07]],{c:benek("#2b1a0c","#c58f48"),r:1},14); for(let i=-1;i<=1;i++) Y([[i*.05,1.92,.02,.012,.01],[i*.09,2.18,.05,.045,.01],[i*.13,2.42,.12,.03,.008],[i*.15,2.52,.18,.004,.004]],{c:(x,y)=>y>2.95+(o.y||0)-.6?"#2a2320":"#e9e2d2",r:1},6); }
  else if(b==="cicak"){ const m={c:o.migfer||CELIK,r:.28,m:.95}; Y([[0,1.69,0,.118,.13],[0,1.78,0,.12,.13],[0,1.88,0,.085,.092],[0,1.97,0,.03,.032],[0,2.06,0,.006,.006]],m,14); Y([[0,1.7,0,.126,.138],[0,1.735,0,.126,.138]],{c:ALTIN,r:.3,m:.95},14); G(kutu(.018,.13,.012,0,1.67,-.135),m); Y([[0,1.72,.03,.125,.12],[0,1.6,.05,.14,.12],[0,1.5,.06,.17,.13]],{c:ORGU,r:.5,m:.75},12); if(o.tug) Y([[0,2.02,.0,.01,.01],[0,2.16,.05,.035,.03],[0,2.02,.18,.05,.045],[0,1.84,.23,.012,.012]],{c:o.tug,r:1},7); }
  else if(b==="nasal"){ const m={c:"#9aa1a8",r:.4,m:.9}; Y([[0,1.7,0,.118,.13],[0,1.8,0,.112,.124],[0,1.9,0,.07,.08],[0,1.97,0,.008,.008]],m,12); G(kutu(.024,.12,.014,0,1.67,-.13),m); Y([[0,1.73,.02,.12,.125],[0,1.6,.02,.125,.13],[0,1.5,.02,.17,.14]],{c:ORGU,r:.5,m:.75},12); }
  else if(b==="genis"){ const m={c:"#8d949b",r:.42,m:.9}; Y([[0,1.7,0,.21,.22],[0,1.735,0,.13,.14],[0,1.82,0,.115,.125],[0,1.89,0,.05,.055]],m,14); Y([[0,1.72,.03,.115,.12],[0,1.58,.03,.125,.13],[0,1.5,.02,.16,.13]],{c:ORGU,r:.5,m:.75},10); }
  else if(b==="kapali"){ const m={c:o.migfer||"#a4abb2",r:.32,m:.92}; Y([[0,1.5,0,.13,.14],[0,1.6,-.01,.128,.145],[0,1.74,0,.128,.138],[0,1.83,0,.1,.11],[0,1.87,0,.03,.03]],m,12); G(kutu(.2,.02,.02,0,1.69,-.135),{c:KOYU}); G(kutu(.016,.2,.014,0,1.63,-.15),{c:o.serit||ALTIN,r:.3,m:.9}); Y([[0,1.85,.0,.01,.012],[0,2.02,.03,.02,.06],[0,2.0,.16,.018,.06],[0,1.86,.24,.006,.012]],{c:"takim",r:1},7); }
}
function silah(Y,G,o,A,B){
  const q={A,B};
  if(o.silah==="kilic"){ Y([[.25,1.03,-.27,.014,.018],[.25,1.17,-.31,.014,.018]],{c:KOYU,r:.6,...q},5); G(kutu(.03,.02,.16,.25,1.18,-.31,-.3),{c:ALTIN,r:.3,m:.9,...q}); Y([[.25,1.18,-.31,.007,.024],[.25,1.42,-.41,.007,.027],[.25,1.68,-.46,.006,.026],[.25,1.92,-.42,.004,.02],[.25,2.04,-.36,.001,.003]],{c:"#dfe5ea",r:.18,m:1,...q},6); }
  else if(o.silah==="duz"){ G(kutu(.2,.025,.03,.25,1.17,-.31),{c:"#8a7a50",r:.4,m:.9,...q}); Y([[.25,1.02,-.28,.014,.014],[.25,1.17,-.31,.012,.012]],{c:KOYU,...q},5); Y([[.25,1.17,-.31,.024,.007],[.25,1.6,-.43,.02,.006],[.25,1.96,-.53,.012,.005],[.25,2.04,-.55,.001,.001]],{c:"#d3d9de",r:.2,m:1,...q},6); }
  else if(o.silah==="mizrak"||o.silah==="kargi"){ const L=o.silah==="kargi"?1.35:1, h=o.binek?.1:0; const P=t=>[.27,1.1+h+(t*(o.binek?.12:.62))*L,-.3-t*(o.binek?1.5:1.05)*L]; const a=P(-.75),m=P(.5),z=P(1.15),u=P(1.38);
    Y([[...a,.016,.016],[...m,.016,.016],[...z,.012,.012]],{c:"#6a4a28",r:.8,...q},5); Y([[...z,.012,.012],[z[0],z[1]+(u[1]-z[1])*.35,z[2]+(u[2]-z[2])*.35,.035,.01],[...u,.001,.001]],{c:"#e2e8ec",r:.18,m:1,...q},6); const w=P(1.02), w2=P(.86); Y([[...w,.02,.02],[w2[0],w2[1]-.05,w2[2],.05,.045],[w2[0],w2[1]-.18,w2[2]+.03,.01,.01]],{c:o.puskul||(()=>"takim"),r:1,...q},6); }
  else if(o.silah==="fitil"){ Y([[.25,.7,-.3,.014,.014],[.25,1.9,-.36,.012,.012]],{c:"#6a4a28",...q},5); G(kure(.04,.25,1.92,-.36),{c:"#ffb45a",r:1,...q}); }
}
function kalkan(Y,G,o,A,B){
  const X=-.27, q={A,B}; if(o.kalkan==="yuvarlak"){ const Hk=[[.3,-.33,.29,-.352,ALTIN,.3,.9],[.27,-.352,.2,-.378,o.kalkanR||"#8d151c",.75,0],[.2,-.378,.18,-.383,ALTIN,.3,.9],[.18,-.383,.1,-.396,"#1f4a56",.75,0],[.1,-.396,.085,-.4,ALTIN,.3,.9],[.085,-.4,.0,-.44,"#c7ccd2",.25,1]];
    for(const [r0,z0,r1,z1,c,p,m] of Hk) Y([[X,1.14,z0,r0,r0],[X,1.14,z1,Math.max(.002,r1),Math.max(.002,r1)]],{c,r:p,m,...q},22); G(boru(.29,.29,.012,20,X,1.14,-.325,Math.PI/2),{c:"#4a2f1a",...q}); }
  else if(o.kalkan==="damla"){ const n=(k,z)=>[[X,1.5,z+.02,.05*k,.01],[X,1.46,z,.165*k,.022],[X,1.3,z-.012,.2*k,.028],[X,1.1,z-.016,.185*k,.028],[X,.85,z-.008,.11*k,.022],[X,.66,z+.01,.01,.008]]; Y(n(1.09,-.325),{c:"#8a8f96",r:.4,m:.85,...q},16); Y(n(.97,-.342),{c:"takim",r:.65,...q},16); Y([[X,1.44,-.366,.022,.006],[X,1.2,-.378,.026,.006],[X,.8,-.366,.018,.006]],{c:"#e4dcc8",r:.6,...q},5); G(kure(.05,X,1.2,-.38),{c:"#c0c5ca",r:.25,m:1,...q}); }
}
function at(b,o){
  const e=(n,q,s)=>b.ekle(yol(n,s||9),q), g=o.govde, H={c:g,r:.62}, Nk=[1.3,-.6,.09,1];
  e([[0,1.24,.86,.08,.12],[0,1.29,.78,.2,.24],[0,1.29,.52,.275,.31],[0,1.23,.12,.27,.3],[0,1.22,-.28,.265,.315],[0,1.28,-.58,.215,.32],[0,1.36,-.78,.11,.18]],H,14);
  e([[0,1.32,-.56,.15,.3],[0,1.56,-.8,.115,.215],[0,1.82,-1.0,.085,.155],[0,1.98,-1.1,.075,.12]],{...H,A:Nk},10);
  e([[0,2.02,-1.05,.07,.09],[0,1.95,-1.2,.088,.125],[0,1.8,-1.4,.064,.085],[0,1.68,-1.55,.055,.066],[0,1.64,-1.6,.03,.035]],{...H,A:Nk},9);
  for(const s of [-1,1]){ e([[s*.05,2.05,-1.08,.025,.02],[s*.06,2.2,-1.09,.004,.004]],{...H,A:Nk},5); b.ekle(kure(.016,s*.08,1.93,-1.26),{c:"#0a0605",r:.2,A:Nk}); }
  e([[0,1.52,-.42,.02,.08],[0,1.82,-.72,.03,.13],[0,2.1,-.98,.025,.09],[0,2.1,-1.14,.018,.04]],{c:o.yele,r:1,A:Nk},6);
  e([[0,1.36,.85,.05,.05],[0,1.2,1.03,.075,.085],[0,.85,1.12,.07,.08],[0,.48,1.1,.012,.02]],{c:o.yele,r:1,A:[1.35,.86,.28,0]},7);
  const by=o.sekil||0; const bacak=(x,z,f,on)=>{ const A=[1.18,z,.62,f], K=[0,.68,on?z:z+.1,1.15], c={c:(X,y)=>y<.09?"#17110d":by&&y<.42?"#e6e0d6":g,r:.65};
    if(on){ e([[x,1.28,z,.12,.17],[x,.96,z,.095,.12],[x,.66,z,.064,.074]],{...c,A}); e([[x,.71,z,.066,.074],[x,.42,z+.01,.044,.052],[x,.15,z,.05,.058],[x,.09,z-.02,.062,.072],[x,0,z-.04,.08,.092]],{...c,A,B:K}); }
    else { e([[x,1.32,z,.155,.25],[x,.98,z+.02,.11,.155],[x,.68,z+.12,.064,.078]],{...c,A}); e([[x,.73,z+.12,.064,.074],[x,.4,z+.1,.045,.054],[x,.14,z+.08,.05,.058],[x,.09,z+.05,.062,.072],[x,0,z+.03,.08,.092]],{...c,A,B:K}); } };
  bacak(.14,-.52,0,1); bacak(-.14,-.52,.7,1); bacak(.15,.56,3.5,0); bacak(-.15,.56,4.2,0);
  if(o.zirh){ e([[0,1.12,.92,.2,.42],[0,1.12,.6,.32,.5],[0,1.08,.1,.33,.5],[0,1.1,-.4,.32,.5],[0,1.2,-.8,.2,.42]],{c:(x,y)=>y<.72?o.ortu2||ALTIN:"takim",r:.9,A:[1.4,0,.03,0]},16); e([[0,1.4,-.66,.17,.31],[0,1.72,-.92,.12,.2],[0,2.0,-1.06,.095,.15],[0,1.92,-1.25,.1,.13],[0,1.8,-1.4,.075,.095]],{c:()=>"takim",r:.9,A:Nk},10); }
  else { e([[0,1.27,.34,.285,.325],[0,1.24,.1,.29,.32],[0,1.24,-.34,.285,.33]],{c:(x,y,z)=>z>.27||z<-.27||y<1.02?ALTIN:o.ortu||"#8f1a20",r:.85},14); }
  b.ekle(kure(.2,0,1.52,.02,.95,.35,1.3,10,6),{c:DERI,r:.6}); // eyer
  const kz={c:"#4a1a12",r:.7,A:Nk}; e([[0,1.82,-1.36,.072,.02],[0,1.8,-1.39,.074,.02]],kz,8); for(const s of [-1,1]) e([[s*.07,1.78,-1.4,.006,.01],[s*.13,1.62,-.9,.006,.01],[s*.1,1.62,-.4,.006,.01]],kz,4);
}
function kanat(b,y){ for(const s of [-1,1]) for(let i=0;i<9;i++){ const a=i/8, x=s*(.12+a*.34), h=.95-a*.45; b.ekle(yol([[x*.6,y+.85+a*.05,.16,.012,.02],[x,y+1.25+h*.35,.3+a*.06,.05,.012],[x*1.25,y+1.25+h*.85,.42+a*.12,.045,.01],[x*1.4,y+1.3+h*1.05,.5+a*.14,.006,.004]],6),{c:(X,Y)=>Y>y+1.25+h*.7?"#2b241f":"#d9d0bd",r:1,A:[y+1,.1,.05,i*.4]}); } }
function top(b,o){
  const br={c:o.metal,r:.38,m:.9}, e=(n,q,s)=>b.ekle(yol(n,s||14),q);
  e([[0,.86,1.02,.03,.03],[0,.87,.95,.09,.09],[0,.88,.84,.25,.25],[0,.9,.6,.265,.265],[0,.99,-.2,.225,.225],[0,1.1,-1.1,.18,.18],[0,1.13,-1.36,.19,.19],[0,1.14,-1.42,.235,.235],[0,1.15,-1.5,.235,.235]],br,18); b.ekle(boru(.12,.12,.02,14,0,1.151,-1.505,Math.PI/2+.12),{c:"#050505",r:1});
  for(const [z,y,r] of [[.7,.895,.285],[.1,.955,.262],[-.5,1.03,.222]]) e([[0,y,z+.04,r,r],[0,y+.006,z-.04,r,r]],{...br,c:ALTIN},18);
  const ah={c:"#5b3d22",r:.85}; for(const s of [-1,1]){ b.ekle(kutu(.12,.3,2.1,s*.34,.72,.35,.16),ah); b.ekle(kutu(.13,.04,2.1,s*.34,.885,.35,.16),{c:"#2d2a28",r:.5,m:.7}); } b.ekle(kutu(.8,.12,.14,0,.6,.0),ah); b.ekle(kutu(.8,.12,.14,0,.42,1.2),ah);
  for(const s of [-1,1]){ const A=[.62,-.12,1,99], x=s*.56; b.ekle(halka(.56,.065,22,x,.62,-.12,0,Math.PI/2),{c:"#4a3119",r:.85,A}); b.ekle(halka(.62,.022,22,x,.62,-.12,0,Math.PI/2),{c:"#2b2b2d",r:.45,m:.85,A}); b.ekle(boru(.11,.11,.2,10,x,.62,-.12,0,0,Math.PI/2),{c:"#3a2615",r:.7,A}); for(let i=0;i<5;i++) b.ekle(kutu(.05,1.08,.06,x,.62,-.12,i*Math.PI/5),{c:"#5b3d22",r:.85,A}); }
  for(let i=0;i<6;i++) b.ekle(kure(.12,.95+(i%3)*.22,.12+(i>2?.2:0),1.1+(i>2?.08:0)),{c:"#4c4a47",r:.9});
  for(const c of o.ekip) insan(b,c);
}

const O={ // Osmanlı
  solak:b=>insan(b,{salvar:"#2b4468",cizme:"#b98a2e",kaftan:"#1f3f63",serit:ALTIN,kusak:"#b3202a",sakal:"#33231a",bas:"sarik",silah:"mizrak",puskul:"#b3202a",vur:.55,kalkan:"yuvarlak",kolluk:"#d8cdb4"}),
  yeniceri:b=>insan(b,{salvar:"#24406e",cizme:"#c79b2c",kaftan:"#a5161d",serit:ALTIN,kusak:"#e3d6b8",sakal:"#2a1a10",bas:"bork",silah:"kilic",kalkan:"yuvarlak",kolluk:"#e6ddc8"}),
  akinci:b=>{ at(b,{govde:"#6b3f22",yele:"#1a110b",ortu:"#2f5a3a"}); insan(b,{binek:1,y:.56,salvar:"#6b2020",cizme:"#5a3a22",kaftan:"#355a34",serit:ALTIN,kusak:"#b3202a",sakal:"#3b281b",bas:"kalpak",silah:"yay",kolluk:DERI,vur:.25}); },
  deli:b=>{ at(b,{govde:"#2e1e16",yele:"#0d0907",ortu:"#8f1a20"}); insan(b,{binek:1,y:.56,salvar:"#8f1a20",cizme:"#c79b2c",kaftan:benek("#2b1a0c","#c08a45"),govde:benek("#2b1a0c","#c08a45"),kusak:"#8f1a20",sakal:"#2a1c14",bas:"deli",silah:"kargi",puskul:"#b3202a",vur:.3,kalkan:"yuvarlak",kolr:"#a3161c"}); kanat(b,.56); },
  boru:b=>{ at(b,{govde:"#b8b4ac",yele:"#6b6760",ortu:"#17386a"}); insan(b,{binek:1,y:.56,salvar:"#1a2b48",cizme:"#2a2320",kaftan:"#17386a",serit:"#c9d2da",govde:"#8f979f",gr:.38,gm:.9,kusak:"#c9a24a",sakal:"#2a2018",bas:"cicak",migfer:"#d8b04a",tug:"#e9e4da",silah:"kilic",kalkan:"yuvarlak",pelerin:benek("#6f6c68","#a39f98"),omuz:"#c9d0d6"}); },
  top:b=>top(b,{metal:"#a17a3c",ekip:[{x:1.05,z:.35,salvar:"#24406e",cizme:"#5a3a22",kaftan:"#a5161d",serit:ALTIN,kusak:"#e3d6b8",sakal:"#33231a",bas:"kalpak",silah:"fitil",vur:.9},{x:-1.05,z:.7,salvar:"#6b2020",cizme:"#c79b2c",kaftan:"#355a34",kusak:"#b3202a",sakal:"#2a1a10",bas:"sarik",sar1:"#efe9da",sar2:"#cfc6b2",vur:.2}]})
};
const D={ // karşı ordular: takım rengini üstlerinde taşır
  solak:b=>insan(b,{salvar:"#4a4238",cizme:"#3a2a1c",kaftan:"takim",serit:"#d9cfb6",etek:.55,govde:ORGU,gr:.5,gm:.75,kusak:DERI,sakal:"#4a3018",bas:"genis",silah:"mizrak",puskul:"#d9cfb6",vur:.55,kalkan:"damla",kolr:ORGU,kolm:.7}),
  yeniceri:b=>insan(b,{salvar:"#3a3a40",cizme:"#3a2a1c",kaftan:"takim",serit:"#d9cfb6",etek:.5,govde:ORGU,gr:.5,gm:.75,kusak:DERI,bas:"nasal",sakal:"#5a3a1c",silah:"duz",kalkan:"damla",kolr:ORGU,kolm:.7,omuz:"#9aa1a8"}),
  akinci:b=>{ at(b,{govde:"#4a2f1e",yele:"#17100b",ortu:"#4a4238"}); insan(b,{binek:1,y:.56,salvar:"#4a4238",cizme:"#3a2a1c",kaftan:"takim",kusak:DERI,sakal:"#4a3018",bas:"nasal",silah:"yay",kolluk:DERI,vur:.25}); },
  deli:b=>{ at(b,{govde:"#3a2a20",yele:"#14100d",zirh:1,ortu2:"#d9cfb6"}); insan(b,{binek:1,y:.56,salvar:ORGU,cizme:"#8a9097",kaftan:"takim",govde:"takim",kusak:DERI,bas:"kapali",silah:"kargi",vur:.3,kalkan:"damla",kolr:"#a4abb2",kolm:.85,gr:.4,omuz:"#a4abb2"}); },
  boru:b=>{ at(b,{govde:"#15110f",yele:"#070504",zirh:1,ortu2:ALTIN}); insan(b,{binek:1,y:.56,salvar:ORGU,cizme:"#c9a24a",kaftan:"takim",serit:ALTIN,govde:"#c4cad0",gr:.3,gm:.95,kusak:ALTIN,bas:"kapali",migfer:"#d8b04a",silah:"duz",kalkan:"damla",kolr:"#c4cad0",kolm:.9,omuz:"#d8b04a",pelerin:()=>"takim"}); },
  top:b=>top(b,{metal:"#4a4c50",ekip:[{x:1.05,z:.35,salvar:"#4a4238",cizme:"#3a2a1c",kaftan:"takim",kusak:DERI,sakal:"#4a3018",bas:"genis",silah:"fitil",vur:.9},{x:-1.05,z:.7,salvar:"#3a3a40",cizme:"#3a2a1c",kaftan:"takim",kusak:DERI,bas:"nasal",vur:.2}]})
};
export function birimModel(tur,taraf){ const b=new Kalip(); (taraf===1?O:D)[tur](b); return b.bitir(); }
export const sabitKalip=()=>new Kalip();
