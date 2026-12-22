// Ekran görüntüsü, hata ve denge testi: node test/ekran.js  (önce: npm install, python3 -m http.server 8080)
const { chromium } = require("playwright-core"), fs = require("fs");
const NE = (process.env.NE||"savas1,savas2,savas3,denge").split(",");
(async () => {
  fs.mkdirSync("ekran", {recursive:true}); const rapor = [], hata = [];
  const b = await chromium.launch({channel:"chrome", args:["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
  const ac = async (w, h, olcek=2) => { const c = await b.newContext({viewport:{width:w,height:h}, deviceScaleFactor:olcek, isMobile:true, hasTouch:true}); const p = await c.newPage(); p.setDefaultTimeout(60000);
    p.on("pageerror", e=>hata.push(e.message)); p.on("console", m=>{ if (["error","warning"].includes(m.type()) && !/ERR_|Failed to load|GPU stall|swiftshader|WebGL-0x/i.test(m.text())) hata.push(m.type()+": "+m.text().slice(0,900)); }); p.on("response", r=>{ if (r.status()===404 && !/favicon/.test(r.url())) hata.push("404 "+r.url()); });
    await p.goto("http://localhost:8080/www/"); return p; };
  const gir = async p => { await p.waitForSelector("#adGir"); await p.fill("#adGir","Deneme Bey"); await p.click("#adTamam"); await p.waitForTimeout(900); await p.evaluate(()=>UI.modalKapat()); };
  // WebGL tuvalini resme çevirip çek: yazılım çiziminde ekran görüntüsü takılmaz
  const cek = async (p,ad)=>{ await p.evaluate(async()=>{ const c=document.getElementById("cv3"); document.querySelectorAll(".testres").forEach(e=>e.remove()); if(!c||!c.clientWidth&&c.style.position!=="fixed") return; Sahne3D.yenile(); const i=new Image(); i.className="testres"; i.src=c.toDataURL("image/jpeg",.93); await i.decode(); i.style.cssText=c.style.cssText; c.parentNode.insertBefore(i,c); c.style.visibility="hidden"; }); await cek0(p,ad); await p.evaluate(()=>{ const c=document.getElementById("cv3"); if(c) c.style.visibility=""; document.querySelectorAll(".testres").forEach(e=>e.remove()); }); };
  const cek0 = (p,ad)=>p.screenshot({path:`ekran/${ad}.jpg`, type:"jpeg", quality:86, timeout:60000});
  const isler = {
    async savas(k){
      const p = await ac(360,800,2.5); const t0 = Date.now(); await gir(p); rapor.push({acilis_ms:Date.now()-t0, uc:await p.evaluate(()=>window.Sahne3D&&Sahne3D.bilgi())});
      await p.evaluate(()=>{ if (window.Sahne3D) { Sahne3D.sabit = true; Sahne3D.cizme = true; } window.requestAnimationFrame = () => 0; });
      // zamanı elle yürüt: yazılım çiziminde de aynı kare elde edilir
      const savas = async (ad, o, oran, kam, sure=7, tur) => { const s = await p.evaluate(({o,oran,kam,sure,tur})=>{ Savas.baslat({ad:"Deneme Seferi", dusman:"Bizans Surları", renk:"#7a3fa8", can:9000, guc:1.5, bizCanCarpan:9, bitti(){}, ...o}); const S=window.Sahne3D, d=tur||P.deste.birlik; let a=0; const g=Savas._g();
          const T0=performance.now(); let n=0; for (let t=0; t<sure; t+=.05) { a+=.05; if (a>.42 && t<sure-1) { a=0; g.enerji=g.maxE; Savas._yol(n%3); Savas._cikar(d[n%d.length]); n++; } if (t>sure-2.2 && g.dCan>g.dMax*oran) g.dCan=g.dMax*oran; Savas._guncelle(.05); if (S&&S.hazir) { const r=S._r||(S._r=1); S.ciz(g,.05); } }
          Savas._yol(1); if (S&&kam!==S.kamMod) S.kamera(); for (let i=0;i<40;i++) { Savas._guncelle(.03); if(S&&S.hazir) S.ciz(g,.05); } const T1=performance.now(); Savas._ciz();
          const k=[...document.querySelectorAll(".skart")].map(e=>e.getBoundingClientRect()); return {birim:g.birim.length, sigiyor:Math.max(...k.map(r=>r.bottom))<=innerHeight&&Math.max(...k.map(r=>r.right))<=innerWidth, bilgi:S&&S.bilgi(), js_ms:S&&+(S._cpu||0).toFixed(1), toplam_ms:Math.round(T1-T0)}; }, {o,oran,kam,sure,tur}); await cek(p,ad); rapor.push({ad,...s}); if(!s.sigiyor) hata.push(ad+": kart taşıyor"); };
      const hep=["solak","yeniceri","akinci","deli","top","boru"];
      if (k==="1") { await savas("10-kusatma",{kale:1},.97,0,6); await savas("11-kusatma-yikim",{kale:1},.22,0,8,hep); await savas("12-kusatma-yakin",{kale:1},.5,1,7,hep); }
      if (k==="2") { await savas("13-meydan",{renk:"#3a6fb0"},.6,0,7,hep); await savas("14-meydan-yakin",{renk:"#3a6fb0"},.7,1,7,["yeniceri","deli","akinci"]); }
      if (k==="3") { await savas("15-kar",{arazi:"kar",renk:"#5b8a2a"},.5,0,6); await savas("16-col",{kale:1,arazi:"col",renk:"#c0262d",bizTip:-1,bizRenk:"#2f4fb8",dusTip:1},.7,0,6); await savas("20-japon",{renk:"#c8952a",bizTip:2,bizRenk:"#2f5fa8",dusTip:3},.7,1,7,["yeniceri","solak","deli"]); await savas("21-aztek",{renk:"#c0262d",bizTip:4,bizRenk:"#1f8a7a",dusTip:-1},.7,1,7,["yeniceri","solak","boru","top"]); }
      if (k==="4") { await savas("17-deniz",{deniz:1,renk:"#2f6fae"},.95,0,6,hep); await savas("18-deniz-yakin",{deniz:1,renk:"#2f6fae"},.3,1,7,hep); await savas("19-denizden-karaya",{renk:"#7a3fa8"},.6,0,6,hep); }
    },
    async modeller(){ // birliklere yakından bakış
      const p = await ac(1100,620,1.6); await gir(p); await p.evaluate(async()=>{ window.requestAnimationFrame=()=>0; Sahne3D.sabit=true; }); 
      for (const [ad,tk] of [["osmanli",1],["avrupa",-1],["japon",2],["cin",3],["amerika",4],["hint",5],["afrika",6]]) for (const at of [0,1]) { await p.evaluate(([t,a])=>Sahne3D.vitrin(t,a), [tk,at]); await cek(p,ad+(at?"-atli":"-yaya")); }
      const t0 = Date.now(); const r = await p.evaluate(()=>{ const l=[]; let i=0; const K=["turk","arap","frank","afrika","cin","japon","nahua","mogol","hint","slav","ingiliz","kuzey"]; for (const kul of K) for (const o of [{huk:1,yas:48},{yas:31,asker:1},{kadin:1,yas:26,soylu:1},{yas:62},{yas:17}]) l.push(Sahne3D.portre({kul,h:(i++)*7919+13,renk:["#a5161d","#2f6fae","#5b8a2a","#7a3fa8","#c8952a"][i%5],...o})); return l; }); rapor.push({portre_ms:Math.round((Date.now()-t0)/r.length)});
      await p.evaluate(r=>{ document.body.innerHTML=`<div style="position:fixed;inset:0;z-index:999;background:#1a1210;display:grid;grid-template-columns:repeat(10,1fr);gap:4px;padding:4px;align-content:start">${r.map(u=>`<img src="${u}" style="width:100%">`).join("")}</div>`; }, r); await p.waitForTimeout(500); await p.screenshot({path:"ekran/yuzler.jpg",type:"jpeg",quality:92});
    },
    async cihan(){ // dünya haritası, devlet ve karakter seçimi, sunucuların ayrılığı
      const p = await ac(360,800,2.5); await gir(p); const bek = n=>p.waitForTimeout(n), yolla = (...a)=>p.evaluate(a=>UI.git(...a),a); const simdi = ()=>p.evaluate(()=>{ const h=Saltanat.harita; return h&&h.hazir.then(()=>h.simdi()); });
      await p.waitForSelector("#cKap canvas"); await bek(900); await simdi(); await cek0(p,"20-dunya");
      const tk = await p.evaluate(()=>{ const h=Saltanat.harita; h.ilGit("w_istanbul",.9,0); h.simdi(); const t0=performance.now(); h.boya(); const t1=performance.now(); for(let i=0;i<20;i++) h.simdi(); return {boya_ms:Math.round(t1-t0), kare_ms:+((performance.now()-t1)/20).toFixed(1)}; });
      await bek(300); await p.touchscreen.tap(180,400); await bek(700); const secilen = await p.evaluate(()=>Saltanat.durum.sec); await cek0(p,"21-devlet");
      await yolla("cihanKisi","osmanli"); await bek(300); await cek0(p,"22-karakterler"); await yolla("cihanKisi","mali"); await bek(300); await cek0(p,"22b-mali");
      await yolla("karakterYarat","japonya"); await bek(200); await p.fill("#kAd","Kenta"); await p.click('[data-a="kKok:alim"]'); await bek(200); const adKaldi = await p.inputValue("#kAd"); await cek0(p,"23-yarat");
      await p.click('[data-a="kariyerOnay"]'); await bek(600); await cek0(p,"24-yukselis"); await p.click('[data-a="sSekme:harita"]'); await bek(900); await simdi(); await cek0(p,"25-harita");
      const ozet = await p.evaluate(()=>{ const k=Saltanat.durum.d.karakterler[Saltanat.durum.d.benim]; return {ad:k.ad, devlet:k.devlet, siyaset:k.siyaset}; });
      // aynı kişi iki sunucuda; birinde Roma alınır
      const ayri = await p.evaluate(async()=>{ const r={}; for (const s of ["s5","s6"]) { await Saltanat.A.sunGir("yerel",s); const d=Yerel.yukle(s); r[s+"_fatih"]=Mantik.eylem(d,Yerel.oyuncu(),{tur:"sec",kim:"fatih"},Date.now()).ok; Yerel.sakla(s,d); }
        const a=Yerel.yukle("s5"); a.iller.w_roma.sahip="osmanli"; Yerel.sakla("s5",a); Yerel.bellek={}; r.s5_roma=Yerel.yukle("s5").iller.w_roma.sahip; r.s6_roma=Yerel.yukle("s6").iller.w_roma.sahip; await Saltanat.A.sunGir("yerel","s5"); return r; });
      await bek(500); await p.click('[data-a="sSekme:harita"]'); await bek(900); await simdi(); await cek0(p,"26-fatih-harita"); await yolla("saltanatAna"); await bek(400); await cek0(p,"27-sunucular");
      const kayit = await p.evaluate(()=>Object.keys(localStorage).map(k=>k+":"+Math.round(localStorage.getItem(k).length/1024)+"KB"));
      await p.evaluate(()=>UI.git("baskent")); await bek(400); await cek0(p,"28-baskent");
      // haritadan gerçek sefer: giysiler ve arazi doğru mu
      const sefer = await p.evaluate(async()=>{ window.requestAnimationFrame=()=>0; await Saltanat.A.sunGir("yerel","s5"); const d=Saltanat.durum.d,k=d.karakterler[d.benim]; const h=Mantik.seferHedefleri(Yerel.yukle("s5"),k); let son=null; const e=Savas.baslat; Savas.baslat=c=>{ son={ad:c.ad,dusman:c.dusman,bizTip:c.bizTip,dusTip:c.dusTip,arazi:c.arazi,deniz:!!c.deniz,kale:c.kale}; }; k.emir=8; Yerel.yukle("s5").karakterler.fatih.emir=8; await Saltanat.A.sefer("w_istanbul"); Savas.baslat=e; return {hedef:h.length,son}; });
      rapor.push({tk,secilen,adKaldi,ozet,ayri,kayit,sefer}); if (ayri.s5_roma===ayri.s6_roma||!ayri.s6_fatih) hata.push("sunucular ayrı değil"); if (!secilen) hata.push("haritaya dokunma çalışmadı"); if (adKaldi!=="Kenta") hata.push("ad kayboldu"); if (!sefer.son) hata.push("sefer açılmadı");
    },
    async arayuz(){ // bütün menü ekranları
      const p = await ac(360,800,2.5), bek = n=>p.waitForTimeout(n); await cek0(p,"30-yukleme"); await gir(p); await p.evaluate(()=>{ P.altin = 24500; P.elmas = 860; P.yildiz = [3,2,1]; for (const k of ["solak","top","deli"]) if (!P.kartlar[k]) P.kartlar[k] = {sv:3,kopya:9}; });
      for (const [n,...a] of [["31-baskent","baskent"],["32-kartlar","kartlar"],["33-kahraman","kahramanlar"],["34-pazar","pazar"],["35-gorevler","gorevler"],["36-etkinlik","etkinlik"],["37-siralama","siralama"],["38-ayarlar","ayarlar"],["39-sefer","sefer"],["40-sefer-detay","seferDetay",1],["41-deste","deste"]]) { await p.evaluate(a=>UI.git(...a),a); await bek(450); await cek0(p,n); const t = await p.evaluate(()=>[...document.querySelectorAll("#scr-ana button,#scr-ana .serit")].filter(e=>{ const r=e.getBoundingClientRect(); return r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest(".sekmeler,.dunyaKap"); }).map(e=>e.textContent.trim().slice(0,30))); if (t.length) hata.push(n+": taşan "+t.join(", ")); }
      await p.evaluate(()=>UI.git("kartlar")); await p.click('[data-a^="kartDetay:"]'); await bek(300); await cek0(p,"42-kart-detay"); await p.evaluate(()=>{ UI.modalKapat(); UI.git("baskent"); }); await p.click('[data-a^="bina:"]'); await bek(300); await cek0(p,"43-bina"); await p.evaluate(()=>UI.modalKapat());
      await p.evaluate(()=>Saltanat.A.sunGir("yerel","s1")); await bek(900); await p.evaluate(()=>Saltanat.A.kSec(Saltanat.durum.d.devletler.osmanli.hukumdar)); await bek(300); await cek0(p,"44-karakter"); await p.click("#kOnay"); await bek(700); for (const s of ["divan","hanedan","vaka"]) { await p.click(`[data-a="sSekme:${s}"]`); await bek(300); await cek0(p,"45-"+s); }
      const y = await p.evaluate(()=>[...document.fonts].filter(f=>f.status==="loaded").length); if (!y) hata.push("yazı tipi yüklenmedi"); rapor.push({yazi:y});
    },
    async denge(){ const q = await ac(360,800,1); await q.waitForSelector("#adGir"); rapor.push({denge:await q.evaluate(()=>{ window.setTimeout=()=>0; window.requestAnimationFrame=()=>0; if(window.Sahne3D){ Sahne3D.ciz=()=>{}; Sahne3D.olay=()=>{}; } const s={};
      for (const i of [0,2,5]) { const x=SEFER[i]; let z=0,t=0; const N=40; for (let n=0;n<N;n++) { Savas.baslat({ad:x.ad,dusman:x.dusman,renk:x.renk,can:x.can,guc:x.guc,kale:x.kale,deniz:x.deniz,arazi:x.arazi,bitti(){}}); const g=Savas._g(); let a=0; while(!g.bitti&&g.t<400){ Savas._guncelle(.05); if((a+=.05)>1.2){ a=0; Savas._yol(Math.random()*3|0); if(g.enerji>=5) Savas._cikar(P.deste.birlik[Math.random()*4|0]); } } if(g.dCan<=0) z++; t+=g.t; } s[x.ad]={zafer:z+"/"+N,sure:Math.round(t/N)}; } return s; })}); }
  };
  for (const n of NE) { const a=n.replace(/\d+$/,""); if (!isler[a]) continue; try { await isler[a](n.slice(a.length)); } catch(e){ hata.push(n+" testi: "+String(e.stack||e).slice(0,1200)); } }
  await b.close(); const s=JSON.stringify({rapor,hata},null,1); fs.writeFileSync("ekran/rapor.json", s); console.log(s); if (hata.length) process.exitCode = 1;
})();
