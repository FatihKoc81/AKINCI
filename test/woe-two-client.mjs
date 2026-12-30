// Real generated Worker + disposable local D1/DO; no production endpoint or real players.
// Two distinct simulated remote clients use independent HTTP authorization headers.
import assert from 'node:assert/strict';
import {Miniflare} from 'miniflare';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import vm from 'node:vm';
const dir=await mkdtemp(join(tmpdir(),'woe-two-client-'));
const src=async p=>readFile(new URL('../'+p,import.meta.url),'utf8');
const modules=[{type:'ESModule',path:'worker.js',contents:await src('sunucu/worker.js')},{type:'ESModule',path:'eski.js',contents:await src('sunucu/eski.js')}];
const schema=(await src('sunucu/sema.sql')).split('\n').filter(s=>!s.startsWith('--')).join('\n');
let mf,base;
const ctx=vm.createContext({});
for(const p of ['www/js/motor.js','www/js/mantik.js','www/js/cihan.js'])vm.runInContext(await src(p),ctx,{filename:p});
const M=ctx.Mantik;
const open=async()=>{
 mf=new Miniflare({workers:[{name:'woe-two-remote-simulation',modules,compatibilityDate:'2024-11-01',bindings:{MODERATION_TOKEN:'synthetic-only-qa-token-0123456789'},d1Databases:{DB:'00000000-0000-4000-8000-000000000003'},durableObjects:{DUNYA:{className:'Dunya',useSQLite:true}}}],d1Persist:join(dir,'d1'),durableObjectsPersist:join(dir,'do'),host:'127.0.0.1',port:0});
 base=await mf.ready;
 assert(['127.0.0.1','localhost'].includes(base.hostname),'For local fixture only');
 const db=await mf.getD1Database('DB');
 for(const q of schema.split(';').map(s=>s.trim()).filter(Boolean))await db.prepare(q).run();
 return db;
};
const req=async(path,{acc,body,code=200}={})=>{
 assert(path.startsWith('/api/v2/'));
 const headers={'Content-Type':'application/json'};
 if(acc)headers['X-Oyuncu']=acc.id+':'+acc.anahtar;
 const r=await fetch(new URL(path,base),{headers,method:body===undefined?'GET':'POST',body:body===undefined?undefined:JSON.stringify(body)});
 assert.equal(r.status,code,path+' HTTP status');
 return r.json();
};
const register=ad=>req('/api/v2/kayit',{body:{ad}});
const remote=acc=>({
 world:(s='s1')=>req('/api/v2/dunya?s='+s,{acc}),
 order:(e,s='s1')=>req('/api/v2/emir',{acc,body:{s,e}}),
});
try{
 await open();
 const [a,b]=await Promise.all([register('QA Client A'),register('QA Client B')]);
 assert.notEqual(a.id,b.id);assert.notEqual(a.anahtar,b.anahtar);
 const A=remote(a),B=remote(b);
 let [wa,wb]=await Promise.all([A.world(),B.world()]);
 assert.equal(wa.dunya.sunucu,'s1');assert.equal(wb.dunya.sunucu,'s1');
 assert.equal(wa.ozel.benim,null);assert.equal(wb.ozel.benim,null);
 const world=wa.dunya;
 let chosen;
 for(const D of Object.values(world.devletler)){
   let ruler=world.karakterler[D.hukumdar];
   if(!ruler||ruler.oyuncu||ruler.olum!=null||world.yilNow-ruler.dogum<16||D.ordu<3000)continue;
   let target=Object.values(world.karakterler).find(k=>k.id!==ruler.id&&k.devlet===D.id&&!k.oyuncu&&k.olum==null&&k.cins==='e'&&world.yilNow-k.dogum>=16);
   if(!target)continue;
   let borders=[];try{borders=M.seferHedefleri(world,target)}catch{}
   if(!borders.length)continue;
   chosen={ruler,target,borders};break;
 }
 assert(chosen,'Need eligible historical ruler and separate adult character in generated world');
 const {ruler,target,borders}=chosen;
 const take=(C,k)=>C.order({tur:'sec',kim:k.id});
 assert((await take(A,ruler)).sonuc.ok,'A claim');
 assert((await take(B,target)).sonuc.ok,'B claim');
 [wa,wb]=await Promise.all([A.world(),B.world()]);
 assert.equal(wa.ozel.benim,ruler.id);assert.equal(wb.ozel.benim,target.id);
 assert.equal(wa.dunya.karakterler[target.id].oyuncu.id,b.id);
 assert.equal(wb.dunya.karakterler[ruler.id].oyuncu.id,a.id);
 assert.notEqual(wa.ozel.benim,wb.ozel.benim);
 const job=target.gorev==='vezir'?'sadrazam':'vezir';
 // Non-ruler cannot grant themselves an arbitrary appointment.
 assert.equal((await B.order({tur:'ata',kim:ruler.id,gorev:job})).sonuc.ok,false);
 // A causes a real server-authoritative state change visible to B.
 const appointment=await A.order({tur:'ata',kim:target.id,gorev:job});
 assert(appointment.sonuc.ok,appointment.sonuc.mesaj);
 wb=await B.world();
 assert.equal(wb.ozel.kendim.gorev,job);
 const appointmentMail=wb.ozel.mektup.find(x=>/makamına atandın/i.test(x.m));
 assert(appointmentMail,'B receives appointment notification');
 wa=await A.world();
 assert(!wa.ozel.mektup.some(x=>x.m===appointmentMail.m),'B mail must be private');
 // Genuine asynchronous request/approval between the separate identities, no simulated AI ruler.
 const border=M.seferHedefleri(wb.dunya,wb.ozel.kendim)[0]||borders[0];
 assert(border);
 const proposal=await B.order({tur:'seferArz',il:border});
 assert(proposal.sonuc.ok,proposal.sonuc.mesaj);
 wa=await A.world();
 const pending=wa.ozel.arz.find(x=>x.kim===target.id&&x.il===border);
 assert(pending,'A sees pending request, authoritative shared world');
 assert(!proposal.ozel.kendim.izin,'B must not be automatically approved while real client A is ruler');
 assert.equal((await B.order({tur:'arzCevap',teklif:pending.id,kabul:true})).sonuc.ok,false,'B cannot impersonate A');
 const answer=await A.order({tur:'arzCevap',teklif:pending.id,kabul:true});
 assert(answer.sonuc.ok,answer.sonuc.mesaj);
 wb=await B.world();
 assert.equal(wb.ozel.kendim.izin.il,border);
 assert(!wb.ozel.arz.some(x=>x.id===pending.id));
 assert(wb.ozel.mektup.some(x=>/seferine izin verdi/i.test(x.m)),'B receives real A approval');
 // Forged synthetic key and no auth rejected; no actual foreign account is accessed.
 await req('/api/v2/dunya?s=s1',{acc:{id:a.id,anahtar:'0'.repeat(32)},code:401});
 await req('/api/v2/emir',{body:{s:'s1',e:{tur:'ata',kim:target.id,gorev:'kaptan'}},code:401});
 assert.equal((await B.world('s2')).ozel.benim,null,'Independent world, no fixture progress leakage');
 const serialized=JSON.stringify([wa,wb]);
 assert(!serialized.includes(a.anahtar)&&!serialized.includes(b.anahtar),'Auth secret must never be exposed');
 // Restart actual workerd with the same isolated files to prove committed authoritative state.
 await mf.dispose();mf=null;
 const db=await open();
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM oyuncular').first()).n,2);
 [wa,wb]=await Promise.all([A.world(),B.world()]);
 assert.equal(wa.ozel.benim,ruler.id);assert.equal(wb.ozel.benim,target.id);
 assert.equal(wb.ozel.kendim.gorev,job);assert.equal(wb.ozel.kendim.izin.il,border);
 console.log('PASS: generated actual Worker HTTP + D1 + DO; two separate account identities, concurrent reads, mutual state visibility, A→B appointment, private mail, B→A pending request, nonowner denial, A decision, B visible persisted approval, invalid token/anonymous rejection, separate world, restart persistence.');
 console.log('SCOPE: localhost workerd fixture only; real humans, Google sign-in, live WAN production Worker, synchronous PvP and real-device network NOT TESTED.');
}finally{if(mf)await mf.dispose();await rm(dir,{recursive:true,force:true});}
