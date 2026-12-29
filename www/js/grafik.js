/* Grafik tercihleri kayit uyumlu ve sadece istemciye ait. */
"use strict";
const WoeGrafik=(()=>{
 const profiller=Object.freeze({dusuk:Object.freeze({ad:"Düşük",dpr:1,shadow:512,grass:500}),orta:Object.freeze({ad:"Orta",dpr:1.4,shadow:1024,grass:900}),yuksek:Object.freeze({ad:"Yüksek",dpr:2,shadow:2048,grass:1500})});
 const sec=k=>Object.prototype.hasOwnProperty.call(profiller,k)?k:"dusuk";
 const tercih=()=>sec(typeof P!=="undefined"&&P&&P.ayar&&P.ayar.grafik);
 return Object.freeze({profiller,sec,tercih,ayar:()=>profiller[tercih()]});
})();
