import assert from 'node:assert/strict';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {readFile} from 'node:fs/promises';
const ADMIN="synthetic-only-review-token-0123456789";
const mf=new Miniflare(convertV4MiniflareOptions({workers:[{name:'woe-local',modules:[{type:'ESModule',path:'worker.js',contents:await readFile(new URL('../sunucu/worker.js',import.meta.url),'utf8')},{type:'ESModule',path:'eski.js',contents:await readFile(new URL('../sunucu/eski.js',import.meta.url),'utf8')}],compatibilityDate:'2024-11-01',bindings:{MODERATION_TOKEN:ADMIN},d1Databases:{DB:'00000000-0000-4000-8000-000000000003'},durableObjects:{DUNYA:{className:'Dunya',useSQLite:true}}}],d1Persist:false,durableObjectsPersist:false,host:'127.0.0.1',port:0}));
const db=await mf.getD1Database('DB');
const schema=(await readFile(new URL('../sunucu/sema.sql',import.meta.url),'utf8')).split('\n').filter(s=>!s.startsWith('--')).join('\n');
for(const q of schema.split(';').map(s=>s.trim()).filter(Boolean))await db.prepare(q).run();
const base='http://test.invalid';
const req=async(path,{account,body,status=200,admin}={})=>{
 const heads={'Content-Type':'application/json'};if(account)heads['X-Oyuncu']=account.id+':'+account.anahtar;if(admin)heads.Authorization='Bearer '+admin;
 const r=await mf.dispatchFetch(base+path,{headers:heads,method:body===undefined?'GET':'POST',body:body===undefined?undefined:JSON.stringify(body)});const payload=await r.text();assert.equal(r.status,status,path+' status mismatch');return r.headers.get('Content-Type')?.includes('json')?JSON.parse(payload):payload;
};
const mod=(path,body,status=200)=>req('/api/v2/moderasyon/'+path,{body,status,admin:ADMIN});
try{
 const a=await req('/api/v2/kayit',{body:{ad:'Ortak Ad'}}), b=await req('/api/v2/kayit',{body:{ad:'Ortak Ad'}}), c=await req('/api/v2/kayit',{body:{ad:'Üçüncü'}});assert(a.id!==b.id);
 const w=await req('/api/v2/dunya?s=s1',{account:a});await req('/api/v2/dunya?s=s2',{account:a});await req('/api/v2/dunya?s=s1',{account:b});
 // Actual D1 legacy fixture, never production: duplicate nickname and exact owner tags.
 const legacy={karakterler:{a:{ad:'Eski A',oyuncu:{id:a.id,ad:'Ortak Ad'}},b:{ad:'Eski B',oyuncu:{id:b.id,ad:'Ortak Ad'},ugcOwner:b.id},owned:{ad:'A özel adı',ugcOwner:a.id}},devletler:{b:{ad:'B devleti',ugcOwner:b.id}},mektup:{[a.id]:[{m:'A kendi mektubu'}],[b.id]:[{m:'Ortak Ad B oyuncusunun mektubu'}]},vaka:[{m:'Ortak Ad B oyuncusunun eski olayı'},{m:'A özel adı doğrulanmış geçmiş',ugcOwner:a.id},{m:'Ortak Ad, A hesabının doğrulanmış eski olayı'}]};
 await db.prepare("INSERT INTO dunyalar VALUES (?,?,1)").bind('synthetic-legacy',JSON.stringify(legacy)).run();
 for(const x of [a,b,c]){await db.prepare("INSERT INTO zaferler VALUES (?,?,?,?,?)").bind(x.id,x.ad,1,1,Date.now()).run();await db.prepare("UPDATE oyuncular SET guc=1 WHERE id=?").bind(x.id).run();}
 assert((await req('/moderasyon')).includes('type="password"'));await req('/api/v2/moderasyon/bekleyen',{status:403});await req('/api/v2/moderasyon/bekleyen',{admin:'wrong',status:403});await req('/api/v2/moderasyon/bekleyen',{account:a,status:403});
 await req('/api/v2/guvenlik',{account:b,body:{hedef:c.id,islem:'bildir',neden:'uygunsuz-ad'}});
 let r=await mod('bildirim',{hedef:c.id,islem:'bak'});
 await mod('bildirim',{hedef:c.id,islem:'yasakla',onay:true,ozet:'0'.repeat(64)},409);
 await mod('bildirim',{hedef:c.id,islem:'yasakla',onay:true,ozet:r.ozet});
 assert(!(await req('/api/v2/siralama')).liste.some(x=>x.id===c.id));
 assert(!(await req('/api/v2/siralama',{account:b})).liste.some(x=>x.id===c.id));assert(!(await req('/api/siralama')).liste.some(x=>x.ad===c.ad));await req('/api/skor',{account:c,body:{guc:1},status:401});
 await req('/api/v2/dunya?s=s1',{account:c,status:401});
 // Report and resolve exactly one synthetic game-content pointer; no unrelated entity changed.
 const ids=Object.keys(w.dunya.karakterler);assert(ids.length>1);
 const target='s1.k.'+ids[0], other=ids[1], originalOther=w.dunya.karakterler[other].ad;
 await req('/api/v2/guvenlik',{account:b,body:{hedef:target,islem:'bildir',neden:'uygunsuz-ad'}});
 r=await mod('bildirim',{hedef:target,islem:'bak'});
 const next=await mod('bildirim',{hedef:target,islem:'kaldir',onay:true,ozet:r.ozet});assert(next.ok);
 const after=await req('/api/v2/dunya?s=s1',{account:b});assert.equal(after.dunya.karakterler[ids[0]].ad,'Anonim karakter');assert.equal(after.dunya.karakterler[other].ad,originalOther);
 // Exact unrelated block, no account takeover.
 await req('/api/v2/guvenlik',{account:b,body:{hedef:a.id,islem:'engelle'}});
 assert((await req('/api/v2/engeller',{account:b})).liste.includes(a.id));
 await req('/api/v2/hesapsil',{account:{id:a.id,anahtar:'0'.repeat(32)},body:{},status:401});
 await req('/api/v2/hesapsil',{account:a,body:{},status:409});
 assert(!(await req('/api/v2/siralama')).liste.some(x=>x.id===a.id));
 assert((await req('/api/v2/siralama')).liste.some(x=>x.id===b.id));
 await req('/api/v2/dunya?s=s1',{account:a,status:401});
 let current=JSON.parse((await db.prepare("SELECT veri FROM dunyalar WHERE sunucu=?").bind('synthetic-legacy').first()).veri);
 assert.equal(current.mektup[b.id][0].m,legacy.mektup[b.id][0].m);assert.equal(current.vaka[0].m,legacy.vaka[0].m);assert.equal(current.karakterler.a.oyuncu.id,a.id);
 let queue=await mod('bekleyen');assert(queue.inceleme.length>=3);
 await mod('tamamla',{oyuncu:a.id,onay:true},409);
 for(const hold of queue.inceleme){
  const d=await mod('inceleme',{...hold,islem:'bak'});
  assert(d.ok);
  // A held historical character is verified non-custom in this synthetic case.
  // Other B text is explicitly unrelated; preserve rather than erase.
  await mod('inceleme',{...hold,islem:'koru',onay:false},400);
  const action=d.metin==='Ortak Ad, A hesabının doğrulanmış eski olayı'?'anonim':'koru';assert((await mod('inceleme',{...hold,islem:action,onay:true})).ok);
 }
 assert((await mod('tamamla',{oyuncu:a.id,onay:true})).ok);
 await req('/api/v2/hesapsil',{account:a,body:{},status:401});
 assert(!(await req('/api/v2/engeller',{account:b})).liste.includes(a.id));
 current=JSON.parse((await db.prepare("SELECT veri FROM dunyalar WHERE sunucu=?").bind('synthetic-legacy').first()).veri);
 assert.equal(current.karakterler.a.oyuncu,null);assert.equal(current.karakterler.a.ad,legacy.karakterler.a.ad);
 assert.equal(current.karakterler.owned.ad,'Anonim karakter');assert.deepEqual(current.karakterler.b,legacy.karakterler.b);assert.deepEqual(current.devletler.b,legacy.devletler.b);
 assert(!current.mektup[a.id]);assert.equal(current.mektup[b.id][0].m,legacy.mektup[b.id][0].m);assert.equal(current.vaka[0].m,legacy.vaka[0].m);assert.equal(current.vaka[1].m,'Oyuncuya ait geçmiş olay anonimleştirildi.');assert.equal(current.vaka[2].m,'İncelenen geçmiş kayıt anonimleştirildi.');
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM oyuncular').first()).n,2);
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM silme_inceleme').first()).n,0);
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM siliniyor').first()).n,0);
 await req('/api/v2/dunya?s=s1',{account:b});
 console.log('PASS real Worker D1+DO: duplicate nickname preserved, ambiguity hold, owner token rejection, exact-pointer moderation, unauthorized deletion rejected, anonymous ranking filtered, explicit preserve decisions, deletion finalized and only exact associated data removed');
}finally{await mf.dispose()}
