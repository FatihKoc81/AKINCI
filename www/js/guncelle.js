/* AYARLAR > GÜNCELLE: test uygulaması yeni APK'yı indirip üstüne kurar, Play sürümü Play sayfasını açar */
"use strict";
const Guncelle = (function(){
  // sürüm bilgisi: ilk adres birkaç dakikada yenilenir, ikincisi ilki açılmayan ağlar için
  const BILGI = ["https://raw.githubusercontent.com/FatihKoc81/AKINCI/indir/surum.json", "https://cdn.jsdelivr.net/gh/FatihKoc81/AKINCI@indir/surum.json"];
  const TEST = "com.fatihkoc.akinci.test", PLAY = "https://play.google.com/store/apps/details?id=com.fatihkoc.akinci", $ = id => document.getElementById(id), surum = () => window.AKINCI_SURUM||"";
  const HATA = {KANAL:"Bu sürüm için farklı güncelleme kanalı kullanılıyor.", SURUYOR:"Güncelleme zaten indiriliyor.", ADRES:"Güvenli güncelleme adresi doğrulanamadı.",INDIRME:"İndirme yarıda kaldı. İnternetini kontrol edip yeniden dene.", BOZUK:"İnen dosya eksik ya da bozuk çıktı, kurulmadı. Yeniden dene.", IMZA:"İnen dosya bu uygulamayla aynı imzayı taşımıyor, kurulmadı.", YER:"Telefonda yer kalmamış. Biraz yer açıp yeniden dene.", KURMA:"Kurulum ekranı açılamadı. Yeniden dene.", YOK:"İnen dosya silinmiş. Yeniden dene.", ESKI:"Bu sürüm zaten kurulu."};
  let mesgul = false;
  const yerli = (ad, o) => Promise.race([Capacitor.nativePromise("Guncelle", ad, o||{}), ...(ad==="kur"?[]:[new Promise((_,r)=>setTimeout(()=>r(new Error("bekledi")), 4000))])]);
  const uygulamada = () => !!(window.Capacitor && Capacitor.nativePromise && Capacitor.getPlatform && Capacitor.getPlatform()!=="web");
  const gecerli = s => s && Number.isSafeInteger(s.kod) && s.kod>0 && Number.isSafeInteger(s.boyut) && s.boyut>0 && s.boyut<=120*1024*1024 && /^[\d.]{3,12}$/.test(s.ad) && /^[0-9a-f]{64}$/.test(s.sha256) && /^https:\/\/cdn\.jsdelivr\.net\/gh\/FatihKoc81\/AKINCI@[0-9a-f]{40}\/AKINCI\.apk$/.test(s.url);
  async function oku(u){ const c = new AbortController(), z = setTimeout(()=>c.abort(), 9000); try { const r = await fetch(u+"?t="+Math.floor(Date.now()/6e4), {signal:c.signal, cache:"no-store"}), s = r.ok ? await r.json() : null; return gecerli(s) ? s : null; } catch(e) { return null; } finally { clearTimeout(z); } }
  async function sonSurum(){ return await oku(BILGI[0]) || await oku(BILGI[1]); }
  const kutu = (bas, ic, dug) => UI.modal(`<div class="ust-y">GÜNCELLEME</div><h3>${bas}</h3>${ic}${dug}`), kapat = `<button class="btn koyu" onclick="UI.modalKapat()">Kapat</button>`, yine = `<button class="btn" data-a="guncelle">Yeniden dene</button>`;
  const mb = n => (n/1048576).toLocaleString("tr-TR",{maximumFractionDigits:1})+" MB";
  async function bak(){
    if (mesgul) return; mesgul = true;
    try {
      let ben = null; if (uygulamada()) try { ben = await yerli("bilgi"); } catch(e) {}
      if (!ben) {
        if (uygulamada()) {
          if (typeof Capacitor.isPluginAvailable==="function" && Capacitor.isPluginAvailable("Guncelle")) {
            kutu("Bakılamadı", "<p>Güncelleme hizmeti yanıt vermedi. Yeniden dene.</p>", yine+kapat);
          } else { UI.toast("Google Play açılıyor…", 1500); location.href = PLAY; }
        } else kutu("Sürüm "+surum(), `<p>Güncelleme, telefondaki uygulamada çalışır.</p>`, kapat);
        return;
      }
      if (ben.paket!==TEST) { UI.toast("Google Play açılıyor…", 1500); location.href = PLAY; return; }
      if (!Number.isSafeInteger(ben.kod) || ben.kod<1 || !/^[\d.]{3,12}$/.test(ben.ad)) {
        kutu("Bakılamadı","<p>Kurulu sürüm doğrulanamadı. Yeniden dene.</p>",yine+kapat); return;
      }
      kutu("Yeni sürüme bakılıyor…", `<p>Kurulu sürüm ${ben.ad}</p>`, kapat);
      const s = await sonSurum(); if ($("modal").classList.contains("gizli")) return; if (!s) { kutu("Bakılamadı", `<p>Sürüm bilgisine ulaşılamadı. İnternetini kontrol edip yeniden dene.</p>`, yine+kapat); return; }
      if (s.kod <= ben.kod) { kutu("Sürümün güncel", `<p>World of Empires ${ben.ad} kurulu, daha yenisi yok.</p>`, kapat); return; }
      await kur(s);
    } finally { mesgul = false; }
  }
  async function kur(s){
    kutu(`${s.ad} indiriliyor`, `<div class="cubuk"><i id="gnBar" style="width:0%"></i></div><p id="gnYaz">Başlıyor…</p><p>Karakterlerin ve ilerlemen yerinde kalır.</p>`, `<button class="btn koyu" data-a="guncelleDur">Vazgeç</button>`);
    const z = setInterval(async ()=>{ try { const d = await yerli("durum"), b = d.boyut||s.boyut||0; if ($("gnBar") && b) { $("gnBar").style.width = Math.min(100, d.indi/b*100)+"%"; $("gnYaz").textContent = "%"+Math.min(100,Math.floor(d.indi/b*100))+" · "+mb(d.indi)+" / "+mb(b); } } catch(e) {} }, 300);
    try { const r = await yerli("kur", {url:s.url, sha256:s.sha256});
      if ($("modal").classList.contains("gizli")) return;
      const izin = r && r.durum==="izin";
      kutu(`${s.ad} indi`, izin ? '<p>İndirme tamam (%100). Android ayarlarında <b>Bu kaynaktan izin ver</b> seçeneğini aç ve geri dön. Kurulum ekranı kendiliğinden açılır.</p><p>Karakterlerin ve ilerlemen yerinde kalır.</p>' : `<p>İndirme tamam (%100). Android kurulum ekranında <b>Güncelle</b>'ye bas.</p><p>Karakterlerin ve ilerlemen yerinde kalır.</p>`, `<button class="btn" data-a="guncelleAc">Kurulum ekranını aç</button>`+kapat);
    } catch(e) { const h = e.code||e.message; if (h==="VAZGEC") return; kutu("Güncellenemedi", `<p>${HATA[h]||HATA.INDIRME}</p>`, yine+kapat); }
    finally { clearInterval(z); }
  }
  return {bak, dur:()=>{ UI.modalKapat(); yerli("vazgec").catch(()=>{}); }, ac:()=>yerli("ac").catch(e=>kutu("Güncellenemedi", `<p>${HATA[e.code||e.message]||HATA.KURMA}</p>`, yine+kapat)), sonSurum};
})();
