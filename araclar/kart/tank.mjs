import {Sahne,M,S,lin,rn,tr,gurultu,toprak} from "./arac.mjs";
const k=+process.argv[2]||1, s=new Sahne(), b=new M.Kalip(); S.tank(b,1,{isaret:0}); 
const yuk=(x,z)=>gurultu(x*.7,z*.7)*.09+.02*Math.sin(x*13+z*11)+(Math.abs(Math.abs(x+z*.0-0)-1.36)<.3?-.03:0);
s.koy(b.bitir(),{y:.0,ry:0});
s.zemin(-14,14,-9,40,260,toprak("#33281b","#6e573a"),yuk); s.ot(12000,-9,9,-7,16,yuk,.1,.3,["#6d6a35","#857641","#56572c"],(x,z)=>Math.abs(x)<1.75&&z>-3.2);
// namlu ağzı alevi ve dumanı, palet tozu, egzoz
s.duman(0,2.12,-5.0,.42,.42,.75,9,9,"#ffd9a0",2.2); s.duman(.05,2.2,-5.9,.8,.75,.9,3.2,2.2,"#d8c3a4",1.5); s.duman(-.2,2.5,-6.3,1.2,1.0,1.1,1.5,.25,"#c8b8a2",1.1);
for(const q of [-1,1]) for(let i=0;i<4;i++) s.duman(q*(1.7+i*.25),.35+i*.1,1.5+i*1.1,.9,.55,1.1,.8,0,"#a58c66",1.2); s.duman(-.6,2.1,3.6,.6,.7,.8,1.4,0,"#4a443e",1.5);
s.ciz("tank",{w:900*k,h:1200*k,spp:k<1?24:64,goz:[-5.0,1.75,-9.6],bak:[-.55,1.5,-1.7],fov:39,gunes:[-.75,.42,-.25],gr:[8.5,5.9,3.7],ufuk:[.80,.56,.38],zen:[.22,.28,.40],adim:.07});
