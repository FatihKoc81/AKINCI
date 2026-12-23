import {Sahne,M,S,rn,gurultu,toprak,T} from "./ortak.mjs";
const k=+process.argv[2]||.5, s=new Sahne(), b=new M.Kalip(), yuk=(x,z)=>gurultu(x*.5,z*.5)*.1; const A=1.02; S.rampa(b,1,A); s.koy(b.bitir(),{});
{ const f=new M.Kalip(); S.fuze(f,1); const t=4.6, y=1.5+Math.sin(A)*t+Math.cos(A)*.62, z=4.1-Math.cos(A)*t+Math.sin(A)*.62; s.koy(f.bitir(),{x:0,y,z,rx:-(Math.PI/2-A)});
  const d=[0,-Math.sin(A),Math.cos(A)]; for(let i=0;i<7;i++){ const q=.35+i*.5; s.duman(0,y+d[1]*q,z+d[2]*q,.26+i*.06,.42+i*.06,.42+i*.06,14-i*1.4,15-i*1.6,"#ffe0a8",2.4); }
  for(let i=0;i<9;i++) s.duman(rn(-1.6,1.6),.7+rn(0,.8),6.2+i*.55+rn(-.4,.4),1.9,1.25+i*.05,1.7,2.0,i<3?1.1-i*.3:0,"#d6cdbf",.75); for(const q of [-1,1]) for(let i=0;i<5;i++) s.duman(q*(2.4+i*1.1),.6+i*.12,5.4+i*.5,1.5,1.0,1.4,1.5,0,"#cbbfae",.8); }
s.zemin(-26,26,-14,50,260,toprak("#33281b","#6e573a"),yuk); s.ot(14000,-16,12,-13,9,yuk,.12,.4,["#6d6a35","#857641","#56572c"],(x,z)=>Math.abs(x)<1.8&&z>-4.6);
s.ciz("fuze",{w:900*k,h:1200*k,spp:k<1?24:64,goz:[-10.5,2.0,-9.2],bak:[-.1,5.0,2.2],fov:47,gunes:[-.75,.40,-.25],gr:[8.5,5.9,3.7],adim:.14,ufuk:[.80,.56,.38]});
