/* Oyun kolu: sadece oyun içindeki görünür kontroller; gerçek dokunma akışı korunur. */
"use strict";
(()=>{
 const $=id=>document.getElementById(id), dirs=["left","right","up","down"], allowed=new Set([...dirs,"a","b","x","y","l1","r1","l2","r2","start","select","back"]);
 let last="", lastAt=0;
 const modalAcik=()=>!$("modal").classList.contains("gizli");
 const savas=()=>$("scr-savas").classList.contains("on");
 const root=()=>modalAcik()?$("mkutu"):document.querySelector(".scr.on");
 const temizle=()=>document.querySelectorAll("[data-kol-secili]").forEach(e=>e.removeAttribute("data-kol-secili"));
 const secenekler=()=>{
  const kurs=root();if(!kurs)return [];
  return [...kurs.querySelectorAll("button,[data-a],[data-n],a[href]")].filter(e=>{
   if(e.matches(":disabled,[aria-disabled=true]")||e.closest(".gizli"))return false;
   const r=e.getBoundingClientRect(),st=getComputedStyle(e);
   return r.width>0&&r.height>0&&st.visibility!=="hidden"&&st.display!=="none"&&!Array.from(e.children).some(c=>c.matches("button,[data-a],[data-n]"));
  });
 };
 function sec(e){temizle();if(!e)return; e.setAttribute("data-kol-secili","1"); if(e.matches("button,a[href]"))e.focus({preventScroll:true}); e.scrollIntoView({block:"nearest",inline:"nearest"});}
 function aktif(a){return a.find(e=>e.hasAttribute("data-kol-secili"));}
 function yon(ad){
  const a=secenekler();if(!a.length)return false;const e=aktif(a);if(!e){sec(a[0]);return true;}
  const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  let best=null,puan=Infinity;
  for(const q of a){if(q===e)continue;const b=q.getBoundingClientRect(),dx=b.left+b.width/2-x,dy=b.top+b.height/2-y;
   const p=ad==="left"?-dx:ad==="right"?dx:ad==="up"?-dy:dy;
   if(p<5)continue;
   const cross=Math.abs(ad==="left"||ad==="right"?dy:dx),n=p+cross*3;
   if(n<puan){best=q;puan=n;}
  }
  if(best)sec(best);return true;
 }
 function geri(){
  if(modalAcik()){if(savas()&&$("dDevam"))$("dDevam").click();else UI.modalKapat();temizle();return true;}
  if(savas())return Savas.kol("start");
  const r=root(),b=r&&r.querySelector('button[data-a="geri"]');if(b)b.click();
  temizle();return !!b;
 }
 function uygula(ad){
  if(document.hidden||!allowed.has(ad))return false;
  const simdi=performance.now();if(last===ad&&simdi-lastAt<120)return true;last=ad;lastAt=simdi;
  if(ad==="back")return geri();
  if(savas()&&!modalAcik()){temizle();return Savas.kol(ad);}
  if(ad==="start"&&savas()&&modalAcik()&&$("dDevam")){$("dDevam").click();return true;}
  if(dirs.includes(ad))return yon(ad);
  if(ad==="b")return geri();
  if(ad==="a"){const a=secenekler(),e=aktif(a);if(e){e.click();if(!e.isConnected||!root()?.contains(e))temizle();}else sec(a[0]);return true;}
  return false;
 }
 window.AkinciKol=uygula;
 document.addEventListener("pointerdown",temizle,{capture:true});
 const keyboard={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",Enter:"a",Escape:"back"};
 document.addEventListener("keydown",e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||e.target.isContentEditable)return;const ad=keyboard[e.key];if(ad&&uygula(ad))e.preventDefault();});
 // Browser standard gamepad only; Android receives native events, avoiding duplicate dispatch.
 if(!(window.Capacitor&&Capacitor.getPlatform&&Capacitor.getPlatform()==="android")){
  const prev=new Map(), buton={0:"a",1:"b",2:"x",3:"y",4:"l1",5:"r1",6:"l2",7:"r2",8:"select",9:"start",12:"up",13:"down",14:"left",15:"right"};
  function tara(){
   const alive=new Set();for(const g of navigator.getGamepads?.()||[]){if(!g||g.mapping!=="standard")continue;alive.add(g.index);
    const a=new Set(),v=prev.get(g.index)||new Set();if(!document.hidden){
     for(const [i,ad] of Object.entries(buton))if(g.buttons[i]?.pressed)a.add(ad);
     if(g.axes[0]<-.6)a.add("left");if(g.axes[0]>.6)a.add("right");if(g.axes[1]<-.6)a.add("up");if(g.axes[1]>.6)a.add("down");
     for(const ad of a)if(!v.has(ad))uygula(ad);
    }prev.set(g.index,a);
   }for(const i of prev.keys())if(!alive.has(i))prev.delete(i);
   requestAnimationFrame(tara);
  }requestAnimationFrame(tara);
 }
})();
