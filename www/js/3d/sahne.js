/* AKINCI 3D — savaş sahnesi (three.js). savas.js oyun mantığını yürütür, bu dosya yalnızca çizer. */
import * as T from "../../vendor/three.module.min.js";
import { birimModel, bustModel, sabitKalip, yol, kutu, kure, boru, halka } from "./model.js";
import { gemiModel, suKur, dalga, GUVERTE, YERLER } from "./deniz.js";

const LX=x=>(x-180)*.078, LZ=y=>(y-78)/476*48-25, YER=[72,180,288].map(LX), ONCEPHE=-26.5;
const TUR=["solak","yeniceri","akinci","deli","top","boru"], ADET={solak:5,yeniceri:5,akinci:3,deli:3,boru:3,top:1}, OLCEK={solak:1.55,yeniceri:1.6,akinci:1.42,deli:1.5,boru:1.6,top:1.35};
const DIZI={5:[[0,-1.5],[-1.45,-.9],[1.45,-.9],[-.75,.75],[.8,.8]],3:[[0,-1.9],[-1.55,.9],[1.6,1.1]],1:[[0,0]]};
const rnd=(a,b)=>a+Math.random()*(b-a), kis=(v,a,b)=>Math.max(a,Math.min(b,v));
let tohum=7; const tr=()=>{ tohum=(tohum*16807)%2147483647; return tohum/2147483647; };
let R=null, sahne, kam, genis=1, yuksek=1, saat=0, hazir=false, kayip=false;
const zaman={value:0}, hasar={value:0}, kirik={value:[-1,-1,-1,-1,-1]};
const birim={}, M={}, doku={};
let denizG, batan=[], gunes, gokM, zeminM, kaleG, kampG, bizG, otG, karG, seritM, okI, gulleI, izI, parca, alev, bayrakBiz, bayrakDus, dusBezM, arazi="", tip="", seviye=0, kamMod=0, kamGec=1, kamP=new T.Vector3(), kamB=new T.Vector3(), cepheZ=16, cesetler=[], ucan=[], sars=0, hizOrt=16, kalite=2, bitis=0, zaferli=false;

