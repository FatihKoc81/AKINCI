// Deterministic client-side regression only; no real network, credentials or data writes.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../www/js/saltanat.js',import.meta.url),'utf8');
await run(source,assert);
console.log('PASS: exact client stale-response/read-write/world-navigation guards; two independent mock clients; pending auth single-flight; no live WAN, Android, or production server tested.');
async function run(source,assert){
  const part=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
  const gate=part('function senkKur(){','const senk = senkKur();');
  const world=part('async function dunyaAl(','/* çevrim içi dünyanın son hâli');
  const make=(label)=>{
    let calls=[],saved=[];
    const P={oyuncu:{id:label},bekleyenSavas:null};
    const Net={hesap:async()=>P.oyuncu,istek:(path)=>new Promise((resolve,reject)=>calls.push({path,resolve,reject}))};
    const factory=new Function('P','Net','saved',gate+'\n'+world+'\nconst Cev={}; const M={}; function cevAl(s,r){saved.push([s,r.dunya]);return r.dunya;} return {g:senkKur(),dunyaAl};');
    return Object.assign(factory(P,Net,saved),{calls,saved});
  };
  const A=make('fixture-A'), B=make('fixture-B');
  async function start(C,scope,sid){let tok=C.g.oku(scope),current=scope;const read=C.dunyaAl('cevrim',sid,()=>C.g.gecerli(tok,current),true);await Promise.resolve();await Promise.resolve();assert(C.calls.length);return{read,change:next=>current=next};}
  const aScope={},bScope={},next={};
  // A delayed read begins, then the same client submits an order. B remains independent.
  const a1=await start(A,aScope,'s1'),b1=await start(B,bScope,'s1');
  const done=A.g.yazBasla();A.calls.shift().resolve({dunya:{rev:1}});assert.equal(await a1.read,null);assert.deepEqual(A.saved,[]);
  B.calls.shift().resolve({dunya:{rev:2}});assert.deepEqual(await b1.read,{rev:2});assert.deepEqual(B.saved,[['s1',{rev:2}]]);
  done();done();assert(!A.g.yaziliyor());
  const a2=await start(A,aScope,'s1'); A.calls.shift().resolve({dunya:{rev:3}});assert.deepEqual(await a2.read,{rev:3});
  const a3=await start(A,aScope,'s1');A.g.gezin();a3.change(next);A.calls.shift().resolve({dunya:{rev:0}});assert.equal(await a3.read,null);assert.deepEqual(A.saved,[['s1',{rev:3}]]);
  const a4=await start(A,next,'s2');A.calls.shift().resolve({dunya:{rev:4}});assert.deepEqual(await a4.read,{rev:4});assert.deepEqual(A.saved,[['s1',{rev:3}],['s2',{rev:4}]]);
  // A read captured during an order also remains stale after order finishes.
  const writing=A.g.yazBasla(),t=A.g.oku(next);assert(!A.g.gecerli(t,next));writing();assert(!A.g.gecerli(t,next));
  // Actual Net.hesap implementation under disconnected, synthetic transport.
  const netCode=part('const Net = (function(){','// Tek kişilik dünya:');
  const profile={onlineTerms:true,ad:'Fixture',oyuncu:null};let registrations=0,writes=0;
  let resolveFetch; const mockFetch=async()=>{registrations++;return await new Promise(r=>resolveFetch=r);};
  const fake=new Function('P','fetch','kaydet','SUNUCU_URL','YEDEK_URL','localStorage','navigator','AbortController','setTimeout','clearTimeout',netCode+'\nreturn Net;')(profile,mockFetch,()=>writes++,'https://synthetic.invalid','',{}, {onLine:true},AbortController,setTimeout,clearTimeout);
  const p1=fake.hesap(),p2=fake.hesap();assert.equal(registrations,1);
  resolveFetch({ok:true,status:200,text:async()=>JSON.stringify({id:'fixture-account',anahtar:'synthetic-key'})});
  await Promise.all([p1,p2]);assert.equal(writes,1);assert.equal(profile.oyuncu.id,'fixture-account');assert.equal(registrations,1);
  // Source-level integration invariants complement the behavioral fixture.
  assert(source.includes('if(!izin())return null; if (r.ayni'));
  assert(source.includes('hedef.agOkuyor||senk.yaziliyor()'));
  assert(source.includes('durumMu(hedef,mod,sid)&&gorunur()&&senk.gecerli(token,hedef)'));
  assert(source.includes('data-a="dunyaYenile"'));
  assert(source.includes('hedef.mod==="cevrim"?45000:60000'));
}
