/* AKINCI 3D — deniz: su yüzeyi, kadırga ve kalyon modelleri. Hepsi kodla üretilir. */
import * as T from "../../vendor/three.module.min.js";
import { Kalip, yol, kutu, kure, boru } from "./model.js";

export const dalga=(x,z,t)=>.30*Math.sin(x*.16+t*1.1)+.24*Math.sin(z*.21-t*1.35+x*.07)+.10*Math.sin((x+z)*.45+t*2.1);
const say=(a,b,t)=>{ t=Math.max(0,Math.min(1,(t-a)/(b-a))); return t*t*(3-2*t); };

function yuzeyle(p,ix){ const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(p,3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
/* tekne: pruva -z yönünde */
function tekne(b,o){ const N=22,M=12,{L,W,D,H,bas,kic}=o, w=t=>W*(t<.45?Math.pow(Math.sin(Math.max(.02,t/.45)*Math.PI/2),.85):1-.36*say(.6,1,t)), yd=t=>H+bas*Math.pow(1-Math.min(1,t/.45),2)+kic*Math.pow(say(.5,1,t),1.5), z=t=>(t-.5)*L;
  const p=[],ix=[]; for(let i=0;i<=N;i++){ const t=i/N; for(let j=0;j<=M;j++){ const a=j/M*Math.PI, c=Math.cos(a), s=Math.pow(Math.sin(a),.62); p.push(Math.sign(c)*Math.pow(Math.abs(c),.8)*w(t), yd(t)-s*(D+yd(t)-H)*(.55+.45*say(0,.3,t)), z(t)+(t<.1?-(1-t/.1)*s*-.5:0)); } }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const a=i*(M+1)+j,c=a+M+1; ix.push(a,a+1,c,a+1,c+1,c); }
  const V=p.length/3; p.push(0,yd(1)-.1,z(1)); for(let j=0;j<M;j++) ix.push(V,N*(M+1)+j,N*(M+1)+j+1);
  let g=yuzeyle(p,ix); { const n=g.attributes.normal; let s=0; for(let i=0;i<V;i++) s+=n.getX(i)*p[i*3]; if(s<0){ for(let i=0;i<ix.length;i+=3){ const q=ix[i]; ix[i]=ix[i+1]; ix[i+1]=q; } g=yuzeyle(p,ix); } }
  const tah=(a,c,e)=>(x,y,zz)=>{ const k=Math.floor(y*5.2+20), h=Math.sin(k*12.9+Math.floor(zz*.8+k*.37)*78.2)*43758.5; return y>yd((zz/L)+.5)-.24?e:(h-Math.floor(h))>.5?a:c; }; b.ekle(g,{c:tah(o.a,o.b,o.e),r:.8});
  // güverte
  const q=[],iq=[]; for(let i=0;i<=N;i++){ const t=i/N; q.push(-w(t)*.93,yd(t)-.22,z(t),w(t)*.93,yd(t)-.22,z(t)); if(i<N){ const a=i*2; iq.push(a,a+2,a+1,a+1,a+2,a+3); } } b.ekle(yuzeyle(q,iq),{c:(x,y,zz)=>Math.floor(x*6+40)%2?"#a98455":"#94703f",r:.9});
  // iç küpeşte ve parmaklık
  for(const s of [-1,1]){ const d=[],id=[]; for(let i=0;i<=N;i++){ const t=i/N; d.push(s*w(t)*.94,yd(t)-.24,z(t),s*w(t)*.97,yd(t),z(t)); if(i<N){ const a=i*2; s<0?id.push(a,a+1,a+2,a+1,a+3,a+2):id.push(a,a+2,a+1,a+1,a+2,a+3); } } b.ekle(yuzeyle(d,id),{c:o.b}); b.ekle(yol(Array.from({length:12},(_,i)=>{ const t=i/11; return [s*w(t)*1.0,yd(t)+.02,z(t),.055,.055]; }),5,true),{c:o.e2||o.e,r:.6}); }
  return {w,yd,z}; }
function yelkenUc(b,A,B,C,sis,renk){ // üç köşeli yelken: A pruva altı, B serenin tepesi, C iskota
  const n=9,p=[],ix=[],nr=new T.Vector3().crossVectors(new T.Vector3(...B).sub(new T.Vector3(...A)),new T.Vector3(...C).sub(new T.Vector3(...A))).normalize(); let v=0; const id={}; for(let i=0;i<=n;i++) for(let j=0;j<=n-i;j++){ const u=i/n,w=j/n,k=1-u-w, s=Math.sin(Math.PI*Math.min(1,k*1.0))*Math.sin(Math.PI*Math.max(u,w)*.98+.02)*sis; p.push(A[0]*k+B[0]*u+C[0]*w+nr.x*s,A[1]*k+B[1]*u+C[1]*w+nr.y*s,A[2]*k+B[2]*u+C[2]*w+nr.z*s); id[i+","+j]=v++; }
  for(let i=0;i<n;i++) for(let j=0;j<n-i;j++){ ix.push(id[i+","+j],id[(i+1)+","+j],id[i+","+(j+1)]); if(j<n-i-1) ix.push(id[(i+1)+","+j],id[(i+1)+","+(j+1)],id[i+","+(j+1)]); }
  b.ekle(yuzeyle(p,ix),{c:renk,r:.95}); b.ekle(yuzeyle(p.map((q,i)=>q-[nr.x,nr.y,nr.z][i%3]*.03),ix.map((q,i)=>ix[i-i%3+[0,2,1][i%3]])),{c:renk,r:.95}); }
function yelkenDort(b,x0,x1,y0,y1,z,sis,renk){ const n=8,p=[],ix=[]; for(let i=0;i<=n;i++) for(let j=0;j<=n;j++){ const u=i/n,v=j/n,d=1-.16*v; p.push(((x0+(x1-x0)*u))*d, y0+(y1-y0)*v-(1-v)*Math.sin(u*Math.PI)*-.25, z-Math.sin(u*Math.PI)*Math.sin(Math.min(1,(1-v)*1.15+.05)*Math.PI*.8)*sis); }
  for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const a=i*(n+1)+j,c=a+n+1; ix.push(a,c,a+1,a+1,c,c+1); } b.ekle(yuzeyle(p,ix),{c:renk,r:.95}); b.ekle(yuzeyle(p.map((q,i)=>i%3===2?q+.03:q),ix.map((q,i)=>ix[i-i%3+[0,2,1][i%3]])),{c:renk,r:.95}); }
