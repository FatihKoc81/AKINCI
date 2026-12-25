/* Yalnızca yerel tek oyunculu sefer. Çevrim içi savaş motoruna kural eklemez. */
"use strict";
const Sancak = (() => {
  const cepheler = [
    ["Ayaz Geçidi", "Sınır Muhafızları", "Karlı ova", "meydan", {arazi:"kar"}],
    ["Kızıl Burç", "Kale Muhafızları", "Gece kuşatması", "kale", {kale:1,vakit:"gece"}],
    ["Sisli Boğaz", "Korsan Filosu", "Deniz savaşı", "deniz", {deniz:1}],
    ["Kum Denizi", "Çöl Süvarileri", "Çöl", "meydan", {arazi:"col"}],
    ["Fırtına Kalesi", "Demir Lejyon", "Yağmurda kuşatma", "kusatma", {kale:1,vakit:"yagmur"}],
    ["Kurt Vadisi", "Gece Akıncıları", "Gece baskını", "meydan", {vakit:"gece"}]
  ];
  const adlar = ["Öncü", "Kanat", "Merkez"];
  const resim = x => 'url(img/kapak_'+x[3]+'.jpg)';
  const kayit = () => P.sancak?.gun === bugun() ? P.sancak : {gun:bugun(), yol:[]};
  function secenek(r, risk){
    const n = r.yol.length;
    const [y,m,d] = r.gun.split("-").map(Number);
    const seed = Date.UTC(y,m-1,d)/86400000;
    const x = cepheler[(seed + n*2 + risk)%6];
    const sur = r.yol.filter(a=>!a.risk).length;
    const akin = n-sur;
    // İlk zaferden sonra o günün zorluk düzeyini sabitle.
    const seviye = r.seviye ?? Math.min(12,P.yildiz.filter(Boolean).length);
    return {x, risk, seviye, altin:90+n*40+risk*80, cfg:{
      ad:x[0], dusman:x[1], renk:risk?"#b42a38":"#3889a0", yil:1453, ...x[4],
      can:480+n*135+risk*180-akin*90+seviye*35, guc:.73+n*.12+risk*.32+seviye*.055,
      bizCanCarpan:1+sur*.15, tohum:(seed*31+n*2+risk)>>>0
    }};
  }
  function ozet(){
    const n=kayit().yol.length;
    return '<button class="ucDavet" data-a="git:sancak">'+Sim("kale")+'<b>Üç Sancak</b><span>'+(n===3?"Günün raporu":n+" / 3 cephe")+' &nbsp; ›</span></button>';
  }
  function ekran(){
    const r=kayit(), n=r.yol.length, son=n===3;
    const toplam=r.yol.reduce((t,a)=>t+Number(a.altin),0);
    const sur=r.yol.filter(a=>!a.risk).length;
    const sec=[0,1].map(i=>secenek(r,i));
    const ana=document.getElementById("scr-ana");
    ana.innerHTML=UI.ust("Üç Sancak")+ `
      <div class="icerik uc">
        <section style="--fon:${resim(son?cepheler[4]:sec[0].x)}">
          <small>GÜNLÜK SEFER &nbsp; / &nbsp; 1453</small>
          <h2>${son?"Üç sancak da senin":adlar[n]+" cephesi"}</h2>
          <div class="ucYol">${adlar.map((s,i)=>`<span class="${i<n?"aldi":i===n?"simdi":""}"><b>${i<n?"✓":i+1}</b>${s}</span>`).join("")}</div>
        </section>
        <div class="ucHazine">${Sim("sandik")} ${son?"Kazanılan":"Final ödülü"} <strong>${son?toplam+" altın + ":""}30 elmas</strong></div>
        ${son?`<h3>Zafer defteri</h3>${r.yol.map(a=>`<article><b>${cepheler[a.id][0]}</b><strong>+${+a.altin} altın</strong><div>${a.risk?"Hücum":"İstihkâm"} · ${+a.yildiz} ★ · ${+a.sure} sn</div></article>`).join("")}<p>Ödüllerin hesabına eklendi. Yeni cepheler gece yarısı açılır.</p>`: `
        <h3>Rotanı seç</h3>
        <p>${n?"Otağ canı +%"+sur*15+" · Düşman hedefinin canı −"+(n-sur)*90:"Zaferle kazandığın üstünlük sonraki cephelere taşınır."}</p>
        ${sec.map(({x,risk,altin,cfg})=>`<button class="ucKart" style="--fon:${resim(x)}" data-rota="${risk}">
          <small>${risk?"ZOR  /  HÜCUM":"NORMAL  /  İSTİHKÂM"}</small><strong>+${altin} altın</strong>
          <b>${x[0]}</b>${x[2]} · Hedef canı ${cfg.can}
          <em>${n===2?"Zaferle seferi tamamla":risk?"Sonraki hedeflerin canı −90":"Sonraki savaşlarda otağ canı +%15"} &nbsp; ›</em>
        </button>`).join("")}
        <button class="ucDeste" data-a="git:deste">${Sim("kart")} Desteyi düzenle ›</button>
        <p>Yenilirsen iki rotayı da yeniden deneyebilirsin. Sefer her gece yarısı yenilenir.</p>`}
      </div>`;
    ana.querySelectorAll("[data-rota]").forEach(b=>b.onclick=()=>hazirlik(r,sec[+b.dataset.rota]));
  }
  function hazirlik(r,s){
    const {x,risk,cfg,altin}=s;
    const ipucu=cfg.vakit==="gece"?"Gece okçuların menzili kısalır. Süvarini açık kanada gönder.":cfg.vakit==="yagmur"?"Yağmur okçuları ve topları zayıflatır. Ön safta piyade kullan.":"Düşmanın yığıldığı yolu tut. Boş kanattan süvariyle ilerle.";
    UI.modal(`<div class="ust-y">${x[2]}</div><h3>${x[0]}</h3><p>${x[1]} · Hedef canı ${cfg.can}</p><p>${ipucu}</p><p>Bir yol seçmek için sahaya, asker göndermek için karta dokun.</p>${UI.oduller({altin,elmas:r.yol.length===2?30:0})}<button id="ucBasla" class="btn">Savaşa gir</button><button id="ucKapat" class="btn koyu">Rotaya dön</button>`);
    document.getElementById("ucKapat").onclick=UI.modalKapat;
    document.getElementById("ucBasla").onclick=()=>{
      UI.modalKapat();
      const gecerli=()=>r.gun===bugun() && r.yol.length===kayit().yol.length;
      if(!gecerli()){ ekran(); return; }
      let bitti=false;
      Savas.baslat({...cfg,bitti:(zafer,yildiz,ist)=>{
        if(bitti) return;
        bitti=true;
        UI.ekranGoster("ana");
        if(!gecerli()){ ekran(); UI.toast("Sefer yenilendi. Yeni rotanı seç."); return; }
        if(ist.cekildi){ ekran(); return; }
        const final=r.yol.length===2;
        if(zafer){
          P.sancak={gun:r.gun,seviye:s.seviye,yol:[...r.yol,{id:cepheler.indexOf(x),risk,altin,yildiz,sure:Math.round(ist.sure)}]};
          P.altin+=altin; P.xp+=30; P.zafer++;
          if(final) P.elmas+=30;
          gorevArt("g_zafer"); gorevArt("h_zafer"); gorevAyarla("b_ilk",1);
          kaydet();
        }
        ekran();
        UI.modal(`<div class="ust-y">${x[0]}</div><h3>${zafer?final?"Sefer tamamlandı":"Sancak alındı":"Hat düştü"}</h3>
          <p>${Math.round(ist.sure)} sn · ${ist.olu} düşman · ${ist.kayip} kayıp</p>
          ${zafer?UI.oduller({altin,elmas:final?30:0}):"<p>Kazandığın cepheler sende. Deste değiştirip tekrar deneyebilirsin.</p>"}
          <button class="btn" id="ucSon">${zafer?final?"Zafer defteri":"Sonraki cephe":"Yeniden planla"}</button>`);
        document.getElementById("ucSon").onclick=UI.modalKapat;
      }});
    };
  }
  return {ekran,ozet};
})();
