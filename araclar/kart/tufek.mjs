import {Sahne,kisi,yeniceri,rn,gurultu,toprak} from "./ortak.mjs";
const k=+process.argv[2]||.5, s=new Sahne(), yuk=(x,z)=>gurultu(x*.8,z*.8)*.05;
const SK=["#2a1a10","#3b281b","#1d130c","#4a3020","#2a1a10"], KF=["#6a181a","#1d3354","#6a181a","#2a4230","#6a181a"];
// hat uzaklaşarak dizilir, herkes sola nişan alır
for(let i=0;i<7;i++){ const x=.06*((i*5)%3-1), z=-.1+i*.78; kisi(s,yeniceri({kaftan:KF[i%5],sakal:SK[i%5],sakalboy:.5+(i%3)*.4,yas:28+i*4,ten:["#c08a63","#b57e58","#c99770"][i%3]}),{x,z,y:yuk(x,z),ry:Math.PI/2+((i*7)%3-1)*.035,s:1+((i*5)%3-1)*.015});
  const nx=x-1.36, nz=z+.055; if(i!==2){ s.duman(nx-.13,1.625,nz,.17,.10,.10,34,15,"#ffd9a0",6); s.duman(nx-.42,1.67,nz,.36,.22,.24,7,1.2,"#dcd2c4",3); s.duman(nx-.95,1.82,nz+.1,.5,.36,.4,3.2,0,"#cfc7ba",2); } }
for(let i=0;i<9;i++) s.duman(-3.4+rn(-.7,.9),.9+rn(0,1.1),1.2+i*.9,1.0,.7,1.0,.7,0,"#cbbfae",1.1);
s.zemin(-9,9,-5,28,240,toprak("#3a2c1d","#7a6040"),yuk); s.ot(9000,-6,8,-3.5,12,yuk,.05,.17);
s.ciz("tufek",{w:900*k,h:1200*k,spp:k<1?24:64,goz:[-2.3,1.62,-2.9],bak:[-.62,1.42,.4],fov:40,gunes:[-.75,.5,-.5],gr:[8,5.8,3.8],adim:.05,exp:.6});