// yelken ve sereni direğin çevresinde rüzgâra döndür
const don=(q,z0,a)=>{ const c=Math.cos(a),n=Math.sin(a),x=q[0],z=q[2]-z0; return [x*c+z*n,q[1],z0-x*n+z*c,...q.slice(3)]; };
function direk(b,x,z,y0,h,r,c){ b.ekle(boru(r*.55,r,h,7,x,y0+h/2,z),{c,r:.8}); b.ekle(kure(r*1.5,x,y0+h,z),{c:"#d9a63a",r:.3,m:.9}); }

export function gemiModel(tur,taraf){ const b=new Kalip(), T1=taraf===1, bez="#ece2c8", bez2=T1?"#e2d4b2":"#ddd6c6";
  if(tur==="kadirga"){ const o=tekne(b,{L:8.2,W:1.12,D:.85,H:.95,bas:.55,kic:.85,a:T1?"#7a4a28":"#5b4632",b:T1?"#693d20":"#4c3a29",e:"takim",e2:"#d9a63a"}); 
    b.ekle(yol([[0,1.25,-3.9,.09,.09],[0,1.45,-4.7,.07,.07],[0,1.7,-5.5,.03,.03]],6,true),{c:"#d9a63a",r:.35,m:.8});
    for(const s of [-1,1]) for(let i=0;i<9;i++){ const z=-2.3+i*.55, t=z/8.2+.5, w=o.w(t), y=.86, A=[y,z,.55,s>0?0:.25]; b.ekle(yol([[s*(w-.15),y+.1,z,.03,.03],[s*(w+1.75),-.12,z,.03,.03]],4,true,[0,0,1]),{c:"#b98f58",A}); b.ekle(kutu(.5,.03,.15,s*(w+1.85),-.16,z,0,0,-s*.55),{c:"#cfa86a",A});
      if(i%2===0&&T1){ b.ekle(kure(.24,s*(w+.03),1.02,z+.26,.28,1,1,8,6),{c:i%4?"#b3202a":"#2f5a8a",r:.5}); b.ekle(kure(.08,s*(w+.1),1.02,z+.26,.6,1,1,6,5),{c:"#d9a63a",r:.3,m:.9}); } }
    direk(b,0,-.7,.7,4.6,.09,"#5a3a20"); b.ekle(yol([[-.1,2.2,-3.6,.05,.05],[-.1,4.4,-1.1,.07,.07],[-.1,6.6,1.3,.03,.03]].map(q=>don(q,-.7,.85)),5,true),{c:"#6a4526"});
    { const Y=[[-.1,2.15,-3.55],[-.1,6.5,1.25],[-.1,1.75,1.7]].map(q=>don(q,-.7,.85)); yelkenUc(b,...Y,-.75,(x,y,z)=>{ const v=x*.75+y*.38; return Math.floor(v*1.15+20)%3===0?"takim":Math.floor(v*3.45+60)%3?bez:bez2; }); }
    // kıç köşkü
    for(const s of [-1,1]) for(const z of [2.5,3.6]) b.ekle(boru(.035,.035,1.05,5,s*.6,2.05,z),{c:"#d9a63a",r:.4,m:.7}); b.ekle(yol([[0,2.5,2.35,.78,.28],[0,2.62,3.05,.82,.34],[0,2.5,3.8,.74,.26]],10,true),{c:(x,y,z)=>Math.floor(x*4+20)%2?"takim":bez,r:.9}); b.ekle(kure(.13,0,2.75,4.05),{c:"#ffd98a",r:.2,m:.4}); }
  else { const o=tekne(b,{L:10.4,W:1.75,D:1.25,H:1.6,bas:.9,kic:1.9,a:T1?"#6e4326":"#6a4a2c",b:T1?"#5d371d":"#573b22",e:"takim",e2:"#d9a63a"});
    b.ekle(yol([[0,2.5,-5,.12,.12],[0,3.1,-6.3,.09,.09],[0,3.7,-7.4,.04,.04]],6,true),{c:"#5a3a20"});
    for(const s of [-1,1]) for(let i=0;i<6;i++){ const z=-2.7+i*1.05, w=o.w(z/10.4+.5); b.ekle(kutu(.05,.34,.36,s*(w*.985),.98,z),{c:"#1a100a"}); b.ekle(boru(.085,.11,.62,7,s*(w+.2),.98,z,0,0,Math.PI/2),{c:T1?"#a17a3c":"#3c3e42",r:.4,m:.85}); }
    for(const s of [-1,0,1]) for(const y of [2.35,2.9]) b.ekle(kutu(.36,.34,.05,s*.55,y,5.2),{c:"#ffcf78",r:.3}); b.ekle(kutu(2.2,.09,.09,0,3.25,5.2),{c:"#d9a63a",r:.35,m:.8}); b.ekle(kure(.2,0,3.9,5.1),{c:"#ffd98a",r:.2,m:.4});
    const sr=(x,y,z)=>Math.floor(x*1.25+20.5)%2?"takim":Math.floor(y*3)%4?bez:bez2;
    if(T1){ for(const [z,h,k] of [[-1.7,7,1],[1.9,6.2,.86]]){ direk(b,0,z,1.2,h,.12,"#5a3a20"); b.ekle(yol([[-.14,3.1,z-3*k,.06,.06],[-.14,5.6,z-.2,.08,.08],[-.14,8.6*k+.6,z+2.3*k,.035,.035]].map(q=>don(q,z,.8)),5,true),{c:"#6a4526"}); yelkenUc(b,...[[-.14,3.05,z-2.95*k],[-.14,8.5*k+.6,z+2.25*k],[-.14,2.7,z+2.5*k]].map(q=>don(q,z,.8)),-1,(x,y,zz)=>{ const v=x*.75+y*.38; return Math.floor(v*.95+20)%3===0?"takim":Math.floor(v*2.9+60)%3?bez:bez2; }); } }
    else for(const [z,h,k] of [[-2.2,6.8,.88],[.7,8,1],[3.3,5.6,.68]]){ direk(b,0,z,1.4,h,.13,"#5a3a20"); for(const [y0,y1,w] of [[2.9,5.3,2.3],[5.5,7.4,1.75]]){ const a=y0*k+.5,c=y1*k+.7; b.ekle(boru(.05,.05,w*2*k+.3,5,0,c+.04,z-.12,0,0,Math.PI/2),{c:"#6a4526"}); yelkenDort(b,-w*k,w*k,a,c,z-.14,.75*k,sr); } } }
  return b.bitir(); }

