const fs=require('fs'),vm=require('vm'),assert=require('assert');
global.window=global;
let buttons={},cfg;
const el=id=>buttons[id]??={dataset:{},querySelectorAll(sel){return Array.from({length:sel==='[data-w]'?8:sel==='[data-f]'?3:2},(_,i)=>Object.assign(el(sel+i),{dataset:{[sel[6]]:i}}))}};
global.document={getElementById:el};
global.P={ayar:{uc:false},altin:0,elmas:0};global.kaydet=()=>{};
global.Savas={baslat:x=>cfg=x};
global.UI={EKRAN:{},ust:()=>'',ekranGoster:()=>{},modal:()=>{}};
for(let name of ['motor','yuz','caglar']) vm.runInThisContext(fs.readFileSync('www/js/'+name+'.js','utf8'));
UI.EKRAN.caglar();
let victories=0;
for(let i=0;i<8;i++){
 el('[data-w]'+i).onclick();
 for(let j=0;j<3;j++){
  el('[data-f]'+j).onclick();
  for(let n=0;n<5;n++){
   el('[data-t]'+(n%2)).onclick();el('march').onclick();
   const g=Motor.kur(cfg,cfg.ordu,cfg.tohum);
   for(let tick=0;tick<10000&&!g.bitti;tick++){
    if(tick%16===0) Motor.cikar(g,'akinci',1);
    Motor.adim(g)
   }
   if(g.zafer) victories++;
   assert(Number.isFinite(g.pCan)&&Number.isFinite(g.dCan));
   cfg.bitti(false,0,{cekildi:true});el('march').onclick();
   cfg.bitti(true,2,{});cfg.bitti(true,2,{});
  }
 }
}
assert.equal(P.altin,24000);assert.equal(P.elmas,960);assert.equal(Object.keys(P.caglar).length,24);
console.log('120 configs, withdrawal, simulated rewards and repeat guard OK. Single lane bot wins:',victories);
