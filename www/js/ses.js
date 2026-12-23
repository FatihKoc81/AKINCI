/* SALTANAT — kodla üretilen mehter müziği ve efektler */
"use strict";
const Ses = (function(){
  let ac=null, muzG=null, sfxG=null, zam=null, adim=0, mod="menu", nota=3, arka=false;
  // Hicaz makamı (La): La Si♭ Do♯ Re Mi Fa Sol La
  const HICAZ=[220,233.08,277.18,293.66,329.63,349.23,392,440,466.16,554.37];
  function ac_(){ if(ac) return; try{ ac=new (window.AudioContext||window.webkitAudioContext)(); const ana=ac.createGain(); ana.gain.value=.9; ana.connect(ac.destination);
    ac.onstatechange=()=>{ if(arka&&ac.state==="running") ac.suspend(); }; muzG=ac.createGain(); muzG.gain.value=P.ayar.muzik?.2:0; muzG.connect(ana); sfxG=ac.createGain(); sfxG.gain.value=P.ayar.ses?.7:0; sfxG.connect(ana);}catch(e){ac=null;} }
  function gurultu(s){const b=ac.createBuffer(1,Math.max(1,ac.sampleRate*s|0),ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource();n.buffer=b;return n;}
  function ton(f,t,s,tip,v,h,f2){const o=ac.createOscillator(),g=ac.createGain();o.type=tip;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+s);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+s);o.connect(g);g.connect(h);o.start(t);o.stop(t+s+.02);}
  function filtreli(s,tip,frek,v,h,t){const n=gurultu(s),g=ac.createGain(),f=ac.createBiquadFilter();f.type=tip;f.frequency.value=frek;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+s);n.connect(f);f.connect(g);g.connect(h);n.start(t);}
  function kos(t,v){ ton(95,t,.4,"sine",v,muzG,40); filtreli(.07,"lowpass",700,v*.35,muzG,t); }
  function zil(t,v){ filtreli(.25,"highpass",6000,v*.2,muzG,t); }
  function zurna(f,t,s,v){ const o=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter(); o.type="sawtooth"; o.frequency.setValueAtTime(f*.985,t); o.frequency.linearRampToValueAtTime(f,t+.05);
    fl.type="bandpass"; fl.frequency.value=f*3; fl.Q.value=1.2; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.03); g.gain.setValueAtTime(v,t+s*.7); g.gain.exponentialRampToValueAtTime(.001,t+s);
    o.connect(fl); fl.connect(g); g.connect(muzG); o.start(t); o.stop(t+s+.02); }
  function adimAt(){ if(!ac||arka||ac.state!=="running") return; const t=ac.currentTime+.05, savas=mod==="savas";
    const desen=savas?[1,0,1,0,1,0,0,1, 1,0,1,0,1,1,0,0]:[1,0,0,0,1,0,0,0, 1,0,0,0,0,0,1,0];
    if(desen[adim%16]) kos(t,(adim%8===0)?.9:.55); if(adim%4===2) zil(t,savas?.8:.4);
    if(adim%2===0 && Math.random()<(savas?.75:.5)){ nota=Math.max(0,Math.min(HICAZ.length-1,nota+((Math.random()*5|0)-2))); zurna(HICAZ[nota]*(savas?1:.5),t,savas?.28:.45,savas?.16:.12); }
    adim++; }
  return {
    baslat(){ if(arka) return; ac_(); if(ac&&ac.state!=="running") ac.resume(); if(ac&&!zam) zam=setInterval(adimAt,170); },
    mod(m){ mod=m; if(!ac) return; clearInterval(zam); zam=arka?null:setInterval(adimAt,m==="savas"?130:190); },
    ayar(){ if(!ac) return; muzG.gain.value=P.ayar.muzik?.2:0; sfxG.gain.value=P.ayar.ses?.7:0; },
    duraklat(x){ if(!ac||arka) return; if(x) ac.suspend(); else ac.resume(); },
    // oyun arka plana geçince her ses susar ve sayaç durur; dönünce kaldığı yerden sürer
    arkaPlan(x){ if(arka===x) return; arka=x; if(!ac) return; if(x){ clearInterval(zam); zam=null; ac.suspend(); } else { ac.resume(); if(!zam) zam=setInterval(adimAt,mod==="savas"?130:190); } },
    durum(){ return {arka, ses:ac?ac.state:"yok", sayac:!!zam}; },
    sfx(ad){ if(!ac||arka||!P.ayar.ses||ac.state!=="running") return; const t=ac.currentTime;
      switch(ad){
        case "boru": ton(196,t,.45,"sawtooth",.1,sfxG,220); ton(294,t+.1,.4,"sawtooth",.06,sfxG); break;
        case "vur": filtreli(.08,"bandpass",1800,.18,sfxG,t); break;
        case "ok": filtreli(.14,"highpass",2600,.06,sfxG,t); break;
        case "top": filtreli(.5,"lowpass",500,.5,sfxG,t); ton(70,t,.5,"sine",.4,sfxG,35); break;
        case "yagmur": for(let i=0;i<6;i++) filtreli(.3,"highpass",2200,.08,sfxG,t+i*.06); break;
        case "mehter": for(let i=0;i<4;i++){ ton(90,t+i*.18,.3,"sine",.4,sfxG,45); } ton(440,t,.7,"sawtooth",.08,sfxG,466); break;
        case "tufek": for(let i=0;i<7;i++){ const z=t+i*.045+Math.random()*.03; filtreli(.09,"bandpass",1500,.4,sfxG,z); filtreli(.28,"lowpass",420,.22,sfxG,z); } break;
        case "makineli": for(let i=0;i<14;i++){ const z=t+i*.075; filtreli(.05,"bandpass",1300,.42,sfxG,z); ton(120,z,.05,"square",.05,sfxG,70); } break;
        case "mancinik": filtreli(.35,"bandpass",500,.2,sfxG,t); for(let i=0;i<4;i++) { filtreli(.35,"lowpass",320,.45,sfxG,t+.32+i*.06); ton(80,t+.32+i*.06,.3,"sine",.25,sfxG,40); } break;
        case "tank": filtreli(1.4,"lowpass",140,.35,sfxG,t); for(let i=0;i<5;i++){ filtreli(.45,"lowpass",620,.45,sfxG,t+.25+i*.13); ton(75,t+.25+i*.13,.4,"sine",.3,sfxG,32); } break;
        case "fuze": filtreli(.7,"bandpass",900,.3,sfxG,t); ton(420,t,.5,"sawtooth",.05,sfxG,140); for(let i=0;i<4;i++){ filtreli(1.1,"lowpass",480,.5,sfxG,t+.4+i*.09); ton(58,t+.4+i*.09,.9,"sine",.35,sfxG,26); } break;
        case "zafer": [0,4,7,12].forEach((s,i)=>ton(392*Math.pow(2,s/12),t+i*.14,.6,"triangle",.2,sfxG)); break;
        case "yenilgi": [0,-3,-7].forEach((s,i)=>ton(220*Math.pow(2,s/12),t+i*.25,.8,"sawtooth",.08,sfxG)); break;
        case "tik": ton(880,t,.06,"sine",.07,sfxG); break;
        case "altin": ton(1320,t,.12,"sine",.08,sfxG); ton(1760,t+.06,.15,"sine",.06,sfxG); break;
        case "sandik": [0,3,7,10,12].forEach((s,i)=>ton(523*Math.pow(2,s/12),t+i*.08,.4,"triangle",.12,sfxG)); break;
      } }
  };
})();
/* arka plan: sayfanın görünürlüğü, sayfa olayları ve Android'in duraklat/devam bildirimi birlikte izlenir */
(function(){ let yerli=false; const bak=()=>Ses.arkaPlan(yerli||document.hidden);
  window.AkinciYasam=d=>{ yerli=!!d; bak(); };          // MainActivity onPause/onResume çağırır
  document.addEventListener("visibilitychange",bak); window.addEventListener("pagehide",()=>Ses.arkaPlan(true)); window.addEventListener("pageshow",bak); document.addEventListener("freeze",()=>Ses.arkaPlan(true)); document.addEventListener("resume",bak);
})();