export const GUVERTE={kadirga:.76,kalyon:1.45}, YERLER={kadirga:[[0,-2.6],[-.55,-1.7],[.55,-1.7],[-.5,.4],[.55,.7]],kalyon:[[0,-3],[-.9,-2],[.9,-2],[-.9,.4],[.9,.5]]};

export function suKur(sahne,doku,zaman){ const g=new T.PlaneGeometry(1,1,150,150); g.rotateX(-Math.PI/2); const P=g.attributes.position; for(let i=0;i<P.count;i++){ const f=v=>Math.sign(v)*(Math.abs(v)*2<.6?Math.abs(v)*2*70:42+(Math.abs(v)*2-.6)*430); P.setXYZ(i,f(P.getX(i)),0,f(P.getZ(i))-6); }
  const u={uZ:zaman,m:{value:doku.gok},n:{value:doku.zeminN},gn:{value:new T.Vector3(26,30,22).normalize()},der:{value:new T.Color("#0d3440")},sig:{value:new T.Color("#2f7f80")},uf:{value:new T.Color("#dc9d5a")},gr:{value:new T.Color("#ffd7a2")}};
  const m=new T.ShaderMaterial({uniforms:u,fog:false,vertexShader:`uniform float uZ; varying vec3 w; varying vec3 N; varying float h;
    void main(){ vec3 p=position; float a=p.x*.16+uZ*1.1,b=p.z*.21-uZ*1.35+p.x*.07,c=(p.x+p.z)*.45+uZ*2.1; float k=smoothstep(130.,50.,length(p.xz)); h=(.30*sin(a)+.24*sin(b)+.10*sin(c))*k; p.y=h-.12;
      N=vec3(-(.048*cos(a)+.0168*cos(b)+.045*cos(c)),1.,-(.0504*cos(b)+.045*cos(c))); w=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader:`uniform float uZ; uniform sampler2D m,n; uniform vec3 gn,der,sig,uf,gr; varying vec3 w; varying vec3 N; varying float h;
    vec3 gok(vec3 r){ float u=atan(r.x,-r.z)/1.75+.5, e=asin(clamp(r.y,0.,1.)); vec3 c=texture2D(m,vec2(u,clamp(e/.62,.01,.99))).rgb; return mix(uf,c,smoothstep(-.02,.06,e)); }
    void main(){ vec3 V=cameraPosition-w; float L=length(V); V/=L; vec2 a=texture2D(n,w.xz*.055+vec2(uZ*.018,uZ*.03)).xy-.5, b=texture2D(n,w.zx*.13+vec2(-uZ*.04,uZ*.022)).xy-.5, c=texture2D(n,w.xz*.021-vec2(uZ*.012,-uZ*.008)).xy-.5; float uz=smoothstep(170.,20.,L);
      vec3 q=normalize(vec3(N.x*2.2,1.,N.z*2.2)+vec3((a*1.1+b*.8+c*.9).x,0.,(a*1.1+b*.8+c*.9).y)*(.25+.5*uz)); float F=.025+.975*pow(1.-max(dot(q,V),0.),5.); vec3 r=reflect(-V,q); r.y=abs(r.y);
      float iy=clamp(h*.9+.45+(a.x+b.y)*.5,0.,1.); vec3 k=mix(der,sig,iy*.62); k+=sig*pow(max(dot(V,-gn*vec3(1.,-.2,1.)),0.),3.)*.25; vec3 s=mix(k,gok(r),clamp(F*.92+.05,0.,1.));
      s+=gr*pow(max(dot(reflect(-gn,q),V),0.),180.)*3.2*uz+gr*pow(max(dot(reflect(-gn,q),V),0.),22.)*.05; float kp=smoothstep(.50,.72,h+(a.x*b.y)*3.+(b.x+a.y)*.7)*uz; s=mix(s,vec3(.80,.88,.89),kp*.34); s=mix(s,uf,smoothstep(70.,220.,L)*.75);
      gl_FragColor=vec4(s,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
  const su=new T.Mesh(g,m); su.frustumCulled=false; su.renderOrder=-.5;
  // gemilerin çevresindeki köpük ve dümen suyu
  const kg=new T.PlaneGeometry(1,1); kg.rotateX(-Math.PI/2); const kI=new T.InstancedMesh(kg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uZ:zaman,n:{value:doku.duman}},vertexShader:"varying vec2 u;varying float s;varying float o;void main(){u=uv*2.-1.;s=instanceColor.r;o=instanceColor.g*9.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}",
    fragmentShader:"uniform float uZ;uniform sampler2D n;varying vec2 u;varying float s;varying float o;void main(){float d=length(vec2(u.x*2.1,(u.y-.12)*1.25));float hal=smoothstep(1.02,.80,d)*smoothstep(.45,.78,d);float iz=smoothstep(.62,.1,abs(u.x)*(1.6+u.y*.4))*smoothstep(-.02,-.35,u.y)*smoothstep(-1.,-.55,u.y);float g=texture2D(n,u*.45+vec2(o,uZ*.09+o)).a+texture2D(n,u.yx*.8-vec2(uZ*.07,o)).a;float a=(hal*(.35+.5*s)+iz*s*.9)*smoothstep(.35,1.15,g);gl_FragColor=vec4(vec3(.93,.97,.97),a*.85);\n#include <colorspace_fragment>\n}"}),60); kI.frustumCulled=false; kI.renderOrder=1; kI.count=0; kI.setColorAt(0,new T.Color(1,1,1));
  return {su,kI,u}; }
