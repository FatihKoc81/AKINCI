/* Çağlar • alternatif tarih seferleri ve ortak cephe */
(()=>{
"use strict";
const ages=[
[218,"Batı Ufku","Alpler • Trebia • Trasimene • Cannae • Zama","kar","Kartaca|Hannibal|afrika|1","Roma|Scipio|latin|2","Numidya|Massinissa|afrika|3"],
[632,"İpek Yolu","Kaşgar • Hotan • Semerkant • Buhara • Merv","col","Tang|Taizong|cin|2","Sasani|III. Yezdicerd|fars|0","Batı Göktürk|Nişu|turk|3"],
[1066,"Kuzey Denizi","York • Humber • Dover • Hastings • Londra","deniz","Norveç|Harald|nord|1","İngiltere|Harold|ingiliz|0","Normandiya|Guillaume|frank|3"],
[1187,"Kudüs Yolu","Akka • Taberiye • Hıttin • Yafa • Kudüs","col","Eyyûbîler|Selahaddin|arap|3","Kudüs|Guy|frank|0","Bizans|II. İsaakios|rum|2"],
[1274,"Doğu Fırtınası","Tsushima • Iki • Hakata • Dazaifu • Kyūshū","deniz","Yuan|Kubilay|mogol|1","Japonya|Tokimune|japon|2","Goryeo|Chungnyeol|kore|0"],
[1453,"Boğazın Kilidi","Gelibolu • Rumeli • Haliç • Galata • İstanbul","kale","Osmanlı|Fatih Sultan Mehmed|turk|1","Bizans|XI. Konstantinos|rum|0","Venedik|Francesco Foscari|latin|2"],
[1588,"Yenilmez Armada","Lizbon • Plymouth • Manş • Calais • Gravelines","deniz","İngiltere|I. Elizabeth|ingiliz|2","İspanya|II. Felipe|iber|1","Hollanda|Maurits|nord|3"],
[1812,"Buz ve Ateş","Neman • Smolensk • Borodino • Moskova • Berezina","kar","Fransa|Napolyon|frank|1","Rusya|Kutuzov|slav|0","Prusya|Yorck|alman|3"]
];
const roles=[["Muhafız","Otağ canı +%20","osman"],["Serdar","Hasar +%18","yavuz"],["Stratejist","Enerji dolumu +%12","orhan"],["Akıncı","Hareket hızı +%18","yildirim"]];
const uniform=i=>({japon:2,cin:3,kore:3,afrika:6,arap:7,fars:7,mogol:7,turk:1}[team(i)[2]]||-1);
const colors=["#d75c48","#48abbe","#d9a941"], land={kar:["Karlı ova","sahne_meydan_kar",{arazi:"kar"}],col:["Çöl","sahne_meydan_col",{arazi:"col"}],deniz:["Deniz","kapak_deniz",{deniz:1}],kale:["Kuşatma","kapak_kusatma",{kale:1}],gece:["Gece baskını","kapak_kale",{vakit:"gece"}],sis:["Yağmur","kapak_meydan",{vakit:"yagmur"}]};
let w=P.cagSon??5,f=0,stance=0,sock,point=0,live,watch;
const $=id=>document.getElementById(id), date=i=>i?ages[i][0]:"MÖ 218", team=i=>ages[w][4+i].split("|"), cities=()=>ages[w][2].split(" • "), key=()=>w+"-"+f, progress=()=>P.caglar?.[key()]||{stars:[],path:[]};
function portrait(i){
 const [,ad,kul]=team(i), k={id:w+"_"+i,ad,gorev:"hukumdar",cins:ad.includes("Elizabeth")?"k":"e"},d={kul,renk:colors[i]};
 return {u:ad.startsWith("Fatih")?"img/p_fatih.jpg":Yuz(k,d,38),yz:ad.startsWith("Fatih")?"":Yuz.anahtar(k,d,38)};
}
function close(){clearInterval(watch);if(sock){sock.onclose=sock.onmessage=null;sock.close();sock=null}live=null}
function render(){
 close();const a=ages[w],r=progress(),n=r.stars.length,j=Math.min(n,4),l=land[[a[3],"gece",a[3],"sis","kale"][j]],hero=team(f),role=roles[hero[3]];
 $("scr-ana").innerHTML=UI.ust("Çağlar")+ `<section id="ages"><div class="era" style="background-image:linear-gradient(0deg,#100e0e,transparent 93%),url(img/${l[1]}.jpg)"><small>ALTERNATİF TARİH　 /　 ${date(w)}</small><h2>${a[1]}</h2><div>${n} / 5 cephe　 ·　 ${r.stars.reduce((a,b)=>a+b,0)} / 15 ★</div></div>
 <div class="years">${ages.map((x,i)=>`<button data-w="${i}" class="${i===w?'pick':''}">${date(i)}</button>`).join("")}</div>
 <h4>ÜLKE VE KOMUTAN</h4><div class="lords">${colors.map((c,i)=>{let p=portrait(i),t=team(i);return `<button data-f="${i}" class="${i===f?'pick':''}"><i data-yz="${p.yz}" style="background-image:url(&quot;${p.u}&quot;);border-color:${c}"></i><b>${t[0]}</b>${t[1]}</button>`}).join("")}</div>
 <div class="skill">${role[0]}　·　${role[1]}</div>
 <div class="route">${cities().map((x,i)=>`<span class="${i<n?'won':i===n?'now':''}"><b>${i<n?"✓":i+1}</b>${x}</span>`).join("")}</div>
 ${n<5?`<h4>${cities()[n].toLocaleUpperCase("tr")}　 /　 ${l[0].toLocaleUpperCase("tr")}</h4><div class="tac">${["Tahkimat|Otağ +%20","Pusu|Düşman canı −%15"].map((x,i)=>`<button data-t="${i}" class="${i===stance?'pick':''}">${x.replace("|","<br>")}</button>`).join("")}</div><button id="march" class="btn">Sefere çık　·　+${100+50*n} altın</button>`:'<div class="skill">Bu ülkenin seferi tamamlandı. Başka bir bayrak seç.</div>'}
 <button class="btn koyu" id="front">Sunucu seç　·　Ortak cephe</button><small>Her ülkenin seferi ayrı kaydedilir. Komutan doluysa aynı tarihte başka bir sunucu seçebilirsin.</small></section>`;
 const box=$("ages"); box.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{w=+b.dataset.w;f=stance=0;P.cagSon=w;kaydet();render()});
 box.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{f=+b.dataset.f;render()});
 box.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{stance=+b.dataset.t;let y=box.scrollTop;render();$("ages").scrollTop=y});
 $("front").onclick=connect;
 if(n>=5)return;
 $("march").onclick=()=>{
 let o=Motor.ordu(P),h=role[2];o.deste.kahraman=h;o.kartlar[h]={sv:1};
 let done=false;const enemy=(f+1+n%2)%3,bonus=r.path.filter(x=>x===0).length;
 Savas.baslat({bizTip:uniform(f),dusTip:uniform(enemy),bizRenk:colors[f],ad:cities()[n],yil:a[0],dusman:team(enemy)[0],renk:colors[enemy],komutan:portrait(f),ordu:o,...l[2],bizCanCarpan:1+bonus*.06+(stance?0:.2),can:Math.round((540+n*175)*(stance?.85:1)),guc:.71+n*.14-(n-bonus)*.035,tohum:1000*w+100*f+n+1,bitti:(win,stars,stats)=>{
 if(done)return;done=true;UI.ekranGoster("ana");
 if(win&&progress().stars.length===n){r.stars.push(Math.max(1,stars||1));r.path.push(stance);(P.caglar??={})[key()]=r;P.altin+=100+50*n;if(n===4)P.elmas+=40;kaydet()}
 render();if(!stats?.cekildi)UI.modal(`<h3>${win?cities()[n]+" fethedildi":"Geri çekildin"}</h3><p>${win?"+"+(100+n*50)+" altın"+(n===4?" · +40 elmas":stance?" · Sonraki düşman gücü −0,035":" · Sonraki otağ canı +%6"):"Farklı bir taktik deneyebilirsin."}</p><button class="btn" onclick="UI.modalKapat()">Devam</button>`);
 }});
 };
}
function lobby(z){
 if(UI.acik()!=="caglar")return;
 const send=o=>{if(sock?.readyState===1)sock.send(JSON.stringify(o))};
 const {page,pages,rec,mine,slots}=z;
 const labels={open:"Boş",taken:"Dolu",mine:"Senin",locked:"Kilitli",full:"Tam dolu"};
 const num=n=>"S"+String(n).padStart(3,"0");
 $("ages").innerHTML=`<div class="era" style="background-image:linear-gradient(0deg,#100e0e,transparent),url(img/kapak_cihan.jpg)"><small>${date(w)}　·　${team(f)[0]}</small><h2>${team(f)[1]}</h2>Sunucu seç</div>
 <p>Her sunucuda aynı komutanı yalnızca bir kişi yönetir. Yeriniz saat başına kadar korunur. Arkadaşlarınla aynı sunucuda asker olarak da oynayabilirsin.</p>
 ${rec?`<button id="suggest" class="btn">${mine?"Devam et":"Uygun sunucu"} · ${num(rec)}</button>`:`<p>${mine?"Komutanın "+team(mine[1])[1]+" · "+num(mine[0]):"Bu komutan için boş yer kalmadı."}</p>`}
 <div class="tac">${slots.map(([n,state,count])=>`<div><button style="width:100%" data-slot="${n}" class="${n===rec?"pick":""}" ${["open","mine"].includes(state)?"":"disabled"}>${num(n)} · ${labels[state]}<br>${count} çevrim içi</button><button style="width:100%;color:#99e2cc" data-army="${n}">Asker olarak gir</button></div>`).join("")}</div>
 <div class="tac"><button id="earlier" ${page?"":"disabled"}>‹ Önceki</button><button id="later" ${page+1<pages?"":"disabled"}>Sonraki ›</button></div>
 <button class="btn koyu" id="exitLobby">Geri dön</button>`;
 $("ages").scrollTop=0;
 if(rec)$("suggest").onclick=()=>send({server:0});
 $("ages").querySelectorAll("[data-slot]").forEach(b=>b.onclick=()=>send({server:+b.dataset.slot}));
 $("ages").querySelectorAll("[data-army]").forEach(b=>b.onclick=()=>send({server:+b.dataset.army,soldier:true}));
 $("earlier").onclick=()=>send({page:page-1});
 $("later").onclick=()=>send({page:page+1});
 $("exitLobby").onclick=render;
}
function connect(opts){
 close();point=0;
 const native=location.hostname==="appassets.androidplatform.net"||location.hostname==="localhost"&&location.protocol==="https:";
 let host=document.querySelector('meta[name="cephe"]')?.content||localStorage.getItem("woeFrontHost")||location.origin;
 if(native&&!document.querySelector('meta[name="cephe"]')?.content&&!opts?.confirmed){
 UI.modal('<h3>Ortak cephe</h3><p>Test sunucusunun HTTPS adresini gir. Yalnızca güvendiğin oyun sunucusuna bağlan. Bu cephe için ayrı bir cihaz kimliği kullanılır.</p><input id="frontHost" class="girdi" placeholder="https://…" type="url"><button class="btn" id="joinFront">Bağlan</button><button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>');
 $("frontHost").value=localStorage.getItem("woeFrontHost")||"";
 $("joinFront").onclick=()=>{try{
 const u=new URL($("frontHost").value.trim());
 if(u.protocol!=="https:"||u.username||u.password||u.pathname!=="/"||u.search||u.hash||u.hostname===location.hostname)throw Error();
 localStorage.setItem("woeFrontHost",u.origin);UI.modalKapat();connect({confirmed:true})
 }catch{UI.toast("Geçerli bir HTTPS sunucu adresi gir.")}};
 return;
 }
 if(host.includes("appassets.")||!/^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(host)){UI.toast("Bu pakette ortak cephe sunucusu bağlı değil.");return}
 const id="cephe:"+host;
 let token=localStorage.getItem(id);if(!token){token=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,"0")).join("");localStorage.setItem(id,token)}
 const s=sock=new WebSocket(host.replace(/^http/,"ws")+"/cephe/"+w);UI.toast("Cepheye bağlanılıyor…");
 s.onopen=()=>s.send(JSON.stringify({token,f,lobby:true}));
 s.onclose=()=>{close();if(UI.acik()==="caglar"){render();UI.toast("Bağlantı kesildi. Cepheye tekrar girebilirsin.")}};
 s.onmessage=e=>{let z=JSON.parse(e.data);if(z.error){UI.toast(z.error);return}if(z.lobby){lobby(z);return}
 if(!z.server){render();UI.toast("Sunucu seçimi için güncel sunucu gerekli.");return}
 if(!live)$("ages").scrollTop=0;
 live=z;board()};
 watch=setInterval(()=>{if(UI.acik()!=="caglar")close()},500);
}
function board(){
 if(!live||UI.acik()!=="caglar")return;
 let {side,counts,scores,online,round}=live;
 let y=$("ages").scrollTop;
 $("ages").innerHTML=`<div class="era" style="background-image:linear-gradient(0deg,#100e0e,transparent),url(img/kapak_cihan.jpg)"><small>S${String(live.server).padStart(3,"0")}　·　${online} BAĞLI　·　${date(w)}</small><h2>${ages[w][1]}</h2>${team(side)[0]} · ${live.leader?team(side)[1]:"Asker"}</div>
 <p>Her 5 saniyede bir emir ver. En yüksek nüfuza sahip ülke bölgeyi tutar. Her bölge 5 saniyede 1 puan kazandırır. Eşitlikte puan verilmez. Saat başında yeni tur başlar ve ülke seçimi açılır.</p>
 <div class="lords">${scores.map((v,i)=>`<div style="color:${colors[i]}">${team(i)[0]}<br><b>${v} puan</b></div>`).join("")}</div>
 ${counts.map((row,j)=>`<button data-point="${j}" class="zone ${j===point?'pick':''}">${cities()[j]}${row.map((v,i)=>`<b style="color:${colors[i]}">${v}</b>`).join("")}</button>`).join("")}
 <button class="btn" id="order">${cities()[point]} · Nüfuz ekle</button><button class="btn koyu" id="backAge">Seferlere dön</button>`;
 $("ages").scrollTop=y;
 $("ages").querySelectorAll("[data-point]").forEach(b=>b.onclick=()=>{point=+b.dataset.point;board()});
 $("order").onclick=()=>{if(sock?.readyState===1)sock.send(JSON.stringify({point,round}))};$("backAge").onclick=render;
}
UI.EKRAN.caglar=render;
})();

