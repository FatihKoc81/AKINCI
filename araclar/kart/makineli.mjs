import {Sahne,M,S,rn,gurultu,toprak} from "./ortak.mjs";
const k=+process.argv[2]||.5, s=new Sahne(), b=new M.Kalip(), yuk=(x,z)=>gurultu(x*.9,z*.9)*.04-(z<-1.1?.0:0);
S.makineli(b,1); for(let r=0;r<3;r++) for(let i=-4;i<=4;i++){ const a=(i+(r%2)*.5)*.5; S.kumTorba(b,a,.1+r*.19,-1.02-.1*Math.cos(a)+Math.abs(a)*.12,a*.28,.6,i*3.1+r*7.7); }
for(const q of [-1,1]) for(let r=0;r<3;r++) for(let i=0;i<4;i++) S.kumTorba(b,q*(2.05+.1*i),.1+r*.19,-.45+i*.5+(r%2)*.2,Math.PI/2+q*.2,.6,i*5.3+r*2.9+q);
for(let i=0;i<46;i++){ const x=.35+rn(0,1.1), z=.1+rn(-.4,.7); b.ekle(M.boru(.011,.011,.065,8,x,.03,z,Math.PI/2,rn(0,3),0),{c:"#c49a45",r:.25,m:.95}); }
s.koy(b.bitir()); s.zemin(-14,14,-6,40,260,toprak("#33281b","#6e5738"),yuk); s.ot(9000,-9,9,-3.4,14,yuk,.08,.26,undefined,(x,z)=>Math.abs(x)<2.2&&z>-1.3&&z<1.6);
s.duman(0,1.0,-1.28,.10,.10,.17,40,17,"#ffe0a8",7); s.duman(0,1.03,-1.62,.2,.16,.3,7,2.4,"#e8cfa6",4); s.duman(-.1,1.25,-2.2,.55,.4,.7,1.4,0,"#cfc7ba",1.8); s.duman(.1,1.25,-.35,.16,.3,.16,1.6,0,"#e8e4dc",4);
s.ciz("makineli",{w:900*k,h:1200*k,spp:k<1?24:64,goz:[-1.9,1.5,-2.9],bak:[-.08,.82,-.45],fov:36,gunes:[-.8,.5,-.35],gr:[8.5,6,3.8],adim:.03,exp:.72,ufuk:[.80,.56,.38]});