/* ---- gölgelendirici ekleri ---- */
const ASKER_V=`
attribute vec3 aS; attribute vec4 aA; attribute vec4 aB; attribute vec4 iA; attribute vec3 iC;
varying vec3 vS; varying vec3 vTk; varying float vFl; varying vec3 vO;
void eklem(inout vec3 p, inout vec3 n){
  float f=iA.x, w=iA.y;
  if(aB.w!=0.){ float d=-max(0.,sin(f+aA.w+1.9))*aB.w*w; float c=cos(d),s=sin(d); vec2 q=p.yz-aB.yz; p.yz=aB.yz+vec2(q.x*c-q.y*s,q.x*s+q.y*c); n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c); }
  float a = aA.w>50. ? -f*1.0 : sin(f+aA.w)*aA.z*w + iA.z*aB.x;
  if(a!=0.){ float c=cos(a),s=sin(a); vec2 q=p.yz-aA.xy; p.yz=aA.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c); n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c); }
  p.y+=abs(sin(f))*w*.055;
}`;
const TAS_V=`
attribute vec3 aC; attribute vec4 aL; uniform float uK[5]; varying vec3 vDn;
void yikil(inout vec3 p, inout vec3 n){
  int l=int(aL.x+.5); if(l>4) return; float t=uK[l]-aL.y*.55; if(t<=0.) return;
  vec3 v=vec3((aL.z-.5)*5.,1.2+aL.w*3.4,1.5+aL.y*5.5); float yr=.3+aL.w*.9; float tf=(v.y+sqrt(v.y*v.y+19.6*max(0.,aC.y-yr)))/9.8; float tt=min(t,tf);
  vec3 c=aC+vec3(v.x*tt,v.y*tt-4.9*tt*tt,v.z*tt); float a=tt*(1.5+aL.y*4.); vec3 k=normalize(vec3(aL.y-.45,.3*aL.w,aL.z-.5)+.02); float co=cos(a),si=sin(a); vec3 q=p-aC;
  p=c+q*co+cross(k,q)*si+k*dot(k,q)*(1.-co); n=n*co+cross(k,n)*si+k*dot(k,n)*(1.-co);
}`;
const GURULTU=`float hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);} float gu(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const NRM="#include <beginnormal_vertex>", BAS="#include <begin_vertex>";
function askerMat(){
  const m=new T.MeshStandardMaterial({vertexColors:true}); m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>"+ASKER_V).replace(NRM,"vec3 objectNormal=vec3(normal); vec3 pE=vec3(position); eklem(pE,objectNormal);").replace(BAS,"vec3 transformed=pE; vS=aS; vTk=iC; vFl=iA.w; vO=position;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vS; varying vec3 vTk; varying float vFl; varying vec3 vO;"+GURULTU)
      .replace("#include <color_fragment>","#include <color_fragment>\n float gr=gu(vO*42.)*.55+gu(vO*8.)*.45; vec3 tk=mix(vTk,vec3(dot(vTk,vec3(.3,.59,.11))),.28)*.8; diffuseColor.rgb*=mix(vec3(1.),tk,vS.z); float gy=dot(diffuseColor.rgb,vec3(.3,.59,.11)); float kumas=step(vS.y,.1); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gy),.16*kumas)*mix(1.,.82,kumas); float kv=sin(atan(vO.x,vO.z)*11.+vO.y*3.)*smoothstep(1.1,.6,vO.y)*step(vS.x,.96)*step(.86,vS.x); diffuseColor.rgb*=1.+.16*kv; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.11,.065),smoothstep(.75,.0,vO.y+gr*.35-.12)*.55*kumas); diffuseColor.rgb*=mix(.66+.68*gr,.55+.9*step(.42,fract(vO.y*34.+floor(fract(vO.x*30.)*2.)*.5)),step(.6,vS.y)*step(.45,vS.x));")
      .replace("#include <roughnessmap_fragment>","float roughnessFactor=vS.x;").replace("#include <metalnessmap_fragment>","float metalnessFactor=vS.y;")
      .replace("#include <emissivemap_fragment>","totalEmissiveRadiance+=vec3(1.,.75,.5)*vFl*.55;"); };
  const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}); d.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>"+ASKER_V).replace(BAS,"vec3 transformed=vec3(position); vec3 nE=vec3(0.,1.,0.); eklem(transformed,nE);"); };
  return [m,d];
}
function tasMat(){
  const m=new T.MeshStandardMaterial({map:doku.tas,normalMap:doku.tasN,normalScale:new T.Vector2(1.1,1.1),roughness:.93,vertexColors:true}); m.onBeforeCompile=s=>{ s.uniforms.uK=kirik; s.uniforms.uH=hasar;
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>"+TAS_V).replace(NRM,"vec3 objectNormal=vec3(normal); vec3 pE=vec3(position); yikil(pE,objectNormal);").replace(BAS,"vec3 transformed=pE; vDn=position;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vDn; uniform float uH;"+GURULTU).replace("#include <color_fragment>",`#include <color_fragment>
      float bu=gu(vDn*.22)*.65+gu(vDn*.9)*.35; diffuseColor.rgb*=.80+.42*bu; float ak=gu(vec3(vDn.x*1.6,vDn.y*.12,vDn.z*1.6)); diffuseColor.rgb*=1.-.30*smoothstep(.55,.85,ak);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.80,.55),smoothstep(3.4,0.,vDn.y)*.55); float is=smoothstep(1.05-uH*.75,1.15-uH*.45,gu(vDn*.35)*.7+gu(vDn*1.7)*.3+.25*smoothstep(16.,5.,abs(vDn.x))); diffuseColor.rgb*=1.-.72*is;`); };
  const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}); d.onBeforeCompile=s=>{ s.uniforms.uK=kirik; s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>"+TAS_V).replace(BAS,"vec3 transformed=vec3(position); vec3 nE=vec3(0.,1.,0.); yikil(transformed,nE);"); };
  return [m,d];
}

/* ---- taş yapı kalıbı ---- */
class Tas { constructor(){ this.p=[];this.n=[];this.u=[];this.c=[];this.k=[];this.l=[];this.i=[]; }
  yuz(a,b,c,d,o){ // a,b,c,d saat yönü tersine
    const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]]; let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]]; const L=Math.hypot(...n)||1; n=n.map(v=>v/L);
    const V=this.p.length/3, ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);
    for(const q of [a,b,c,d]){ this.p.push(...q); this.n.push(...n); const S=.115; if(ay>ax&&ay>az) this.u.push(q[0]*S,q[2]*S); else if(ax>az) this.u.push(q[2]*S,q[1]*S); else this.u.push(q[0]*S,q[1]*S); const t=(o.c||[1,1,1]), g=ay>.7&&n[1]>0?1.08:1; this.c.push(t[0]*g,t[1]*g,t[2]*g); this.k.push(...(o.m||[0,0,0])); this.l.push(...(o.l||[99,0,0,0])); }
    this.i.push(V,V+1,V+2,V,V+2,V+3); }
  sekiz(q,o){ // q: 8 köşe; 0-3 alt (ön-sol, ön-sağ, arka-sağ, arka-sol), 4-7 üst
    const f=(a,b,c,d)=>this.yuz(q[a],q[b],q[c],q[d],o); f(0,1,5,4); f(1,2,6,5); f(2,3,7,6); f(3,0,4,7); f(4,5,6,7); }
  kutu(x0,x1,y0,y1,z0,z1,o={}){ this.sekiz([[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],o); }
  kule(x,z,r0,r1,y0,y1,o={},N=20,kapak=true){ const S=.115; for(let i=0;i<N;i++){ const a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2, V=this.p.length/3; for(const [q,h,r] of [[a,y0,r0],[b,y0,r0],[b,y1,r1],[a,y1,r1]]){ this.p.push(x+Math.sin(q)*r,h,z+Math.cos(q)*r); this.n.push(Math.sin(q),0,Math.cos(q)); this.u.push(q*Math.max(r0,r1)*S,h*S); this.c.push(...(o.c||[1,1,1])); this.k.push(0,0,0); this.l.push(99,0,0,0); } this.i.push(V,V+1,V+2,V,V+2,V+3);
      if(kapak) this.yuz([x+Math.sin(a)*r1,y1,z+Math.cos(a)*r1],[x+Math.sin(b)*r1,y1,z+Math.cos(b)*r1],[x,y1,z],[x,y1,z],o); } }
  mazgalliKule(x,z,r,h,cati){ this.kule(x,z,r*1.12,r,0,h,{},22,false); this.kule(x,z,r,r*1.2,h,h+.8,{c:[.62,.6,.56]},22,false); this.kule(x,z,r*1.2,r*1.2,h+.8,h+2,{},22); const N=11, R=r*1.2; for(let i=0;i<N;i++){ const a=i/N*Math.PI*2, w=R*.19, c=Math.cos(a), s=Math.sin(a), q=[]; for(const y of [h+2,h+3.1]) for(const [u,v] of [[-w,R],[w,R],[w,R-.55],[-w,R-.55]]) q.push([x+u*c+v*s,y,z-u*s+v*c]); this.sekiz(q,{}); }
    for(let i=0;i<3;i++){ const y=h*(.35+.22*i), a=(i-1)*.5; this.yuzKoyu(x+Math.sin(a)*r*1.115,y,z+Math.cos(a)*r*1.115,.22,1.1,a); }
    if(cati){ this.kule(x,z,R*1.18,.05,h+2.6,h+2.6+r*2.6,{c:[.62,.27,.2]},22,false); } }
  yuzKoyu(x,y,z,w,h,a){ const c=Math.cos(a),s=Math.sin(a),f=(u,v)=>[x+u*c+s*.03,y+v,z-u*s+c*.03]; this.yuz(f(-w,-h/2),f(w,-h/2),f(w,h/2),f(-w,h/2),{c:[.05,.05,.05]}); }
  bitir(){ const g=new T.BufferGeometry(), F=T.Float32BufferAttribute; g.setAttribute("position",new F(this.p,3)); g.setAttribute("normal",new F(this.n,3)); g.setAttribute("uv",new F(this.u,2)); g.setAttribute("color",new F(this.c,3)); g.setAttribute("aC",new F(this.k,3)); g.setAttribute("aL",new F(this.l,4)); g.setIndex(this.i); return g; } }

function kaleKur(){
  const t=new Tas(), Z=ONCEPHE, D=3.2, H=11, bx=[-12.6,-4.2,4.2,12.6];
  // yıkılabilir üç sur parçası
  for(let s=0;s<3;s++){ const x0=bx[s]+1.6, x1=bx[s+1]-1.6, C=7, S=8, kap=s===1; const kx=(i,j)=>x0+(x1-x0)*i/C+(i>0&&i<C?(tr()-.5)*.55:0), ky=j=>H*j/S; const gx=[],gy=[]; for(let j=0;j<=S;j++){ gx.push([]);gy.push([]); for(let i=0;i<=C;i++){ gx[j].push(kx(i,j)); gy[j].push(ky(j)+(j>0&&j<S&&i>0&&i<C?(tr()-.5)*.5:0)); } }
    for(let j=0;j<S;j++) for(let i=0;i<C;i++){ const u=Math.abs((i+.5)/C-.5)*2, v=(j+.5)/S; if(kap&&u<.45&&v<.52) continue;
      let sv=u*1.5+(1-v)*1.9+tr()*.7-.35; sv=sv<.75?1:sv<1.35?2:sv<1.95?3:sv<2.55?4:99; if(j===0) sv=99;
      const q=[]; for(const [J,zz] of [[j,Z],[j,Z-D],[j+1,Z],[j+1,Z-D]]) ; const A=(J,I,z)=>[gx[J][I],gy[J][I],z];
      q.push(A(j,i,Z),A(j,i+1,Z),A(j,i+1,Z-D),A(j,i,Z-D),A(j+1,i,Z),A(j+1,i+1,Z),A(j+1,i+1,Z-D),A(j+1,i,Z-D)); const m=[0,1,2].map(a=>q.reduce((T,p)=>T+p[a],0)/8), c=.93+tr()*.12;
      t.sekiz(q,{m,l:[sv,tr(),tr(),tr()],c:[c,c,c]}); if(j===S-1&&i%2===0){ const X0=gx[S][i]-.05,X1=gx[S][i+1]-.15; const o={m,l:[sv,tr(),tr(),tr()]}; t.kutu(X0,X1,H,H+1.5,Z-.7,Z+.1,o); } }
    if(kap){ const a=[(x0+x1)/2,2.8,Z]; for(const e of [-1,1]) t.kutu(a[0]+e*1.35-.45,a[0]+e*1.35+.45,0,5.6,Z-.5,Z+.45,{m:a,l:[3,.3,.5+e*.3,.5],c:[.9,.88,.84]}); t.kutu(a[0]-1.9,a[0]+1.9,5.4,6.4,Z-.5,Z+.5,{m:[a[0],5.9,Z],l:[3,.1,.5,.6],c:[.9,.88,.84]}); } }
  bx.forEach((x,i)=>t.mazgalliKule(x,Z-1.2,i===0||i===3?2.7:2.35,i===0||i===3?15.5:13.8,0));
  for(const e of [-1,1]){ const a=e*15, b=e*46; t.kutu(Math.min(a,b),Math.max(a,b),0,H-.6,Z-5.4,Z-2.6); for(let x=16;x<46;x+=2.1) t.kutu(e*x-.65,e*x+.65,H-.6,H+.8,Z-3.3,Z-2.6); t.mazgalliKule(e*27,Z-3.6,2.7,14.5,0); t.mazgalliKule(e*40,Z-4.6,2.7,14,1); }
  // iç kale
  t.kutu(-17,17,0,14.5,Z-23,Z-20); for(let x=-16;x<17;x+=2.2) t.kutu(x-.7,x+.7,14.5,16.1,Z-20.8,Z-20);
  t.mazgalliKule(-15,Z-21,3,20,1); t.mazgalliKule(15.5,Z-21,3,19,0); t.kutu(-6.2,4.2,0,25,Z-34,Z-25); for(let x=-5.6;x<4.4;x+=2) t.kutu(x-.65,x+.65,25,26.7,Z-25.7,Z-25); for(const [x,y] of [[-4,17],[-1,17],[2,17],[-2.5,21],[.5,21]]) t.yuzKoyu(x,y,Z-25,.32,1.7,0);
  t.mazgalliKule(4.6,Z-26,2.3,29,1); t.mazgalliKule(-6.6,Z-26,2.1,26.5,1); t.kule(-24,Z-30,6,6,0,15,{},24); t.kule(-24,Z-30,6.4,.05,15,22,{c:[.5,.42,.38]},24,false); t.kutu(16,26,0,13,Z-38,Z-29); t.sekiz([[15.6,13,Z-28.6],[26.4,13,Z-28.6],[26.4,13,Z-38.4],[15.6,13,Z-38.4],[15.6,18,Z-33.4],[26.4,18,Z-33.4],[26.4,18,Z-33.6],[15.6,18,Z-33.6]],{c:[.6,.27,.2]});
  const [m,d]=tasMat(); const g=new T.Mesh(t.bitir(),m); g.customDepthMaterial=d; g.castShadow=g.receiveShadow=true; g.frustumCulled=false; kaleG.add(g);
  // kapı
  M.kapi=new T.Mesh(new T.PlaneGeometry(2.7,5.4),new T.MeshStandardMaterial({map:doku.kapi,roughness:.9})); M.kapi.position.set(0,2.7,Z+.06); M.kapi.receiveShadow=true; kaleG.add(M.kapi);
}
function duz(k,mat){ const g=new T.Mesh(k.bitir(),mat||M.duz); g.castShadow=g.receiveShadow=true; return g; }
function bezCiz(ad,w,h,f){ const c=document.createElement("canvas"); c.width=w; c.height=h; f(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.wrapS=T.RepeatWrapping; t.anisotropy=4; return t; }
function cadirDoku(a,b,c){ return bezCiz("",1024,512,(x,w,h)=>{ for(let i=0;i<16;i++){ x.fillStyle=i%2?a:b; x.fillRect(i*w/16,0,w/16+1,h); } for(let i=0;i<2600;i++){ x.fillStyle=`rgba(${tr()<.5?"0,0,0":"255,240,210"},${tr()*.07})`; x.fillRect(tr()*w,tr()*h,1+tr()*2,10+tr()*50); }
    x.fillStyle=a; x.fillRect(0,0,w,h*.2); x.fillStyle=c; x.fillRect(0,h*.02,w,h*.018); x.fillRect(0,h*.17,w,h*.02); for(let i=0;i<32;i++){ x.fillStyle=c; x.beginPath(); x.arc((i+.5)*w/32,h*.103,9,0,7); x.fill(); x.fillStyle=a; x.beginPath(); x.arc((i+.5)*w/32,h*.103,4,0,7); x.fill(); x.fillStyle=i%2?a:c; x.beginPath(); x.moveTo(i*w/32,h*.19); x.lineTo((i+1)*w/32,h*.19); x.lineTo((i+.5)*w/32,h*.29); x.fill(); }
    const g=x.createLinearGradient(0,h*.5,0,h); g.addColorStop(0,"rgba(40,25,10,0)"); g.addColorStop(1,"rgba(40,25,10,.55)"); x.fillStyle=g; x.fillRect(0,h*.5,w,h*.5); }); }
function catiDoku(a,b){ return bezCiz("",1024,256,(x,w,h)=>{ x.fillStyle=a; x.fillRect(0,0,w,h); for(let i=0;i<16;i++){ const g=x.createLinearGradient(i*w/16,0,(i+1)*w/16,0); g.addColorStop(0,"rgba(60,40,20,.42)"); g.addColorStop(.12,"rgba(255,250,235,.18)"); g.addColorStop(.6,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(60,40,20,.42)"); x.fillStyle=g; x.fillRect(i*w/16,0,w/16,h); } x.fillStyle=b; x.fillRect(0,h*.93,w,h*.07); for(let i=0;i<900;i++){ x.fillStyle=`rgba(70,50,25,${tr()*.1})`; x.fillRect(tr()*w,tr()*h,2+tr()*6,3+tr()*20); } }); }
function cadir(g,x,z,r,h,m1,m2,k){ const N=32, w=new T.Mesh(new T.CylinderGeometry(r,r*1.06,h,N,1,true),m1); w.position.set(x,h/2,z); const c=new T.Mesh(new T.CylinderGeometry(.06,r*1.16,h*1.05,N,4,true),m2), P=c.geometry.attributes.position; for(let i=0;i<P.count;i++){ const y=P.getY(i)/(h*1.05)+.5, e=1-.32*Math.sin(y*Math.PI); P.setX(i,P.getX(i)*e); P.setZ(i,P.getZ(i)*e); } c.geometry.computeVertexNormals(); c.position.set(x,h*1.5,z); for(const q of [w,c]){ q.castShadow=q.receiveShadow=true; g.add(q); }
  const y=h*2.02; k.ekle(boru(.045,.045,1.1,6,x,y+.3,z),{c:"#d9a63a",r:.3,m:.9}); k.ekle(kure(.2,x,y+.35,z),{c:"#d9a63a",r:.25,m:1}); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const X=Math.sin(a),Z=Math.cos(a); k.ekle(yol([[x+X*r*1.12,h*.98,z+Z*r*1.12,.02,.02],[x+X*r*1.75,.03,z+Z*r*1.75,.02,.02]],4,true,[Z,0,-X]),{c:"#cbb68c"}); } }
function direk(k,x,y,z,h,c="#5a3a20"){ k.ekle(boru(.05,.075,h,7,x,y+h/2,z),{c,r:.8}); k.ekle(kure(.14,x,y+h+.08,z),{c:"#d9a63a",r:.25,m:1}); }
function bayrakMat(map,renkli){ const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.85}); m.onBeforeCompile=s=>{ s.uniforms.uZ=zaman; s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nuniform float uZ;").replace(BAS,"vec3 transformed=vec3(position); float fa=position.x/2.6; float ofs=0.;\n#ifdef USE_INSTANCING\n ofs=instanceMatrix[3].x*2.+instanceMatrix[3].z;\n#endif\n transformed.z+=sin(position.x*2.6-uZ*6.+ofs)*.22*fa+sin(position.x*5.-uZ*9.+position.y*2.+ofs)*.07*fa; transformed.y-=fa*fa*.22+sin(uZ*3.+ofs)*.05*fa;"); }; return m; }
function bayrakGeo(uc){ const g=new T.PlaneGeometry(2.6,1.5,14,6); g.translate(1.3,0,0); if(uc){ const P=g.attributes.position; for(let i=0;i<P.count;i++){ const f=P.getX(i)/2.6, v=P.getY(i)/.75; P.setX(i,P.getX(i)-(1-Math.abs(v))*0-(f>.7?(1-Math.abs(v))*.8*(f-.7)/.3:0)); } } return g; }
const _m=new T.Matrix4(), _q=new T.Quaternion(), _q2=new T.Quaternion(), _v=new T.Vector3(), _w=new T.Vector3(), _o=new T.Vector3(), _k=new T.Color(), UST=new T.Vector3(0,1,0), YANX=new T.Vector3(1,0,0), YANZ=new T.Vector3(0,0,1);
function bayraklar(geo,mat,l){ const I=new T.InstancedMesh(geo,mat,l.length); l.forEach(([x,y,z,s=1],i)=>I.setMatrixAt(i,_m.compose(_v.set(x,y,z),_q.identity(),_w.set(s,s,s)))); I.castShadow=true; I.frustumCulled=false; return I; }

function dunyaKur(){
  M.duz=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
  // gökyüzü
  gokM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{m:{value:doku.gok},a:{value:new T.Color("#d79a5a")},b:{value:new T.Color("#4a5160")}},vertexShader:"varying vec3 d;void main(){d=normalize(position);gl_Position=(projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.)).xyww;}",
    fragmentShader:"varying vec3 d;uniform sampler2D m;uniform vec3 a;uniform vec3 b;void main(){vec3 n=normalize(d);float u=atan(n.x,-n.z)/1.75+.5;float e=asin(clamp(n.y,-1.,1.));float v=e/.62;vec3 c=texture2D(m,vec2(u,clamp(v,.004,.996))).rgb;c=mix(a,c,smoothstep(-.02,.05,e));c=mix(c,b,smoothstep(.8,1.25,v));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}"});
  const gk=new T.Mesh(new T.SphereGeometry(200,32,20),gokM); gk.frustumCulled=false; gk.renderOrder=-1; sahne.add(gk);
  // zemin
  const zg=new T.PlaneGeometry(260,260,90,90); zg.rotateX(-Math.PI/2); const P=zg.attributes.position; for(let i=0;i<P.count;i++){ const x=P.getX(i),z=P.getZ(i), dis=Math.max(0,Math.abs(x)-19)+Math.max(0,-z-75)*.7; P.setY(i,dis>0?(Math.sin(x*.11+z*.07)*.5+Math.sin(x*.05-z*.09)*.9+1.2)*Math.min(1,dis/22)*2.4-.02:0); } zg.computeVertexNormals();
  zeminM=new T.MeshStandardMaterial({map:doku.zemin,normalMap:doku.zeminN,normalScale:new T.Vector2(1.3,1.3),roughness:1}); zeminM.onBeforeCompile=s=>{ s.uniforms.uTon=zeminM.userData.ton; s.uniforms.uYol=zeminM.userData.yol; s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vW;").replace(BAS,BAS+"\nvW=position;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vW; uniform vec3 uTon; uniform vec3 uYol;"+GURULTU).replace("#include <map_fragment>",`vec4 t1=texture2D(map,vMapUv); vec4 t2=texture2D(map,vMapUv.yx*.37+.31); diffuseColor.rgb*=mix(t1.rgb,t2.rgb,.38);
      float n1=gu(vec3(vW.xz*.10,1.)), n2=gu(vec3(vW.xz*.5,3.)); diffuseColor.rgb*=mix(vec3(1.),uTon,smoothstep(.35,.75,n1)); diffuseColor.rgb*=.8+.4*n2;
      float yl=0.; for(int i=0;i<3;i++){ float cx=(float(i)-1.)*8.42; yl=max(yl,1.-smoothstep(.8,3.6,abs(vW.x-cx+(gu(vec3(vW.z*.25,float(i),5.))-.5)*2.)+n2*1.6)); } yl*=smoothstep(-30.,-22.,vW.z)*smoothstep(46.,30.,vW.z); diffuseColor.rgb=mix(diffuseColor.rgb,uYol*(.55+.9*t1.g/max(.2,t2.g)*.5),yl*.62);`); };
  zeminM.userData={ton:{value:new T.Color(1,1,1)},yol:{value:new T.Color("#8a6a45")}};
  const ze=new T.Mesh(zg,zeminM); ze.receiveShadow=true; sahne.add(ze); M.kara=[ze];
  // uzak tepeler
  M.tepe=[0,1].map(i=>new T.MeshBasicMaterial({color:"#777",fog:false})); for(let k=0;k<2;k++){ const p=[],ix=[],N=90,R0=150-k*28; for(let i=0;i<=N;i++){ const a=(i/N-.5)*2.6, h=(k?7:13)+Math.sin(i*.37+k*2)*4+Math.sin(i*.93+k)*2.2+Math.sin(i*2.1)*.9; p.push(Math.sin(a)*R0,-3,-Math.cos(a)*R0,Math.sin(a)*R0,Math.max(1,h),-Math.cos(a)*R0); if(i<N) ix.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3); } const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(p,3)); g.setIndex(ix); const m=new T.Mesh(g,M.tepe[k]); M.tepe[k].side=T.DoubleSide; sahne.add(m); }
  // ışık
  gunes=new T.DirectionalLight("#ffdcae",3.4); gunes.position.set(26,30,22); gunes.target.position.set(0,0,-4); gunes.castShadow=true; gunes.shadow.mapSize.set(2048,2048); const c=gunes.shadow.camera; c.left=-30;c.right=30;c.top=34;c.bottom=-34;c.near=5;c.far=110; gunes.shadow.bias=-.0006; gunes.shadow.normalBias=.05; sahne.add(gunes,gunes.target); M.yari=new T.HemisphereLight("#b9c6dd","#6a5238",1.15); sahne.add(M.yari);
  // otlar, taşlar, çalılar
  const og=new T.BufferGeometry(), op=[],on=[],ou=[],oi=[]; for(let k=0;k<3;k++){ const a=k*Math.PI/3,c=Math.cos(a)*.5,s=Math.sin(a)*.5,V=op.length/3; op.push(-c,0,-s,c,0,s,c,1,s,-c,1,-s); for(let j=0;j<4;j++) on.push(0,1,0); ou.push(0,0,1,0,1,1,0,1); oi.push(V,V+1,V+2,V,V+2,V+3); } og.setAttribute("position",new T.Float32BufferAttribute(op,3)); og.setAttribute("normal",new T.Float32BufferAttribute(on,3)); og.setAttribute("uv",new T.Float32BufferAttribute(ou,2)); og.setIndex(oi);
  M.ot=new T.MeshStandardMaterial({map:doku.ot,alphaTest:.42,side:T.DoubleSide,roughness:1}); M.ot.onBeforeCompile=s=>{ s.uniforms.uZ=zaman; s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nuniform float uZ;").replace(BAS,"vec3 transformed=vec3(position); transformed.x+=sin(uZ*1.7+instanceMatrix[3].x+instanceMatrix[3].z*.6)*.09*position.y;"); s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_begin>",T.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0","1.0")); };
  const NO=1500; otG=new T.InstancedMesh(og,M.ot,NO); for(let i=0;i<NO;i++){ const kn=i<500, x=(tr()-.5)*(kn?38:90), z=kn?-24+tr()*54:-40+tr()*85, dis=Math.max(0,Math.abs(x)-19), s=(kn?.26:.5)+tr()*(kn?.34:.8); otG.setMatrixAt(i,_m.compose(_v.set(x,dis>0?.05+dis*.05:0,z),_q.setFromAxisAngle(UST,tr()*6),_w.set(s*1.3,s,s*1.3))); otG.setColorAt(i,_k.setHSL(.13+tr()*.06,.35+tr()*.2,.5+tr()*.28)); } otG.receiveShadow=true; otG.frustumCulled=false; sahne.add(otG);
  const kg=new T.IcosahedronGeometry(1,2), kp=kg.attributes.position; for(let i=0;i<kp.count;i++){ const x=kp.getX(i),y=kp.getY(i),z=kp.getZ(i), n=1+.22*Math.sin(x*3.1+y*2)+.16*Math.sin(z*4.3+x*2.2); kp.setXYZ(i,x*n,y*n*.62,z*n); } kg.computeVertexNormals(); const ki=new T.InstancedMesh(kg,new T.MeshStandardMaterial({color:"#8d8576",map:doku.zemin,roughness:1}),70); for(let i=0;i<70;i++){ const kn=i<26, x=kn?(tr()<.5?-1:1)*(4.2+tr()*.8+(tr()<.5?8.6:0)):(tr()<.5?-1:1)*(16+tr()*22), z=-22+tr()*50, s=(kn?.12:.3)+tr()*(kn?.3:1); ki.setMatrixAt(i,_m.compose(_v.set(x,0,z),_q.setFromAxisAngle(UST,tr()*6),_w.set(s,s,s))); } ki.castShadow=ki.receiveShadow=true; M.kara.push(ki); sahne.add(ki);
  // Osmanlı ordugâhı
  bizG=new T.Group(); sahne.add(bizG); const k=sabitKalip(), e1=new T.MeshStandardMaterial({map:cadirDoku("#9c1a20","#c9a24a","#e6b84c"),side:T.DoubleSide,roughness:.9}), e2=new T.MeshStandardMaterial({map:catiDoku("#e9dfc8","#9c1a20"),side:T.DoubleSide,roughness:.95}), e3=new T.MeshStandardMaterial({map:cadirDoku("#2f4a2c","#8f8a5a","#c9a24a"),side:T.DoubleSide,roughness:.9});
  cadir(bizG,-13.4,27.5,2.7,2.6,e1,e2,k); cadir(bizG,13.6,28,2.7,2.6,e1,e2,k); cadir(bizG,-16.6,20.5,2.1,2.1,e3,e2,k); cadir(bizG,16.8,21,2.1,2.1,e3,e2,k); cadir(bizG,-4.2,32.2,1.7,1.6,e3,e2,k); cadir(bizG,4.4,32.4,1.7,1.6,e1,e2,k);
  const bz=[[-11,24.5],[11,24.5],[-4.2,27.5],[4.2,27.5]]; for(const [x,z] of bz) direk(k,x,0,z,6); for(let i=0;i<26;i++){ const x=-20+i*1.6; if(YER.some(l=>Math.abs(x-l)<2.8)) continue; for(const s of [-1,1]) k.ekle(boru(.02,.1,2.3,5,x+s*.25,.75,26.4,.75,0,s*.5),{c:"#5a3f24"}); k.ekle(boru(.08,.08,1.6,5,x,.55,26.4,0,0,Math.PI/2),{c:"#4a331d"}); }
  for(const [x,z] of [[-7.6,29.5],[8,29.2]]){ for(let i=0;i<6;i++) k.ekle(boru(.06,.08,1.1,5,x+Math.sin(i)*.2,.2,z+Math.cos(i)*.2,.9*Math.cos(i),0,-.9*Math.sin(i)),{c:"#2a1a10"}); for(let i=0;i<9;i++) k.ekle(kure(.16,x+Math.sin(i*.7)*.75,.07,z+Math.cos(i*.7)*.75),{c:"#6b665e"}); }
  bizG.add(duz(k)); M.bizBez=bayrakMat(bezCiz("",512,296,(x,w,h)=>{ x.fillStyle="#b3161f"; x.fillRect(0,0,w,h); x.strokeStyle="#e0ae3e"; x.lineWidth=12; x.strokeRect(8,8,w+20,h-16); x.fillStyle="#f0d48a"; x.beginPath(); x.arc(200,h/2,78,0,7); x.fill(); x.fillStyle="#b3161f"; x.beginPath(); x.arc(226,h/2,63,0,7); x.fill(); })); bayrakBiz=bayraklar(bayrakGeo(1),M.bizBez,bz.map(([x,z])=>[x,5.3,z,1])); bizG.add(bayrakBiz);
  dusBezM=bayrakMat(bezCiz("",256,148,(x,w,h)=>{ x.fillStyle="#fff"; x.fillRect(0,0,w,h); x.fillStyle="rgba(0,0,0,.28)"; x.fillRect(0,h*.42,w,h*.16); x.strokeStyle="rgba(255,225,150,.9)"; x.lineWidth=7; x.strokeRect(4,4,w-8,h-8); }));
  M.bizBez2=bayrakMat(bezCiz("",256,148,(x,w,h)=>{ x.fillStyle="#fff"; x.fillRect(0,0,w,h); x.fillStyle="rgba(0,0,0,.28)"; x.fillRect(0,h*.42,w,h*.16); x.strokeStyle="rgba(255,225,150,.9)"; x.lineWidth=7; x.strokeRect(4,4,w-8,h-8); }));
  // kale ve düşman ordugâhı
  kaleG=new T.Group(); sahne.add(kaleG); kaleKur(); const kb=sabitKalip(), kl=[]; for(const [x,z,y] of [[-12.6,ONCEPHE-1.2,18.6],[12.6,ONCEPHE-1.2,18.6],[-4.2,ONCEPHE-1.2,16.8],[4.2,ONCEPHE-1.2,16.8],[-1,ONCEPHE-29,25]]){ direk(kb,x,y-.4,z,4.4,"#3a2a1a"); kl.push([x,y+3.1,z,1.15]); } kaleG.add(duz(kb)); kaleG.add(bayraklar(bayrakGeo(0),dusBezM,kl));
  kampG=new T.Group(); sahne.add(kampG); const kc=sabitKalip(), z0=ONCEPHE; M.dusCadir=new T.MeshStandardMaterial({map:cadirDoku("#ffffff","#b9ae98","#8a7a50"),side:T.DoubleSide,roughness:.9}); const e5=new T.MeshStandardMaterial({map:catiDoku("#d9d2c2","#6a6050"),side:T.DoubleSide,roughness:.95});
  cadir(kampG,0,z0-14,4.2,4,M.dusCadir,e5,kc); for(const [x,z,r] of [[-11,-12,2.6],[11.5,-13,2.6],[-19,-9,2.3],[19.5,-10,2.3],[-6.5,-21,2.6],[7,-22,2.8],[-16,-22,2.4],[17,-24,2.6]]) cadir(kampG,x,z0+z,r,r*.95,x%2?M.dusCadir:e5,e5,kc);
  for(let i=0;i<64;i++){ const x=-31+i; if(YER.some(l=>Math.abs(x-l)<2.2)) continue; const h=2.5+tr()*.6; kc.ekle(boru(.17,.2,h,6,x,h/2,z0+.2+tr()*.2,0,0,(tr()-.5)*.08),{c:tr()<.5?"#5c4327":"#4d3820"}); kc.ekle(boru(.01,.17,.5,6,x,h+.25,z0+.3),{c:"#8a6a42"}); if(i%2) kc.ekle(boru(.05,.09,2.2,5,x,.8,z0+1.1,.95),{c:"#6a4c2c"}); }
  const kk=[]; for(const x of [-13,-4.2,4.2,13]){ direk(kc,x,0,z0-1.5,7.5); kk.push([x,6.7,z0-1.5,1.3]); } direk(kc,2.4,0,z0-9,10); kk.push([2.4,9.1,z0-9,1.7]); kampG.add(duz(kc)); kampG.add(bayraklar(bayrakGeo(0),dusBezM,kk));
  // deniz: su, donanmalar
  denizG=new T.Group(); sahne.add(denizG); M.su=suKur(sahne,doku,zaman); denizG.add(M.su.su,M.su.kI);
  // seçili yol
  seritM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uZ:zaman},vertexShader:"varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 u;uniform float uZ;void main(){float k=smoothstep(0.,.18,u.x)*smoothstep(1.,.82,u.x);float kn=1.-smoothstep(.0,.07,min(u.x,1.-u.x));float y=fract(u.y*9.-uZ*.7+abs(u.x-.5)*.9);float o=smoothstep(.42,.5,y)*smoothstep(.66,.58,y)*k;float a=(o*.34+kn*.3+.07)*smoothstep(0.,.08,u.y)*smoothstep(1.,.6,u.y);gl_FragColor=vec4(1.,.76,.3,a);}"});
  M.serit=new T.Mesh(new T.PlaneGeometry(5.6,47),seritM); M.serit.rotation.x=-Math.PI/2; M.serit.position.set(0,.06,-1); M.serit.renderOrder=1; sahne.add(M.serit);
  // birlik halkaları
  const hg=new T.PlaneGeometry(1,1); hg.rotateX(-Math.PI/2); izI=new T.InstancedMesh(hg,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:"varying vec2 u;varying vec3 c;void main(){u=uv*2.-1.;c=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 u;varying vec3 c;void main(){float r=length(u);float a=smoothstep(1.,.93,r)*smoothstep(.8,.9,r)*.75+smoothstep(1.,.2,r)*.16;gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}"}),120); izI.setColorAt(0,_k.set("#fff")); izI.frustumCulled=false; izI.renderOrder=2; izI.count=0; sahne.add(izI);
  // oklar ve gülleler
  const okk=sabitKalip(); okk.ekle(kutu(.05,.05,1.5,0,0,0),{c:"#c9b083"}); okk.ekle(boru(0,.07,.24,4,0,0,-.86,-Math.PI/2),{c:"#cfd5da",r:.3,m:.9}); okk.ekle(kutu(.02,.2,.34,0,0,.62),{c:"#f1eadb"}); okk.ekle(kutu(.2,.02,.34,0,0,.62),{c:"#f1eadb"}); okI=new T.InstancedMesh(okk.bitir(),M.duz,220); okI.castShadow=true; okI.frustumCulled=false; okI.count=0; sahne.add(okI);
  gulleI=new T.InstancedMesh(new T.SphereGeometry(.26,12,9),new T.MeshStandardMaterial({color:"#2a2826",roughness:.5,metalness:.5}),24); gulleI.castShadow=true; gulleI.frustumCulled=false; gulleI.count=0; sahne.add(gulleI);
  parca=parcaSistemi(doku.duman,T.NormalBlending,420); alev=parcaSistemi(doku.alev,T.AdditiveBlending,220); M.isik=parcaSistemi(doku.isik,T.AdditiveBlending,60);
  // kar yağışı
  const kn=new Float32Array(900*3); for(let i=0;i<900;i++){ kn[i*3]=rnd(-24,24); kn[i*3+1]=rnd(0,26); kn[i*3+2]=rnd(-30,44); } const kgm=new T.BufferGeometry(); kgm.setAttribute("position",new T.BufferAttribute(kn,3)); M.kar=new T.PointsMaterial({color:"#fff",size:.17,transparent:true,opacity:.85,map:doku.isik,depthWrite:false}); M.kar.onBeforeCompile=s=>{ s.uniforms.uZ=zaman; s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nuniform float uZ;").replace(BAS,"vec3 transformed=vec3(position.x+sin(uZ*.7+position.z)*1.2,mod(position.y-uZ*2.4,26.),position.z);"); }; karG=new T.Points(kgm,M.kar); karG.frustumCulled=false; sahne.add(karG);
  // askerler
  askerM=askerMat(); const [am,ad]=askerM; takimKur(1); takimKur(-1);
  for(const t of ["kadirga","kalyon"]) for(const y of [1,-1]){ const g=gemiModel(t,y), kap=36, I=new T.InstancedMesh(g,am,kap); I.customDepthMaterial=ad; g.setAttribute("iA",new T.InstancedBufferAttribute(new Float32Array(kap*4),4).setUsage(T.DynamicDrawUsage)); g.setAttribute("iC",new T.InstancedBufferAttribute(new Float32Array(kap*3),3).setUsage(T.DynamicDrawUsage)); I.castShadow=I.receiveShadow=true; I.frustumCulled=false; I.count=0; I.userData.kap=kap; birim[t+y]=I; denizG.add(I); }
  M.bayG=[1,-1].map(y=>{ const I=new T.InstancedMesh(bayrakGeo(y===1?1:0),y===1?M.bizBez:dusBezM,36); I.frustumCulled=false; I.count=0; denizG.add(I); return I; });
}
/* bir giysi takımının altı birliği; gerektiğinde kurulur, bellekte kalır */
let askerM; const kurulu=new Set();
function takimKur(y){ if(kurulu.has(y)) return; kurulu.add(y); const [am,ad]=askerM; for(const t of TUR){ const g=birimModel(t,y), kap=ADET[t]===5?380:ADET[t]===3?180:60, I=new T.InstancedMesh(g,am,kap); I.customDepthMaterial=ad; g.setAttribute("iA",new T.InstancedBufferAttribute(new Float32Array(kap*4),4).setUsage(T.DynamicDrawUsage)); g.setAttribute("iC",new T.InstancedBufferAttribute(new Float32Array(kap*3),3).setUsage(T.DynamicDrawUsage)); I.instanceMatrix.setUsage(T.DynamicDrawUsage); I.castShadow=I.receiveShadow=true; I.frustumCulled=false; I.count=0; I.userData.kap=kap; birim[t+y]=I; sahne.add(I); } }
/* ---- parçacık ---- */
function parcaSistemi(map,blending,N){
  const g=new T.InstancedBufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)); g.setAttribute("uv",new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2)); g.setIndex([0,1,2,0,2,3]); const a=new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage), b=new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage), d=new T.InstancedBufferAttribute(new Float32Array(N*2),2).setUsage(T.DynamicDrawUsage); g.setAttribute("a",a); g.setAttribute("b",b); g.setAttribute("e",d); g.instanceCount=0;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending,uniforms:{m:{value:map}},vertexShader:"attribute vec4 a;attribute vec4 b;attribute vec2 e;varying vec2 u;varying vec4 c;void main(){u=uv;c=b;float s=sin(e.x),k=cos(e.x);vec2 p=vec2(position.x*k-position.y*s,position.x*s+position.y*k);vec4 v=viewMatrix*vec4(a.xyz,1.);v.xy+=p*a.w*vec2(1.,e.y);gl_Position=projectionMatrix*v;}",fragmentShader:"uniform sampler2D m;varying vec2 u;varying vec4 c;void main(){vec4 t=texture2D(m,u);gl_FragColor=vec4(t.rgb*c.rgb,t.a*c.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}"});
  const o=new T.Mesh(g,m); o.frustumCulled=false; o.renderOrder=5; sahne.add(o); const l=[];
  return { l, at(p){ if(l.length<N) l.push(Object.assign({t:0,vx:0,vy:0,vz:0,s0:1,s1:2,a:1,r:1,g:1,b:1,d:rnd(0,6),dv:0,by:1,o:1,ag:0},p)); }, guncelle(dt){ let n=0; for(let i=l.length-1;i>=0;i--){ const p=l[i]; p.t+=dt; if(p.t>=p.o) { l.splice(i,1); continue; } p.vy+=p.ag*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; p.d+=p.dv*dt; } l.sort((p,q)=>p.z-q.z); for(const p of l){ const f=p.t/p.o, al=p.a*Math.min(1,f*8)*(1-f)*(p.sab?1:1.1), s=p.s0+(p.s1-p.s0)*Math.sqrt(f); a.setXYZW(n,p.x,p.y,p.z,s); b.setXYZW(n,p.r,p.g,p.b,Math.min(1,al)); d.setXY(n,p.d,p.by); n++; } g.instanceCount=n; a.needsUpdate=b.needsUpdate=d.needsUpdate=true; }, temizle(){ l.length=0; } };
}
const TOZ={su:[.88,.94,.96],"":[.62,.49,.34],kar:[.86,.9,.97],col:[.85,.68,.44]};
function toz(x,y,z,s,a=.5,o=1){ const c=tip==="deniz"?TOZ.su:TOZ[arazi]||TOZ[""]; parca.at({x,y,z,s0:s*.5,s1:s*1.7,a,o:o*rnd(.8,1.3),vx:rnd(-.6,.6),vy:rnd(.3,1),vz:rnd(-.5,.5),r:c[0],g:c[1],b:c[2],dv:rnd(-.6,.6)}); }
function duman(x,y,z,s,k,a=.55,o=2.6){ parca.at({x,y,z,s0:s*.5,s1:s*2.2,a,o:o*rnd(.8,1.2),vx:rnd(-.1,.9),vy:rnd(1.2,2.4),vz:rnd(-.3,.3),r:k,g:k*.96,b:k*.92,dv:rnd(-.5,.5)}); }
function atesP(x,y,z,s){ alev.at({x:x+rnd(-.35,.35)*s,y:y+s*.45,z:z+rnd(-.2,.2)*s,s0:s*1.1,s1:s*.5,by:1.25,a:.95,o:rnd(.35,.7),vy:rnd(1,2.2)*Math.sqrt(s),r:1.5,g:1.1,b:.8,d:rnd(-.25,.25)}); }
function parlama(x,y,z,s,o=.22){ M.isik.at({x,y,z,s0:s,s1:s*.6,a:.95,o,r:2.4,g:1.5,b:.6}); }
function patlama(x,y,z,s){ parlama(x,y+.4,z,s*3.2,.28); for(let i=0;i<7;i++) atesP(x+rnd(-1,1)*s*.5,y+rnd(0,.6)*s,z+rnd(-.5,.5)*s,s*rnd(.8,1.4)); for(let i=0;i<7;i++) toz(x+rnd(-1,1)*s,y+rnd(0,1)*s,z+rnd(-1,1)*s,s*rnd(1.2,2.2),.7,1.5); for(let i=0;i<4;i++) duman(x,y+.5,z,s*rnd(1,1.6),.16,.6,1.8); }

/* ---- asker yerleştirme ---- */
const say={};
let bizM=1, dusM=-1;   // hangi giysi takımı (model.js TAKIM)
const gemiM=m=>m===1?1:-1;
function koy(tur,taraf,x,y,z,yon,o,yat,f,w,v,fl,c){ const an=tur+(taraf===1?bizM:dusM), I=birim[an], i=say[an]|0; if(i>=I.userData.kap) return; say[an]=i+1; _q.setFromAxisAngle(UST,yon); if(yat){ _q2.setFromAxisAngle(YANX,yat); _q.multiply(_q2); } _m.compose(_v.set(x,y,z),_q,_w.set(o,o,o)); I.setMatrixAt(i,_m); I.geometry.attributes.iA.setXYZW(i,f,w,v,fl); I.geometry.attributes.iC.setXYZ(i,c.r,c.g,c.b); }
// gemi: dalgaya biner, yalpalar; güvertesindeki askerlerin yerini döndürür
const _e=new T.Euler(); let kopN=0;
function gemi(tur,taraf,x,z,yon,o,f,w,c,bat=0,hiz=0){ const t=saat, y=dalga(x,z,t)*.9-bat*4.2, e=1.6, ex=(dalga(x,z+e,t)-dalga(x,z-e,t))/(2*e), ez=(dalga(x+e,z,t)-dalga(x-e,z,t))/(2*e), an=tur+gemiM(taraf===1?bizM:dusM), I=birim[an], i=say[an]|0; if(i>=I.userData.kap) return y; say[an]=i+1; const cy=Math.cos(yon);
  _e.set(-ex*1.3*cy+bat*.5,yon,ez*1.3*cy+Math.sin(t*.9+x)*.03+bat*.75,"YXZ"); _q.setFromEuler(_e); I.setMatrixAt(i,_m.compose(_v.set(x,y,z),_q,_w.set(o,o,o))); I.geometry.attributes.iA.setXYZW(i,f,w,0,0); I.geometry.attributes.iC.setXYZ(i,c.r,c.g,c.b);
  const B=M.bayG[taraf===1?0:1], n=B.count; if(n<36&&bat<.8){ _o.set(0,(tur==="kadirga"?5.1:8.2)*o,(tur==="kadirga"?-.7:taraf===1&&bizM===1?-1.7:.7)*o).applyQuaternion(_q); B.setMatrixAt(n,_m.compose(_v.set(x+_o.x,y+_o.y,z+_o.z),_q2.identity(),_w.set(o*.8,o*.8,o*.8))); B.count=n+1; }
  if(kopN<60&&bat<1){ const L=(tur==="kadirga"?12.5:15.5)*o, G=(tur==="kadirga"?6.2:7.4)*o; M.su.kI.setMatrixAt(kopN,_m.compose(_v.set(x,y+.07+bat*4.2,z),_q2.setFromAxisAngle(UST,yon),_w.set(G,1,L))); M.su.kI.setColorAt(kopN,_k.setRGB(Math.min(1,.25+hiz*.3+bat),((x*.13+z*.07)%1+1)%1,0)); kopN++; }
  return y; }
const TAYFA={solak:"solak",yeniceri:"yeniceri",akinci:"solak",deli:"yeniceri",boru:"yeniceri",top:"solak"}, FILO=[[0,-40,1.5,"kalyon",4],[-13,-35,1.25,"kalyon",2],[13.5,-36,1.25,"kalyon",3],[-25,-44,1.3,"kalyon",4],[26,-45,1.3,"kalyon",1],[-7,-31,1.05,"kadirga",1],[7,-31.5,1.05,"kadirga",2]];
function denizCiz(G,dt){ // donanmalar ve birliklerin gemileri
  for(const [x,z,o,t,e] of FILO){ const b=e<=seviye?kis(kirik.value[e]/9,0,1):0; gemi(t,-1,x,z,Math.PI+Math.sin(x)*.25,o,saat*.8,.15,DUS,b); if(b>0&&b<.5&&dt>0){ if(Math.random()<dt*20) atesP(x+rnd(-2,2),2.5-b*4,z+rnd(-2,3),1.7); if(Math.random()<dt*6) duman(x,4,z,2.4,.12,.6,4); } }
  for(const [x,z] of [[-10.5,27],[10.5,27.5]]){ const y=gemi("kalyon",1,x,z,-x*.012,1,saat*.8,.1,BIZ); for(const [a,b] of YERLER.kalyon) koy("yeniceri",1,x+a,y+GUVERTE.kalyon,z+b,0,1.15,0,saat+a*3,.05,0,0,BIZ); }
  for(let i=batan.length-1;i>=0;i--){ const b=batan[i]; b.t+=dt; if(b.t>4.2){ batan.splice(i,1); continue; } gemi(b.g,b.taraf,b.x,b.z,b.yn,b.o,0,0,b.r,b.t/4.2); if(dt>0&&b.t<2){ if(Math.random()<dt*14) atesP(b.x+rnd(-1,1),1.8-b.t,b.z+rnd(-2,2),1.1); if(Math.random()<dt*7) duman(b.x,2,b.z,1.5,.14,.55,2.6); if(Math.random()<dt*9) toz(b.x+rnd(-1.4,1.4),.2,b.z+rnd(-3,3),1.8,.7,.9); } } }
function denizBirim(u,dt,X,Z,rk){ const g=u.tur==="top"?"kalyon":"kadirga", o=g==="kalyon"?.66:u.tur==="boru"?.86:.76, yn=u.taraf===1?0:Math.PI, A=u._gm||(u._gm={x:X,z:Z,f:rnd(0,6),h:0,d:rnd(-.1,.1)});
  if(u.olum){ if(!u._bat){ u._bat=1; batan.push({t:0,g,taraf:u.taraf,x:A.x,z:A.z,yn:yn+A.d,o,r:rk.clone()}); patlama(A.x,1.2,A.z,1.1); } return; }
  const k=Math.min(1,dt*5), dz=(Z-A.z)*k, dx=(X-A.x)*k; A.x+=dx; A.z+=dz; const v=dt>0?Math.hypot(dx,dz)/dt:0; A.h+=(kis(v/2.2,0,1.4)-A.h)*Math.min(1,dt*4); A.f+=dt*(1.2+A.h*3.4); const y=gemi(g,u.taraf,A.x,A.z,yn+A.d,o,A.f,.25+A.h*.75,rk,0,A.h);
  if(u.bek>(u._bek??u.bek)+.25) u._at=0; u._bek=u.bek; u._at=(u._at??9)+dt/.6; const n=Math.max(1,Math.ceil(kis(u.can/u.max,0,1)*5)), t=TAYFA[u.tur], c=Math.cos(yn+A.d), s=Math.sin(yn+A.d);
  for(let i=0;i<n;i++){ const [a,b]=YERLER[g][i], ax=a*o, bz=b*o; koy(t,u.taraf,A.x+ax*c+bz*s,y+GUVERTE[g]*o,A.z-ax*s+bz*c,yn+A.d,1.12,0,A.f*.3+i*2,.06,u._at<1?vurus(kis(u._at+(i%3)*.06-.06,0,.999)):0,u.vurT>0?1:0,rk); }
  if(n<(u._n??n)){ for(let i=0;i<3;i++) toz(A.x+rnd(-1.5,1.5),.2,A.z+rnd(-1,1),1.1,.8,.7); } u._n=n; if(A.h>.5&&Math.random()<dt*9) toz(A.x+rnd(-.5,.5),.3,A.z-u.taraf*3*o,.8,.55,.5);
  if(u.dur&&!u.b.okcu&&u._at<.12&&Math.random()<dt*20) M.isik.at({x:A.x+rnd(-1,1),y:rnd(1.8,2.8),z:A.z-u.taraf*1.6,s0:.7,s1:.2,a:.9,o:.13,r:2,g:1.6,b:1}); }
const BIZ=new T.Color("#a5161d"), BIZ0=new T.Color("#a5161d"), DUS=new T.Color("#7a3fa8");
const vurus=t=>t<.35?Math.sin(t/.35*Math.PI/2):t<.55?1-1.35*((t-.35)/.2):-.35*(1-(t-.55)/.45);
const BEK=[]; // surdaki ve ordugâhtaki nöbetçiler
function bekciler(){ BEK.length=0; tohum=99; if(tip==="kale"){ for(const s of [-1,0,1]) for(let i=0;i<4;i++) BEK.push({t:i%2?"solak":"yeniceri",x:s*8.4+(i-1.5)*1.25+tr()*.3,y:11,z:ONCEPHE-1.7,s:1.45,e:1+((i*7+s*3+9)%4)}); for(const x of [-12.6,-4.2,4.2,12.6]) for(let i=0;i<2;i++) BEK.push({t:"solak",x:x+(i-.5)*1.7,y:Math.abs(x)>10?17.5:15.8,z:ONCEPHE+.2,s:1.45,e:9}); }
  else if(tip==="meydan") for(let r=0;r<3;r++) for(let i=0;i<15;i++){ const x=-14+i*2+tr()*.5; BEK.push({t:r===2?"akinci":i%3?"solak":"yeniceri",x:x*(r===2?1.25:1),y:0,z:ONCEPHE-3-r*2.6-(r===2?1.5:0),s:r===2?1.4:1.5,e:1+((i*5+r*3)%5)}); if(r===2&&i>9) break; } }

function boy(){ if(!R) return; const c=R.domElement, w=c.clientWidth||360, h=c.clientHeight||590; if(w===genis&&h===yuksek&&R._k===kalite) return; genis=w; yuksek=h; R._k=kalite; R.setPixelRatio(Math.min(window.devicePixelRatio||1,kalite)); R.setSize(w,h,false); kam.aspect=w/h; const yf=2*Math.atan(Math.tan(20.6*Math.PI/180)/kam.aspect)*180/Math.PI; kam.fov=kis(yf,46,66); kam.updateProjectionMatrix(); }

async function yukle(){ const L=new T.TextureLoader(), A=(ad,renkli,tk)=>new Promise((ok,no)=>L.load("img/"+ad,t=>{ if(renkli) t.colorSpace=T.SRGBColorSpace; if(tk){ t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(tk,tk); } t.anisotropy=8; ok(t); },undefined,()=>no(new Error("doku: "+ad))));
  const l=await Promise.all([A("3d/zemin.jpg",1,20),A("3d/zemin_kar.jpg",1,20),A("3d/zemin_kum.jpg",1,20),A("3d/zemin_n.jpg",0,20),A("3d/tas.jpg",1,1),A("3d/tas_n.jpg",0,1),A("3d/gok.jpg",1),A("3d/gok_kar.jpg",1),A("3d/gok_kale.jpg",1),A("3d/kapi.jpg",1),A("3d/ot.webp",1),A("3d/duman.webp",1),A("3d/isik.webp",1),A("alev.webp",1)]);
  ["zemin","zeminKar","zeminKum","zeminN","tas","tasN","gok","gokKar","gokKale","kapi","ot","duman","isik","alev"].forEach((k,i)=>doku[k]=l[i]); for(const k of ["gok","gokKar","gokKale"]) doku[k].wrapS=T.MirroredRepeatWrapping; }

const Sahne3D={
  get hazir(){ return hazir&&!kayip; },
  async kur(cv){ R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"}); R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.05; R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap; kalite=Math.min(2,window.devicePixelRatio||1);
    cv.addEventListener("webglcontextlost",e=>{ e.preventDefault(); kayip=true; }); cv.addEventListener("webglcontextrestored",()=>{ kayip=false; });
    await yukle(); sahne=new T.Scene(); kam=new T.PerspectiveCamera(60,.6,.5,420); sahne.fog=new T.Fog("#b98a60",60,190); dunyaKur();
    const pg=new T.PMREMGenerator(R), es=new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(50,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.30,.22,.14),vec3(.42,.47,.58),smoothstep(-.1,.25,n.y));c+=vec3(1.,.72,.42)*pow(max(0.,dot(n,normalize(vec3(.6,.55,.5)))),10.)*5.;c+=vec3(1.,.6,.3)*smoothstep(.25,0.,abs(n.y))*.5;gl_FragColor=vec4(c,1.);}"}))); sahne.environment=pg.fromScene(es,.02).texture; sahne.environmentIntensity=.55; pg.dispose();
    hazir=true; tipAyarla({kale:1,renk:"#7a3fa8"}); R.compile(sahne,kam); return true; },
  baslat(G){ if(!this.hazir) return false; tipAyarla(G.c); cesetler=[]; ucan=[]; parca.temizle(); alev.temizle(); M.isik.temizle(); seviye=0; kirik.value=[-1,-1,-1,-1,-1]; hasar.value=0; M.kapi.visible=true; bitis=0; zaferli=false; kamGec=0; sars=0; kamP.set(9,5,36); kamB.set(0,4,-20); genis=0; boy(); return true; },
  kamera(){ kamMod=(kamMod+1)%2; return kamMod; }, get kamMod(){ return kamMod; },
  olay(ad,v){ if(!hazir) return;
    if(ad==="ates"){ const x=LX(v.x), z=LZ(v.y), s=v.taraf===1?-1:1; if(v.b.gulle&&(v.taraf===1?bizM:dusM)!==4){ const mz=z+s*2.1; patlamaNamlu(x,1.65,mz,s); v._geri=1; } }
    else if(ad==="gulle"){ const z=LZ(v.y); patlama(LX(v.x),z<-22&&tip==="kale"?rnd(2,8):.3,z<-22&&tip==="kale"?ONCEPHE+.4:z,1.3); sars=Math.max(sars,.22); }
    else if(ad==="okyagmuru"){ const x=YER[v]; for(let i=0;i<70;i++) ucan.push({x:x+rnd(-2.6,2.6),z:rnd(-24,17),t:-rnd(0,.55),s:rnd(.36,.46),k:3.5+rnd(0,1)}); }
    else if(ad==="yildirim"){ for(const u of v){ const x=LX(u.x),z=LZ(u.y); M.simsek=M.simsek||[]; const n=[]; let X=x+rnd(-4,4); for(let y=34;y>0;y-=2.6){ n.push(new T.Vector3(X,y,z)); X+=(x-X)*.25+rnd(-1.3,1.3); } n.push(new T.Vector3(x,0,z)); const l=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(n,false,"catmullrom",.1),40,.09,4),new T.MeshBasicMaterial({color:"#dfeaff",fog:false,transparent:true})); sahne.add(l); M.simsek.push({l,t:0}); parlama(x,1,z,11,.35); for(let i=0;i<5;i++) toz(x+rnd(-1,1),.4,z+rnd(-1,1),2.4,.6); } sars=.5; }
    else if(ad==="bitti"){ bitis=.001; zaferli=v; if(v) for(let i=seviye+1;i<=4;i++) kir(i); } },
  yenile(){ R.render(sahne,kam); },
  // test: bir takımın birliklerini yakından göster
  vitrin(tk,atli){ for(const k in birim) say[k]=0; tipAyarla({kale:0,renk:"#3a6fb0",bizTip:tk,bizRenk:tk===1?null:"#2f5fa8"}); genis=0; const cv=R.domElement; document.body.appendChild(cv); cv.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:99;display:block"; boy(); kam.fov=26; kam.updateProjectionMatrix(); M.serit.visible=false; izI.count=okI.count=gulleI.count=0; bizG.visible=false; otG.visible=false;
    (atli?["akinci","deli","boru"]:["solak","yeniceri","top"]).forEach((t,i)=>{ koy(t,1,atli?(i-1)*4.6:[-3.1,-.9,2.6][i],0,atli?8.5:t==="top"?9.6:12,atli?-2.2:Math.PI-.35+(t==="top"?-.5:0),1.45,0,1.1,atli?.6:.4,0,0,BIZ); }); for(const k in birim){ const I=birim[k]; I.count=say[k]|0; I.visible=I.count>0; I.instanceMatrix.needsUpdate=I.geometry.attributes.iA.needsUpdate=I.geometry.attributes.iC.needsUpdate=true; } kam.position.set(0,2.9,atli?26:22); kam.lookAt(0,atli?1.9:1.7,10); R.render(sahne,kam); },
  // kişinin 3B büstünü küçük bir resme çizer (listelerdeki portreler)
  portre(k){ if(!this.hazir) return null; if(!M.bust){ const N=224, rt=new T.WebGLRenderTarget(N,N,{samples:4}), sh=new T.Scene(), c=new T.PerspectiveCamera(15.5,1,.1,10); c.position.set(-.42,1.72,-1.72); c.lookAt(0,1.69,0);
      const am=askerMat()[0], es=am.onBeforeCompile; am.onBeforeCompile=q=>{ es(q); q.fragmentShader=q.fragmentShader.replace(/float gr=gu[^]*?smoothstep\(\.75,\.0[^;]*;/,"float gr=.5; vec3 tk=vTk;").replace(/diffuseColor\.rgb\*=mix\(\.66[^;]*;/,"diffuseColor.rgb*=mix(1.,.72+.5*gu(vO*70.)*(.6+.8*gu(vO*vec3(260.,40.,260.))),step(.8,vS.x));").replace("#include <tonemapping_fragment>","").replace("#include <colorspace_fragment>","vec3 kk=gl_FragColor.rgb*1.15; kk=(kk*(2.51*kk+.03))/(kk*(2.43*kk+.59)+.14); gl_FragColor=vec4(pow(clamp(kk,0.,1.),vec3(.4545)),1.);"); }; am.customProgramCacheKey=()=>"bust";
      const l1=new T.DirectionalLight("#ffe2bd",3.3); l1.position.set(-1.6,2.9,-2.2); l1.target.position.set(0,1.6,0); const l2=new T.DirectionalLight("#ff9a55",1.7); l2.position.set(2.2,2.3,1.2); l2.target.position.set(0,1.6,0); const l3=new T.DirectionalLight("#7fa6e0",.55); l3.position.set(2.0,1.4,-1.8); l3.target.position.set(0,1.6,0); sh.add(l1,l1.target,l2,l2.target,l3,l3.target,new T.HemisphereLight("#a9b6cc","#4a3423",.75)); sh.environment=sahne.environment; sh.environmentIntensity=.6;
      const cv=document.createElement("canvas"); cv.width=cv.height=N; M.bust={N,rt,sh,c,am,cv,cx:cv.getContext("2d"),px:new Uint8Array(N*N*4)}; }
    const B=M.bust, g=bustModel(k); g.setAttribute("iA",new T.InstancedBufferAttribute(new Float32Array(4),4)); g.setAttribute("iC",new T.InstancedBufferAttribute(new Float32Array([1,1,1]),3)); const I=new T.InstancedMesh(g,B.am,1); I.setMatrixAt(0,_m.identity()); I.frustumCulled=false; B.sh.add(I);
    const e=R.getRenderTarget(), sg=R.shadowMap.enabled; R.shadowMap.enabled=false; R.getClearColor(B.ck||(B.ck=new T.Color())); const ca=R.getClearAlpha(); R.setClearColor(0,0); R.setRenderTarget(B.rt); R.clear(); R.render(B.sh,B.c); R.setClearColor(B.ck,ca); R.readRenderTargetPixels(B.rt,0,0,B.N,B.N,B.px); R.setRenderTarget(e); R.shadowMap.enabled=sg; B.sh.remove(I); I.dispose(); g.dispose();
    const N=B.N, im=B.cx.createImageData(N,N), d=im.data; for(let y=0;y<N;y++) d.set(B.px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4); for(let i=0;i<d.length;i+=4){ const a=d[i+3]; if(a&&a<255) for(let j=0;j<3;j++) d[i+j]=Math.min(255,d[i+j]*255/a); }
    const t=B.ara||(B.ara=document.createElement("canvas")); t.width=t.height=N; t.getContext("2d").putImageData(im,0,0); const z=B.cx.createRadialGradient(N*.42,N*.38,N*.06,N/2,N/2,N*.72), h="#"+_k.set(k.renk).lerp(new T.Color("#4a3a2c"),.45).multiplyScalar(.5).getHexString(); z.addColorStop(0,h); z.addColorStop(1,"#0d0806"); B.cx.fillStyle=z; B.cx.fillRect(0,0,N,N); B.cx.drawImage(t,0,0); const w=B.cx.createRadialGradient(N/2,N*.45,N*.32,N/2,N/2,N*.66); w.addColorStop(0,"rgba(0,0,0,0)"); w.addColorStop(1,"rgba(0,0,0,.45)"); B.cx.fillStyle=w; B.cx.fillRect(0,0,N,N); return B.cv.toDataURL("image/jpeg",.88); },
  ekran(x,y,h=0){ _o.set(LX(x),h,LZ(y)).project(kam); return [(_o.x*.5+.5)*genis,(-_o.y*.5+.5)*yuksek,_o.z<1]; },
  yolBul(px,py){ const v=_o.set(px/genis*2-1,-(py/yuksek*2-1),.5).unproject(kam).sub(kam.position).normalize(); if(v.y>-.01) return px<genis/3?0:px<genis*2/3?1:2; const t=-kam.position.y/v.y, x=kam.position.x+v.x*t; return x<-4.2?0:x<4.2?1:2; },
  bilgi(){ return R?{cagri:R.info.render.calls,ucgen:R.info.render.triangles,kalite,ms:+hizOrt.toFixed(1),hazir:this.hazir}:null; },
  ciz(G,dt){ if(!this.hazir) return; const g0=performance.now(); boy(); dt=Math.min(dt,.06); if(G.dur) dt=0; saat+=dt; zaman.value=saat; for(const k in birim) say[k]=0;
    DUS.set(G.c.renk||"#777"); if(DUS.getHSL(_h).l>.72) DUS.multiplyScalar(.8);
    // düşman hattının çöküşü
    const oran=Math.max(0,G.dCan/G.dMax); hasar.value+=((1-oran)-hasar.value)*Math.min(1,dt*2); const sv=oran<=.12?4:oran<.36?3:oran<.58?2:oran<.8?1:0; for(let i=seviye+1;i<=sv;i++) kir(i); for(let i=1;i<=4;i++) if(kirik.value[i]>=0) kirik.value[i]+=dt; if(kirik.value[3]>.15) M.kapi.visible=false;
    for(const b of BEK){ if(b.e<=seviye&&(!b.dus||b.dus>2.2)) continue; if(b.e<=seviye){ b.dus+=dt; koy(b.t,-1,b.x,Math.max(0,b.y-4.9*b.dus*b.dus),b.z+b.dus*3,Math.PI,b.s,Math.min(1.5,b.dus*2),0,0,0,0,DUS); continue; } b.dus=.001; koy(b.t,-1,b.x,b.y,b.z,Math.PI,b.s,0,b.x*3+saat*1.2,.06,Math.max(0,Math.sin(saat*1.3+b.x*2))*.25,0,DUS); }
    // birlikler
    let en=cepheZ, bulundu=0; izI.count=0; const yakinHed=(u)=>{ let m=9,k=null; for(const e of G.birim) if(e.taraf!==u.taraf&&e.yol===u.yol&&!e.olum){ const d=Math.abs(e.y-u.y); if(d<m*12){ m=d/12; k=e; } } return k; };
    const dn=tip==="deniz"; if(dn){ kopN=0; M.bayG[0].count=M.bayG[1].count=0; denizCiz(G,dt); }
    for(const u of G.birim){ const N=ADET[u.tur]||3, X=LX(u.x), Z=LZ(u.y), yn=u.taraf===1?0:Math.PI, rk=u.taraf===1?BIZ:DUS, o=OLCEK[u.tur];
      if(dn){ denizBirim(u,dt,X,Z,rk); if(u.taraf===1&&u.yol===G.yol&&!u.olum){ if(!bulundu||Z<en) en=Z; bulundu=1; } continue; }
      if(!u._a){ u._a=DIZI[N].map(([a,b])=>({a:a*(N===3?1.15:1)+rnd(-.2,.2),b:b*(N===3?1.2:1)+rnd(-.2,.2),x:0,z:0,f:rnd(0,6),h:rnd(.92,1.08),y:0})); for(const s of u._a){ s.x=X+s.a; s.z=Z-s.b*-u.taraf; } u._bek=u.bek; u._at=9; }
      const canliN=u.olum?0:Math.max(1,Math.ceil(kis(u.can/u.max,0,1)*N)); while(u._a.length>canliN){ const s=u._a.splice(u._a.length>1?(Math.random()*u._a.length|0):0,1)[0]; cesetler.push({t:0,tur:u.tur,taraf:u.taraf,x:s.x,z:s.z,yn:yn+(s.dn||0),o:o*s.h,f:s.f,r:rk.clone()}); toz(s.x,.3,s.z,1.6,.45); }
      if(u.bek>u._bek+.25) u._at=0; u._bek=u.bek; u._at+=dt/(u.tur==="top"?.9:.6); const v=u._at<1?vurus(u._at):0, hed=u.dur&&!u.b.okcu?yakinHed(u):null;
      u._a.forEach((s,i)=>{ let hx=X+s.a, hz=Z+s.b*u.taraf, dn=0; if(hed&&hed._a&&hed._a[i%Math.max(1,hed._a.length)]){ const e=hed._a[i%hed._a.length]; const bd=N===3?2.5:1.75; const dz=e.z-hz, dx=e.x-hx, d=Math.hypot(dx,dz)||1; if(d>bd){ hx+=dx/d*Math.min(d-bd,2.6); hz+=dz/d*Math.min(d-bd,2.6); } dn=kis(-Math.atan2(dx,Math.abs(dz)+.4)*u.taraf*1,-1,1); }
        const dx=hx-s.x, dz=hz-s.z, k=Math.min(1,dt*(u.dur?4:7)), ax=dx*k, az=dz*k; s.x+=ax; s.z+=az; const hiz=dt>0?Math.hypot(ax,az)/dt:0, w=kis(hiz/(N===3?4.5:1.9),0,1); s.w=(s.w||0)+(w-(s.w||0))*Math.min(1,dt*8); s.dn=(s.dn||0)+(dn-(s.dn||0))*Math.min(1,dt*5); s.f+=dt*(u.tur==="top"?hiz/.8:(N===3?3.2+hiz*1.05:2.2+hiz*2.5)*(s.w>.05?1:.25));
        const gc=u.tur==="top"&&u._at<1?Math.sin(Math.min(1,u._at*2.2)*Math.PI)*.7*u.taraf:0, at=N===3||u.tur==="top"?v:u._at<1?vurus(kis(u._at+(i%3)*.06-.06,0,.999)):0; koy(u.tur,u.taraf,s.x,0,s.z+gc,yn+s.dn,o*s.h,0,s.f,s.w,at,u.vurT>0?1:0,rk);
        if(N===3&&s.w>.6&&Math.random()<dt*7) toz(s.x+rnd(-.4,.4),.25,s.z+u.taraf*1.4,1.5,.4,.9); });
      if(!u.olum){ if(u.dur&&!u.b.okcu&&u._at<.12&&Math.random()<dt*20) M.isik.at({x:X+rnd(-1,1),y:rnd(1.8,2.8),z:Z-u.taraf*1.6,s0:.7,s1:.2,a:.9,o:.13,r:2,g:1.6,b:1});
        const s=(N===5?4.6:N===3?5.4:4.6); izI.setMatrixAt(izI.count,_m.compose(_v.set(X,.05,Z),_q.identity(),_w.set(s,1,s))); _k.copy(u.taraf===1?_altin:DUS); if(u.taraf===1&&G.mehterT>0) _k.setRGB(1,.75,.2); if(u.taraf===1&&G.kalkanT>0) _k.setRGB(.45,.75,1); izI.setColorAt(izI.count,_k); izI.count++;
        if(u.taraf===1&&u.yol===G.yol){ if(!bulundu||Z<en) en=Z; bulundu=1; } } }
    if(dn){ M.su.kI.count=kopN; M.su.kI.instanceMatrix.needsUpdate=true; if(M.su.kI.instanceColor) M.su.kI.instanceColor.needsUpdate=true; for(const b of M.bayG) b.instanceMatrix.needsUpdate=true; }
    izI.instanceMatrix.needsUpdate=true; izI.instanceColor.needsUpdate=true;
    for(let i=cesetler.length-1;i>=0;i--){ const c=cesetler[i]; c.t+=dt; if(c.t>5.5||cesetler.length>70){ cesetler.splice(i,1); continue; } const a=Math.min(1,c.t/.55); koy(c.tur,c.taraf,c.x,c.t>4?-(c.t-4)*.5:0,c.z,c.yn,c.o,c.tur==="top"?0:a*a*(ADET[c.tur]===3?1.15:1.5),c.f,0,0,0,c.r); if(c.tur==="top"&&c.t<1.5&&Math.random()<dt*14) duman(c.x,.8,c.z,1.2,.12,.5,1.4); }
    // ordugâh muhafızları
    if(!dn) for(const [x,z,t,d] of [[-6.2,26.6,"yeniceri",.2],[6.2,26.6,"yeniceri",-.2],[-2.3,28.6,"solak",0],[2.3,28.6,"solak",0]]) koy(t,1,x,0,z,d,1.5,0,saat+x,.05,0,0,BIZ);
    for(const k in birim){ const I=birim[k]; I.count=say[k]|0; I.visible=I.count>0; if(I.count){ I.instanceMatrix.needsUpdate=true; I.geometry.attributes.iA.needsUpdate=true; I.geometry.attributes.iC.needsUpdate=true; } }
    // oklar, gülleler
    let nk=0, ng=0; const okKoy=(x,y,z,dx,dy,dz)=>{ if(nk>=220) return; _q.setFromUnitVectors(_o.set(0,0,-1),_v.set(dx,dy,dz).normalize()); okI.setMatrixAt(nk++,_m.compose(_v.set(x,y,z),_q,_w.set(1.15,1.15,1.15))); };
    for(const a of G.ok){ const tx=LX(a.hx?a.hx.x:a.usx), tz=LZ(a.hx?a.hx.y:a.usy), x=LX(a.x), z=LZ(a.y), d=Math.hypot(tx-x,tz-z); if(a._d==null){ a._d=Math.max(d,.5); a._y=a.kule?(a.taraf===-1?(tip==="kale"?11:3):4):a.gulle?1.6:2.6; a._s=[rnd(-.8,.8),rnd(-.8,.8)]; } const f=kis(1-d/a._d,0,1), hy=a.hx?1.4:(tip==="kale"&&a.taraf===1?(a.gulle?5:7):1.6), yk=a._d*(a.gulle?.1:.17), y=a._y+(hy-a._y)*f+Math.sin(f*Math.PI)*yk, dy=((hy-a._y)+Math.cos(f*Math.PI)*Math.PI*yk)/a._d;
      if(a.gulle){ if(ng<24) gulleI.setMatrixAt(ng++,_m.compose(_v.set(x,y,z),_q.identity(),_w.set(1,1,1))); if(Math.random()<dt*40) duman(x,y,z,.5,.55,.35,.6); } else for(let i=0;i<3;i++) okKoy(x+a._s[0]*(i-1),y+(i-1)*.12,z+a._s[1]*(i-1)*.8,(tx-x)/(d||1),dy,(tz-z)/(d||1)); }
    for(let i=ucan.length-1;i>=0;i--){ const a=ucan[i]; a.t+=dt; if(a.t<0) continue; if(a.t>a.k){ ucan.splice(i,1); continue; } const f=Math.min(1,a.t/a.s), y=(1-f)*17; if(f>=1&&!a.d){ a.d=1; if(Math.random()<.35) toz(a.x,.15,a.z,.8,.35,.6); } okKoy(a.x+(1-f)*-3,y+.45,a.z+(1-f)*7,.3,-1.6,-.7); }
    okI.count=nk; gulleI.count=ng; okI.instanceMatrix.needsUpdate=gulleI.instanceMatrix.needsUpdate=true;
    // sürekli yangınlar
    if(dt>0){ const a=[]; if(tip==="kale"){ if(oran<.85) a.push([-10.6,11.2,ONCEPHE-1.5,1.6]); if(oran<.65) a.push([9.5,10.5,ONCEPHE-2.5,1.9],[-2,25.5,ONCEPHE-28,2.4]); if(oran<.45) a.push([-6.5,2,ONCEPHE-4,2],[18,14,ONCEPHE-33,3]); if(oran<.25) a.push([2,1,ONCEPHE-4,2.2],[-24,16,ONCEPHE-30,3.2],[7,1.2,ONCEPHE-1,1.5]); } else if(dn){ if(oran<.85) a.push([26,4,-45,2.2]); if(oran<.6) a.push([13.5,3.5,-36,2]); if(oran<.4) a.push([0,5,-40,2.6],[-13,3,-35,1.6]); } else { if(oran<.8) a.push([-11,3.4,ONCEPHE-12,1.8]); if(oran<.55) a.push([11.5,3.4,ONCEPHE-13,2],[19,2.5,ONCEPHE-10,1.6]); if(oran<.3) a.push([0,6,ONCEPHE-14,2.6],[-19,2.6,ONCEPHE-9,1.6]); }
      for(const [x,y,z,s] of a){ if(Math.random()<dt*16) atesP(x+rnd(-.5,.5)*s,y,z,s); if(Math.random()<dt*4.5) duman(x,y+s,z,s*1.5,.13,.55,4.5); if(Math.random()<dt*5) parlama(x,y+.5,z,s*3.4,.3); }
      if(!dn) for(const [x,z] of [[-7.6,29.5],[8,29.2]]){ if(Math.random()<dt*14) atesP(x,.25,z,.7); if(Math.random()<dt*1.6) duman(x,1.2,z,.7,.4,.22,2.4); } if(!dn&&Math.random()<dt*1.4) toz(rnd(-16,16),.6,rnd(-20,14),5,.13,3.5); }
    if(M.simsek) for(let i=M.simsek.length-1;i>=0;i--){ const s=M.simsek[i]; s.t+=dt; s.l.material.opacity=Math.random()<.3?.3:1-s.t/.38; if(s.t>.38){ sahne.remove(s.l); s.l.geometry.dispose(); s.l.material.dispose(); M.simsek.splice(i,1); } }
    parca.guncelle(dt); alev.guncelle(dt); M.isik.guncelle(dt); M.serit.position.x+=(YER[G.yol]-M.serit.position.x)*Math.min(1,dt*10); M.serit.visible=!G.bitti;
    // kamera
    cepheZ+=((bulundu?en:15)-cepheZ)*Math.min(1,dt*1.8); if(G.bitti&&bitis) bitis+=dt; const lx=M.serit.position.x; if(bitis&&zaferli){ _v.set(Math.sin(bitis*.35)*9,10-Math.min(3,bitis),8-bitis*2.2); _o.set(0,6,-30); } else if(kamMod&&dn){ _v.set(lx+7.5,8.4,Math.min(36,cepheZ+13)); _o.set(lx*.7-1.5,1.6,cepheZ-11); } else if(kamMod){ _v.set(lx+2.1,5.6,Math.min(31,cepheZ+10.5)); _o.set(lx*.75,2.1,cepheZ-13); } else { _v.set(lx*.13,18.6,46.5); _o.set(lx*.06,.6,-6.5); }
    const kh=1-Math.exp(-(dt||0)*(kamGec<1?1.7:3.4)); kamGec=Math.min(1,kamGec+dt/2.4); kamP.lerp(_v,kh); kamB.lerp(_o,kh); if(G.sarsinti>.2) sars=Math.max(sars,.12); sars=Math.max(0,sars-dt); kam.position.copy(kamP); if(sars>0) kam.position.add(_w.set(rnd(-1,1)*sars*.7,rnd(-1,1)*sars*.7,0)); kam.lookAt(kamB); gunes.intensity=M.gunesG*(G.flas>0?1+G.flas*4:1);
    if(!this.cizme) R.render(sahne,kam);
    // kendiliğinden kalite: yavaş cihazda çözünürlüğü düşür
    const kd=performance.now(); if(this._son){ const f=kd-this._son; if(f<250) hizOrt+=(f-hizOrt)*.04; } this._son=kd; this._cpu=kd-g0; this._n=(this._n||0)+1; if(this._n>90&&!this.sabit){ if(hizOrt>27&&kalite>1){ kalite=Math.max(1,kalite-.35); this._n=0; } else if(hizOrt>34&&gunes.shadow.mapSize.x>1024){ gunes.shadow.mapSize.set(1024,1024); if(gunes.shadow.map){ gunes.shadow.map.dispose(); gunes.shadow.map=null; } this._n=0; } else if(hizOrt>42&&otG.count>500){ otG.count=500; this._n=0; } } }
};
const _h={}, _altin=new T.Color("#ffc64a");
function patlamaNamlu(x,y,z,s){ parlama(x,y,z,4.6,.16); for(let i=0;i<4;i++) atesP(x,y-.4,z+s*i*.35,1.1-i*.15); for(let i=0;i<8;i++) parca.at({x,y,z:z+s*i*.25,s0:.8,s1:3.4,a:.6,o:rnd(1.2,2.2),vx:rnd(-.7,.7),vy:rnd(.2,1),vz:s*rnd(1.5,5),r:.82,g:.79,b:.74,dv:rnd(-1,1)}); sars=Math.max(sars,.1); }
function kir(i){ seviye=i; kirik.value[i]=0; sars=Math.max(sars,.45); if(tip==="kale"){ for(const s of [-1,0,1]) for(let k=0;k<9;k++) parca.at({x:s*8.4+rnd(-3,3),y:rnd(1,11),z:ONCEPHE+rnd(-1,2),s0:2,s1:7,a:.7,o:rnd(1.6,3),vx:rnd(-1.5,1.5),vy:rnd(-.5,1.5),vz:rnd(.5,3),r:.66,g:.6,b:.52,dv:rnd(-.5,.5)}); for(let k=0;k<3;k++) patlama(rnd(-10,10),rnd(4,10),ONCEPHE+.5,1.5); } else for(let k=0;k<3;k++) patlama(rnd(-14,14),1,ONCEPHE-rnd(2,12),1.6); }
function tipAyarla(c){ bizM=c.bizTip||1; dusM=c.dusTip||-1; takimKur(bizM); takimKur(dusM); BIZ.copy(BIZ0); if(c.bizRenk&&bizM!==1){ BIZ.set(c.bizRenk); BIZ.getHSL(_h); if(_h.l>.72) BIZ.multiplyScalar(.8); } bayrakBiz.material=bizM===1?M.bizBez:M.bizBez2; M.bizBez2.color.set(c.bizRenk||"#3a6fb0"); tip=c.deniz?"deniz":c.kale?"kale":"meydan"; const su=tip==="deniz"; arazi=su?"":c.arazi||""; batan=[]; kaleG.visible=tip==="kale"; kampG.visible=tip==="meydan"; denizG.visible=su; bizG.visible=!su; for(const k of M.kara) k.visible=!su; M.serit.position.y=su?.55:.06; M.bayG[0].material=bizM===1?M.bizBez:M.bizBez2; const kr=arazi==="kar", cl=arazi==="col"; zeminM.map=kr?doku.zeminKar:cl?doku.zeminKum:doku.zemin; gokM.uniforms.m.value=kr?doku.gokKar:tip==="kale"?doku.gokKale:doku.gok;
  const ufuk=kr?"#c3ccd8":cl?"#e2b57c":tip==="kale"?"#d3a078":"#dc9d5a"; sahne.fog.color.set(ufuk); gokM.uniforms.a.value.set(ufuk); gokM.uniforms.b.value.set(kr?"#6d7889":"#4c5262"); sahne.fog.near=kr?45:62; sahne.fog.far=kr?170:215; M.tepe[0].color.set(ufuk).lerp(_k.set(kr?"#8a98ac":"#6d6478"),.35); M.tepe[1].color.set(ufuk).lerp(_k.set(kr?"#7a879b":cl?"#a87c4e":"#5a5048"),.55);
  zeminM.userData.ton.value.set(kr?"#e9eef6":cl?"#f3dfc0":"#a7b07a"); zeminM.userData.yol.value.set(kr?"#8f8a86":cl?"#a9824f":"#7d5f3e"); gunes.color.set(kr?"#fff1de":cl?"#ffe2b0":"#ffd7a2"); M.gunesG=kr?2.7:cl?3.7:3.6; M.yari.color.set(kr?"#cfdcf0":"#b9c6dd"); M.yari.groundColor.set(kr?"#9aa5b5":cl?"#a8845a":"#6a5238"); M.yari.intensity=kr?1.5:1.15; otG.visible=!su; M.su.u.uf.value.set(ufuk); M.ot.color.set(kr?"#cfd3d0":cl?"#e2c48a":"#ffffff"); if(otG.count!==500) otG.count=cl?420:kr?700:1500; karG.visible=kr; dusBezM.color.set(c.renk||"#777"); M.dusCadir.color.set(c.renk||"#777").lerp(_k.set("#fff"),.35); bekciler(); }
window.Sahne3D=Sahne3D;
export default Sahne3D;
