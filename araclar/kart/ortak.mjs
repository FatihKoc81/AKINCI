import {Sahne,M,S,lin,rn,tr,gurultu,toprak,T} from "./arac.mjs";
export const ALTIN="#d9a63a";
export const kisi=(s,o,yer)=>{ const b=new M.Kalip(); M.insanCiz(b,{hd:1,...o}); s.koy(b.bitir(),yer); };
export const yeniceri=(o={})=>({salvar:"#24406e",cizme:"#8a3414",kaftan:"#8f1a20",serit:ALTIN,kusak:"#d9caa6",sakal:"#2a1a10",kemer:1,bas:"bork",kolluk:"#d8cdb4",silah:"nisan",...o});
export const okcu=(o={})=>({salvar:"#5a2a20",cizme:"#5a3a22",kaftan:"#355a34",serit:ALTIN,kusak:"#8f1a20",sakal:"#3b281b",bas:"kalpak",silah:"yay",kolluk:"#5a3a22",...o});
export const ok=(s,x,y,z,yn,eg,L=.85)=>{ const b=new M.Kalip(), k=M.kutu, r=M.boru; b.ekle(r(.007,.007,L,6,0,0,0,Math.PI/2),{c:"#b8925c",r:.7}); b.ekle(r(0,.018,.07,5,0,0,-L/2-.03,-Math.PI/2),{c:"#cfd5da",r:.3,m:.9}); for(let i=0;i<3;i++) b.ekle(k(.004,.05,.13,Math.sin(i*2.1)*.018,Math.cos(i*2.1)*.018,L/2-.08,0,0,-i*2.1),{c:"#efe6d2",r:1}); s.koy(b.bitir(),{x,y,z,ry:yn,rx:eg}); };
export {Sahne,M,S,lin,rn,tr,gurultu,toprak,T};
