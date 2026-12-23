/* World of Empires — savaş motoru. Ekrandan bağımsız ve belirlenimcidir: aynı tohum ve aynı hamleler her cihazda aynı sonucu verir.
   Telefonda savaşı bu yürütür; çevrim içi sunucu da bitince hamleleri yeniden oynatıp sonucu kendisi bulur. */
"use strict";
// Birlik kartları
const BIRLIK = {
  solak:   {ad:"Solak Mızrakçı", resim:"u_solak",   n:"s", cls:"inf", enerji:2, can:150, hasar:12, menzil:20,  hiz:19, bekle:1.0, karsi:{cav:2.4}, r:9,  yetenek:"Süvariye karşı mızrak duvarı (×2,4)."},
  yeniceri:{ad:"Yeniçeri",       resim:"u_yeniceri",n:"e", cls:"inf", enerji:3, can:200, hasar:17, menzil:20,  hiz:20, bekle:0.95,karsi:{cav:1.5,inf:1.2}, r:10, yetenek:"Kapıkulu askeri. Dayanıklı ve güçlü."},
  akinci:  {ad:"Akıncı Okçu",    resim:"u_akinci",  n:"s", cls:"rng", enerji:3, can:85,  hasar:13, menzil:118, hiz:34, bekle:1.15,karsi:{inf:1.8}, r:9,  okcu:1, yetenek:"Atlı okçu. Piyadeye ölümcül (×1,8)."},
  deli:    {ad:"Deli Süvari",    resim:"u_deli",    n:"d", cls:"cav", enerji:4, can:215, hasar:25, menzil:22,  hiz:52, bekle:1.0, karsi:{rng:2.3}, r:11, yetenek:"Kanatlı deliler. Okçuları dağıtır (×2,3)."},
  top:     {ad:"Şahi Topu",      resim:"u_top",     n:"d", cls:"sie", enerji:5, can:210, hasar:44, menzil:150, hiz:12, bekle:2.7, karsi:{inf:1.3,kale:2.2}, r:12, okcu:1, gulle:1, alan:16, yetenek:"Kale yıkar (×2,2). Gülle çevresine de vurur."},
  boru:    {ad:"Börü Akıncıları",resim:"u_boru",    n:"f", cls:"eli", enerji:6, can:330, hasar:31, menzil:22,  hiz:46, bekle:0.85,karsi:{}, r:12, yetenek:"Gök Börü'nün çocukları. Hızlı ve yıkıcı."}
};
// Güç kartları
const GUC = {
  sancak: {ad:"Sancak Emri",       resim:"g_sancak", n:"s", enerji:2, bekle:18, yetenek:"Otağ canını %10 onarır, birliklere kalkan verir."},
  mehter: {ad:"Mehter Hücumu",     resim:"g_mehter", n:"e", enerji:3, bekle:20, yetenek:"8 sn boyunca tüm birlikler +%40 saldırı ve hız."},
  ok:     {ad:"Ok Yağmuru",        resim:"g_ok",     n:"e", enerji:3, bekle:14, yetenek:"Seçili yoldaki düşmanlara ok yağdırır."},
  buyruk: {ad:"Hükümdar Buyruğu",  resim:"g_buyruk", n:"f", enerji:5, bekle:28, yetenek:"En güçlü 5 düşmana yıldırım iner, düşman kalesi sarsılır."}
};
// Kahramanlar (komutan kartları)
const KAHRAMAN = {
  osman:   {ad:"Osman Gazi",            resim:"p_osman",    sinif:"h", n:"e", yetenek:"Kuruluş Ruhu: otağ canı +%20.",              b:{otag:.2}},
  orhan:   {ad:"Orhan Gazi",            resim:"p_orhan",    sinif:"h", n:"e", yetenek:"Teşkilatçı: enerji dolumu +%12.",            b:{enerji:.12}},
  murad:   {ad:"Murad Hüdavendigâr",    resim:"p_murad",    sinif:"h", n:"d", yetenek:"Kosova: piyade canı +%25.",                  b:{infCan:.25}},
  yildirim:{ad:"Yıldırım Bayezid",      resim:"p_yildirim", sinif:"h", n:"d", yetenek:"Yıldırım: tüm birlikler +%18 hız.",          b:{hiz:.18}},
  fatih:   {ad:"Fatih Sultan Mehmed",   resim:"p_fatih",    sinif:"h", n:"f", yetenek:"Fetih: Şahi Topu 1 enerji ucuz, top hasarı +%30.", b:{top:1}},
  yavuz:   {ad:"Yavuz Sultan Selim",    resim:"p_yavuz",    sinif:"h", n:"f", yetenek:"Kılıç: tüm birliklerin saldırısı +%18.",     b:{hasar:.18}},
  kanuni:  {ad:"Kanuni Sultan Süleyman",resim:"p_kanuni",   sinif:"h", n:"f", yetenek:"Kanun: savaşa +3 enerjiyle başla, en çok +1.", b:{basEnerji:3,maxEnerji:1}},
  barbaros:{ad:"Barbaros Hayreddin",    resim:"p_barbaros", sinif:"k", n:"f", yetenek:"Deniz Kurdu: okçu ve top hasarı +%25.",      b:{okcu:.25}},
  oruc:    {ad:"Oruç Reis",             resim:"p_oruc",     sinif:"k", n:"d", yetenek:"Akdeniz Aslanı: süvari canı +%25.",          b:{cavCan:.25}},
  malkoc:  {ad:"Malkoçoğlu Bali Bey",   resim:"p_malkoc",   sinif:"k", n:"e", yetenek:"Akıncı Beyi: Akıncı ve Deli 1 enerji ucuz.",  b:{akinci:1}},
  mihal:   {ad:"Köse Mihal",            resim:"p_mihal",    sinif:"k", n:"s", yetenek:"Gazi: düşman kulesi %35 zayıf.",            b:{kule:.35}},
  mustafa: {ad:"Şehzade Mustafa",       resim:"p_mustafa",  sinif:"k", n:"d", yetenek:"Halkın Sevgilisi: zafer ödülü +%25, Deli +%20 hasar.", b:{odul:.25,deli:.2}},
  kemal:   {ad:"Kemal Reis",            resim:"p_kemal",    sinif:"k", n:"e", yetenek:"Kadırga: okçu menzili +20.",                b:{menzil:20}},
  edebali: {ad:"Şeyh Edebali",          resim:"p_edebali",  sinif:"b", n:"d", yetenek:"Bilgelik: güç kartı bekleme süresi -%30.",    b:{gucBekle:.3}},
  halil:   {ad:"Çandarlı Halil Paşa",   resim:"p_halil",    sinif:"b", n:"e", yetenek:"Vezir: zafer altını +%30.",                 b:{odul:.3}},
  piri:    {ad:"Piri Reis",             resim:"p_piri",     sinif:"b", n:"d", yetenek:"Haritacı: kendi kulen +%40 hasar.",         b:{bizKule:.4}}
};
const Motor = (function(){
const YOLLAR=[.2,.5,.8], DW=360, UST=78, ALT=554, DH=600, ADIM=1/32, SURE=900;   // SURE: bundan uzun süren kuşatma kaldırılır (saniye)
const TUM=Object.keys(BIRLIK), KARSI={inf:"akinci",rng:"deli",cav:"solak",sie:"deli",eli:"solak"}, HOOK=()=>{};
const uz=(x,y)=>Math.sqrt(x*x+y*y);
function tohumla(s){ let a=s>>>0; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }

/* oyuncunun savaşa getirdiği: deste, kart kademeleri, başkent yapıları. Sınır dışı değer kabul edilmez. */
const tam=(n,en)=>{ n=Math.floor(+n); return n>=1 ? Math.min(en,n) : 1; };
function ordu(p){ p=p||{}; const d=p.deste||{}, k=p.kartlar||{}, b=p.bina||{}, var_=(l,T,n,y)=>{ const r=(Array.isArray(l)?l:[]).filter(x=>Object.prototype.hasOwnProperty.call(T,x)).slice(0,n); return r.length?r:y; };
  const o={deste:{birlik:var_(d.birlik,BIRLIK,4,["solak","yeniceri","akinci","deli"]), guc:var_(d.guc,GUC,2,["sancak","ok"]), kahraman:var_([d.kahraman],KAHRAMAN,1,["osman"])[0]}, kartlar:{}, bina:{}};
  for(const x of [...o.deste.birlik,...o.deste.guc,o.deste.kahraman]) o.kartlar[x]={sv:tam((k[x]||{}).sv,10)};
  for(const x of ["kisla","saray","atolye","karargah","hazine","akademi"]) o.bina[x]=tam(b[x],10); return o; }
function carpan(o){ const b=o.bina, hb=KAHRAMAN[o.deste.kahraman].b, hs=(o.kartlar[o.deste.kahraman]||{sv:1}).sv;
  return {can:1+(b.kisla-1)*.04, hasar:1+(b.atolye-1)*.04, otag:1+(b.karargah-1)*.06 + (hb.otag||0) + (hs-1)*.03,
    maxEnerji:10 + Math.floor(b.saray/3) + (hb.maxEnerji||0), basEnerji:4 + (hb.basEnerji||0), enerjiHiz:1 + (hb.enerji||0),
    altin:1+(b.hazine-1)*.08 + (hb.odul||0), gelistirIndirim:1-(b.akademi-1)*.05, h:hb}; }
const vakit=c=>c.vakit==="gece"&&!c.deniz?"gece":c.vakit==="yagmur"&&!c.arazi?"yagmur":"";

function ozellik(G,tur){
  const b=BIRLIK[tur], c=G.car, h=c.h, sv=(G.ord.kartlar[tur]||{sv:1}).sv, svc=1+(sv-1)*.08;
  let can=b.can*c.can*svc, hasar=b.hasar*c.hasar*svc, menzil=b.menzil, hiz=b.hiz*(1+(h.hiz||0)), enerji=b.enerji;
  if(b.cls==="inf") can*=1+(h.infCan||0); if(b.cls==="cav"||b.cls==="eli") can*=1+(h.cavCan||0);
  hasar*=1+(h.hasar||0); if(b.okcu) {hasar*=1+(h.okcu||0); menzil+=(h.menzil||0);}
  if(tur==="top"&&h.top){enerji-=h.top;hasar*=1.3;} if((tur==="akinci"||tur==="deli")&&h.akinci) enerji-=h.akinci; if(tur==="deli"&&h.deli) hasar*=1+h.deli;
  return {can,hasar,menzil,hiz,enerji:Math.max(1,enerji)};
}
const rnd=(G,a,b)=>a+G.r()*(b-a);
/* c: {can,guc,kale,deniz,arazi,vakit,bizCanCarpan}; k: görsel ve ses olayları için geri çağrı */
function kur(c,ord,tohum,k){
  const car=carpan(ord);
  const G={c,car,ord,tohum:tohum>>>0,r:tohumla(tohum),k:k||HOOK,n:0,t:0,birim:[],ok:[],zaman:[],log:[],enerji:car.basEnerji,maxE:car.maxEnerji,dEnerji:3,yol:1,bitti:false,zafer:false,
    pMax:1100*car.otag*(c.bizCanCarpan||1),dMax:c.can,pKule:0,dKule:0,dSonra:3,dalgaT:Math.max(30,55-c.guc*8),mehterT:0,kalkanT:0,sarsinti:0,flas:0,ustY:UST,altY:ALT,olu:0,kayip:0,bekle:{}};
  G.pCan=G.pMax; G.dCan=G.dMax;
  for(let y=0;y<3;y++){ const u=birimYap(G,ord.deste.birlik[y%ord.deste.birlik.length],1,y); u.y-=30; const e=birimYap(G,y===1?"yeniceri":"solak",-1,y); e.y+=30; }
  return G;
}
function birimYap(G,tur,taraf,yol){
  const b=BIRLIK[tur], biz=taraf===1, v=vakit(G.c);
  const oz=biz?ozellik(G,tur):{can:b.can*(.7+G.c.guc*.17),hasar:b.hasar*(.75+G.c.guc*.12),menzil:b.menzil,hiz:b.hiz,enerji:b.enerji};
  // hava ve vakit iki tarafı da etkiler: yağmurda yay kirişi ıslanır, gece uzak görünmez
  if(b.okcu&&v==="yagmur") oz.hasar*=.85; if(b.okcu&&v==="gece") oz.menzil*=.85;
  const u={tur,b,oz,taraf,yol,x:YOLLAR[yol]*DW+rnd(G,-11,11),y:biz?ALT-10:UST+12,can:oz.can,max:oz.can,bek:rnd(G,0,.3),dur:false,vurT:0,adim:0,olum:0};
  G.birim.push(u); return u;
}
/* oyuncu hamleleri: her biri o anki adım numarasıyla günlüğe yazılır */
function cikar(G,tur,yol){
  if(G.bitti||!G.ord.deste.birlik.includes(tur)||!(yol===0||yol===1||yol===2)) return "olmaz"; const oz=ozellik(G,tur);
  if(G.enerji<oz.enerji) return "enerji"; let n=0; for(const u of G.birim) if(u.taraf===1&&!u.olum) n++; if(n>=34) return "dolu";
  G.enerji-=oz.enerji; birimYap(G,tur,1,yol); G.log.push([G.n,tur,yol]); return "";
}
function guc(G,k,yol){
  if(G.bitti||!G.ord.deste.guc.includes(k)||!(yol===0||yol===1||yol===2)) return "olmaz"; const g=GUC[k], sv=(G.ord.kartlar[k]||{sv:1}).sv, svc=1+(sv-1)*.1;
  if(G.bekle[k]>0) return "bekle"; if(G.enerji<g.enerji) return "enerji";
  G.enerji-=g.enerji; G.bekle[k]=g.bekle*(1-(G.car.h.gucBekle||0)); G.log.push([G.n,k,yol]);
  if(k==="ok") G.zaman.push({t:.45,yol,h:70*svc*G.car.hasar});
  else if(k==="mehter") G.mehterT=8;
  else if(k==="sancak"){ G.pCan=Math.min(G.pMax,G.pCan+G.pMax*.1*svc); G.kalkanT=6; }
  else if(k==="buyruk"){ const hed=G.birim.filter(u=>!u.olum&&u.taraf===-1).sort((a,b)=>b.can-a.can).slice(0,5); G.flas=.35; G.sarsinti=.4; G.k("buyruk",hed); hed.forEach(u=>hasarVer(G,170*svc*G.car.hasar,u,1)); usHasar(G,60*svc,-1); }
  return "";
}
function hasarVer(G,h,hed,kay){
  if(hed.olum) return; if(hed.taraf===1&&G.kalkanT>0) h*=.6;
  hed.can-=h; hed.vurT=.12; G.k("hasar",hed,h,kay);
  if(hed.can<=0){ hed.olum=.6; G.k("olum",hed); if(hed.taraf===-1){ G.enerji=Math.min(G.maxE,G.enerji+.35); G.olu++; } else { G.kayip++; G.dEnerji+=.3; } }
}
function usHasar(G,h,taraf){ if(taraf===-1) G.dCan-=h; else G.pCan-=h*(G.kalkanT>0?.6:1); G.sarsinti=Math.max(G.sarsinti,.12); }
const bonus=(G,u)=>u.taraf===1&&G.mehterT>0?1.4:1;
function yakin(G,taraf,y,m){ let en=null,b=1e9; for(const u of G.birim){ if(u.olum||u.taraf!==taraf) continue; const d=Math.abs(u.y-y); if(d<m&&d<b){b=d;en=u;} } return en; }

function adim(G){
  if(G.bitti) return; const dt=ADIM, c=G.c; G.n++; G.t=G.n*ADIM;
  G.enerji=Math.min(G.maxE,G.enerji+dt/2.4*G.car.enerjiHiz);
  G.dEnerji=Math.min(12,G.dEnerji+dt/2.4*(.55+c.guc*.3));
  for(const k in G.bekle) G.bekle[k]=Math.max(0,G.bekle[k]-dt);
  if(G.mehterT>0) G.mehterT-=dt; if(G.kalkanT>0) G.kalkanT-=dt;
  for(let i=G.zaman.length-1;i>=0;i--){ const z=G.zaman[i]; z.t-=dt; if(z.t<=0){ G.zaman.splice(i,1); for(const u of G.birim) if(!u.olum&&u.taraf===-1&&u.yol===z.yol) hasarVer(G,z.h,u,1); } }
  G.dSonra-=dt; if(G.dSonra<=0){ yz(G); G.dSonra=rnd(G,1.2,2.4)/Math.sqrt(c.guc); }
  G.dalgaT-=dt; if(G.dalgaT<=0){ G.dalgaT=Math.max(28,55-c.guc*8); const n=1+Math.min(4,Math.floor(c.guc)); G.k("dalga");
    const havuz=c.guc>1.5?TUM.filter(x=>x!=="boru"):["solak","yeniceri","akinci","deli"];
    for(let i=0;i<n;i++) birimYap(G,havuz[G.r()*havuz.length|0],-1,G.r()*3|0); }
  const canli=G.birim.filter(u=>!u.olum);
  for(const u of G.birim){
    if(u.olum){u.olum-=dt;continue;} if(u.vurT>0)u.vurT-=dt; u.bek-=dt;
    const ileri=-u.taraf; let hed=null,hm=1e9;
    for(const e of canli){ if(e.taraf===u.taraf||e.yol!==u.yol||e.olum) continue; const d=(e.y-u.y)*ileri; if(d<-12) continue; const dd=d-e.b.r; if(dd<=u.oz.menzil&&dd<hm){hm=dd;hed=e;} }
    const usY=u.taraf===1?UST+24:ALT-24, usD=(usY-u.y)*ileri, usM=usD<=u.oz.menzil;
    let dur=false;
    if(hed||usM){ dur=true;
      if(u.bek<=0){ u.bek=u.b.bekle*rnd(G,.9,1.1); const m=bonus(G,u);
        if(hed){ const h=u.oz.hasar*m*(u.b.karsi[hed.b.cls]||1)*rnd(G,.9,1.1);
          if(u.b.okcu){ G.ok.push({x:u.x,y:u.y,hx:hed,h,taraf:u.taraf,t:0,gulle:u.b.gulle,alan:u.b.alan,yol:u.yol}); G.k("ates",u); }
          else { hasarVer(G,h,hed,u.taraf); G.k("vurus",u,hed); }
        } else { const h=u.oz.hasar*m*.8*(u.b.karsi.kale||1)*(c.kale&&u.taraf===1&&!u.b.karsi.kale?.75:1);
          if(u.b.okcu){ G.ok.push({x:u.x,y:u.y,usx:u.x,usy:usY,h,taraf:u.taraf,t:0,gulle:u.b.gulle}); G.k("ates",u); } else { usHasar(G,h,-u.taraf); G.k("vurus",u,null); } }
      }
    } else {
      for(const f of canli){ if(f===u||f.taraf!==u.taraf||f.yol!==u.yol||!f.dur) continue; const d=(f.y-u.y)*ileri; if(d>0&&d<u.b.r+f.b.r-3&&Math.abs(f.x-u.x)<16){dur=true;break;} }
      if(!dur){ const hz=u.oz.hiz*bonus(G,u); u.y+=ileri*hz*dt; u.adim+=dt*hz*.35; }
    }
    u.dur=dur;
  }
  G.birim=G.birim.filter(u=>!(u.olum&&u.olum<=0));
  G.pKule-=dt; G.dKule-=dt;
  if(G.pKule<=0){ const e=yakin(G,-1,ALT,140); if(e){ G.pKule=1.1; G.ok.push({x:DW/2+rnd(G,-60,60),y:ALT-12,hx:e,h:10*G.car.hasar*(1+(G.car.h.bizKule||0)),taraf:1,t:0,kule:1}); } }
  if(G.dKule<=0){ const e=yakin(G,1,UST,140); if(e){ G.dKule=1.2; G.ok.push({x:DW/2+rnd(G,-60,60),y:UST+12,hx:e,h:(6+c.guc*4)*(1-(G.car.h.kule||0)),taraf:-1,t:0,kule:1}); } }
  for(const o of G.ok){ o.t+=dt;
    const tx=o.hx?o.hx.x:o.usx, ty=o.hx?o.hx.y:o.usy, dx=tx-o.x, dy=ty-o.y, d=uz(dx,dy)||1, v=(o.gulle?220:300)*dt; o.dx=dx; o.dy=dy;
    if(d<=v||(o.hx&&o.hx.olum)){ o.bit=true;
      if(o.gulle){ G.k("gulle",tx,ty);
        if(o.hx&&!o.hx.olum) hasarVer(G,o.h,o.hx,o.taraf); else if(!o.hx) usHasar(G,o.h,-o.taraf);
        if(o.alan) for(const e of G.birim) if(!e.olum&&e.taraf!==o.taraf&&e!==o.hx&&uz(e.x-tx,e.y-ty)<o.alan) hasarVer(G,o.h*.5,e,o.taraf); }
      else if(o.hx&&!o.hx.olum) hasarVer(G,o.h,o.hx,o.taraf); else if(!o.hx) usHasar(G,o.h,-o.taraf); }
    else { o.x+=dx/d*v; o.y+=dy/d*v; } if(o.t>3) o.bit=true; }
  G.ok=G.ok.filter(o=>!o.bit);
  if(G.sarsinti>0)G.sarsinti-=dt; if(G.flas>0)G.flas-=dt;
  if(G.dCan<=0){ G.dCan=0; G.bitti=true; G.zafer=true; } else if(G.pCan<=0||G.t>=SURE){ if(G.pCan<0) G.pCan=0; G.bitti=true; G.zafer=false; }
}
function yz(G){
  const c=G.c, havuz=c.guc>1.25?["solak","yeniceri","akinci","deli","top"]:["solak","yeniceri","akinci","deli"]; if(c.guc>1.9) havuz.push("boru");
  const gc=[0,0,0], sinif=[{},{},{}];
  for(const u of G.birim){ if(u.olum||u.taraf!==1) continue; const yak=1+Math.max(0,ALT-u.y)/DH; gc[u.yol]+=u.b.enerji*yak; sinif[u.yol][u.b.cls]=(sinif[u.yol][u.b.cls]||0)+u.b.enerji; }
  const top=gc[0]+gc[1]+gc[2]; const yol=top>0&&G.r()<.7?gc.indexOf(Math.max(gc[0],gc[1],gc[2])):G.r()*3|0;
  let tur=null; const en=Object.keys(sinif[yol]).sort((a,b)=>sinif[yol][b]-sinif[yol][a])[0];
  if(en&&G.r()<.45+c.guc*.12){ const k=KARSI[en]; if(havuz.includes(k)) tur=k; }
  if(!tur) tur=havuz[G.r()*havuz.length|0];
  if(G.dEnerji>=BIRLIK[tur].enerji){ G.dEnerji-=BIRLIK[tur].enerji; birimYap(G,tur,-1,yol); }
}
/* sunucu denetimi: hamle günlüğünü baştan oynatır. Geçersiz bir hamle varsa null döner. */
function oynat(c,ord,tohum,log){
  if(!Array.isArray(log)||log.length>3000) return null; const G=kur(c,ord,tohum); let i=0;
  while(!G.bitti){ while(i<log.length&&log[i][0]===G.n){ const [,k,y]=log[i++]; if((Object.prototype.hasOwnProperty.call(BIRLIK,k)?cikar(G,k,y):guc(G,k,y))!=="") return null; } if(i<log.length&&!(log[i][0]>G.n)) return null; adim(G); }
  return i===log.length ? {zafer:G.zafer, oran:Math.max(0,G.pCan/G.pMax), sure:G.t, olu:G.olu, kayip:G.kayip} : null;
}
return {ADIM, SURE, YOLLAR, UST, ALT, ordu, carpan, vakit, ozellik, kur, cikar, guc, adim, oynat};
})();
if (typeof globalThis !== "undefined") globalThis.Motor = Motor;
if (typeof module !== "undefined" && module.exports) module.exports = {Motor, BIRLIK, GUC, KAHRAMAN};
