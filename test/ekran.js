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
          const T0=performance.now(); let n=0; for (let t=0; t<sure; t+=.05) { a+=.05; if (a>.42 && t<sure-1) { a=0; g.enerji=g.maxE; Savas._yol(n%3); Savas._cikar(d[n%d.length]); n++; } if (t>sure-2.2 && g.dCan>g.dMax*oran) g.dCan=g.dMax*oran; Savas._guncelle(.05); if (S&&S.hazir&&!o.deniz) { const r=S._r||(S._r=1); S.ciz(g,.05); } }
          Savas._yol(1); if (S&&kam!==S.kamMod) S.kamera(); for (let i=0;i<40;i++) { Savas._guncelle(.03); if(S&&S.hazir&&!o.deniz) S.ciz(g,.05); } const T1=performance.now(); Savas._ciz();
          const k=[...document.querySelectorAll(".skart")].map(e=>e.getBoundingClientRect()); return {birim:g.birim.length, sigiyor:Math.max(...k.map(r=>r.bottom))<=innerHeight&&Math.max(...k.map(r=>r.right))<=innerWidth, bilgi:S&&S.bilgi(), js_ms:S&&+(S._cpu||0).toFixed(1), toplam_ms:Math.round(T1-T0)}; }, {o,oran,kam,sure,tur}); await cek(p,ad); rapor.push({ad,...s}); if(!s.sigiyor) hata.push(ad+": kart taşıyor"); };
      const hep=["solak","yeniceri","akinci","deli","top","boru"];
      if (k==="1") { await savas("10-kusatma",{kale:1},.97,0,6); await savas("11-kusatma-yikim",{kale:1},.22,0,8,hep); await savas("12-kusatma-yakin",{kale:1},.5,1,7,hep); }
      if (k==="2") { await savas("13-meydan",{renk:"#3a6fb0"},.6,0,7,hep); await savas("14-meydan-yakin",{renk:"#3a6fb0"},.7,1,7,["yeniceri","deli","akinci"]); }
      if (k==="3") { await savas("15-kar",{arazi:"kar",renk:"#5b8a2a"},.5,0,6); await savas("16-col",{kale:1,arazi:"col",renk:"#c0262d",bizTip:-1,bizRenk:"#2f4fb8",dusTip:1},.7,0,6); }
    },
    async modeller(){ // birliklere yakından bakış
      const p = await ac(900,620,1.4); await gir(p); await p.evaluate(async()=>{ window.requestAnimationFrame=()=>0; Sahne3D.sabit=true; }); 
      for (const [ad,taraf] of [["01-osmanli",1],["02-dusman",-1]]) { await p.evaluate(t=>Sahne3D.vitrin(t), taraf); await cek(p,ad); }
    },
    async denge(){ const q = await ac(360,800,1); await q.waitForSelector("#adGir"); rapor.push({denge:await q.evaluate(()=>{ window.setTimeout=()=>0; window.requestAnimationFrame=()=>0; if(window.Sahne3D){ Sahne3D.ciz=()=>{}; Sahne3D.olay=()=>{}; } const s={};
      for (const i of [0,2,5]) { const x=SEFER[i]; let z=0,t=0; const N=40; for (let n=0;n<N;n++) { Savas.baslat({ad:x.ad,dusman:x.dusman,renk:x.renk,can:x.can,guc:x.guc,kale:x.kale,deniz:x.deniz,arazi:x.arazi,bitti(){}}); const g=Savas._g(); let a=0; while(!g.bitti&&g.t<400){ Savas._guncelle(.05); if((a+=.05)>1.2){ a=0; Savas._yol(Math.random()*3|0); if(g.enerji>=5) Savas._cikar(P.deste.birlik[Math.random()*4|0]); } } if(g.dCan<=0) z++; t+=g.t; } s[x.ad]={zafer:z+"/"+N,sure:Math.round(t/N)}; } return s; })}); }
  };
  for (const n of NE) { const a=n.replace(/\d+$/,""); if (!isler[a]) continue; try { await isler[a](n.slice(a.length)); } catch(e){ hata.push(n+" testi: "+String(e.stack||e).slice(0,1200)); } }
  await b.close(); const s=JSON.stringify({rapor,hata},null,1); fs.writeFileSync("ekran/rapor.json", s); console.log(s); if (hata.length) process.exitCode = 1;
})();
