# World of Empires (AKINCI) — Fetih • Taht • Darbe

Çevrim içi, uzun soluklu Osmanlı fetih, saltanat ve savaş oyunu (Android, Türkçe).

## Oyun
- **Cihan:** Açılışta dünya haritası. 1300, 1451 ya da 1520 yılında 172 vilayet ve 80'den fazla devletten biri seçilir; o devletin hükümdarı, hanedanı, komutanı ya da askeri olunur veya yeni karakter oluşturulur. On sunucunun her biri ayrı dünyadır: birindeki fetih, evlilik ya da ölüm diğerlerini etkilemez. On dünya çevrim içidir: gerçek oyuncular aynı haritada başka karakterleri oynar. Aynı dünyalar internetsiz, tek kişilik de oynanabilir.
- **Birlik ve rütbe:** Hükümdar olmayan karakterin ana ekranı birliğidir: komutanının emri, emir zinciri, yakınındakiler, rakibi ve terfi şartları. Yetkiler rütbeye bağlıdır (`yetki()`, `mantik.js`): sefere yalnız hükümdar karar verir, sancak sahibi ve vezirler sefer teklif eder, ağalar akın açar, er komutanının emriyle savaşır. Aynı kuralları çevrim içinde sunucu denetler.
- **Saltanat kuralları:** Divan atamaları, azil, sancak, kelle fermanı, entrika, siyasi evlilik, veraset, taht kavgası, darbe, bağımsızlık, vilayet fethi, vakayiname ve mektuplar.
- **Savaş:** 3 yollu canlı kart savaşı. Enerjiyle birlik kartı (Solak, Yeniçeri, Akıncı Okçu, Deli, Şahi Topu, Hassa Süvarisi) ve güç kartı (Sancak Emri, Mehter Hücumu, Ok ve Tüfek, Ağır Silah)  oynanır. Kahraman kartı bütün savaşa özel yetenek verir. Kuşatma ve meydan savaşları 3D sahnede (three.js) oynanır; ayarlardan kapatılabilir.
- **Sefer haritası:** Koyunhisar'dan Preveze'ye 12 aşama, yıldızlar ve kahraman ödülleri.
- **Başkent:** Kışla, Saray, Atölye, Karargâh, Hazine, Akademi geliştirmeleri.
- **Kartlar, Kahramanlar, Deste, Pazar (oyun içi altın/elmas), Görevler, Etkinlik, Sıralama.** Gerçek parayla satın alma yoktur.

## Teknik
- `www/` Capacitor web uygulaması; `js/mantik.js` dünya mantığı hem istemcide (tek kişilik dünya) hem sunucuda çalışır.
- `www/js/motor.js` savaş motoru: aynı tohum ve hamleler her yerde aynı sonucu verir; çevrim içi savaşın sonucunu sunucu hamleleri yeniden oynatarak kendisi bulur.
- `sunucu/` Cloudflare Worker (`derle.sh` → `worker.js`, `eski.js`): `dunya.js` on dünyayı ayrı ayrı Durable Object içinde tutar, hesap ve sıralama D1'dedir (`sema.sql`). `worker-govde.js` eski üç dünyanın kodudur. Denemeler: `test/motor.js`, `test/cevrim.js`, `test/yuk.js` (sunucu yerelde `wrangler dev` ile açılır).
- Çevrim içi sunucunun kök adresi `www/index.html` içindeki `akinci-sunucu` alanındadır; boş bırakılırsa oyun yalnız tek kişilik çalışır. API anahtarlarını, veritabanı bağlantı bilgilerini veya özel imzalama dosyalarını istemciye ya da depoya koymayın.
- `akinci-yedek` alanı aynı sunucunun ikinci adresidir: ağ ilk adresi açmıyorsa oyun, yanıt verenin bu oyunun sunucusu olduğunu görünce ona geçer.
- **İmzasız Android paketi** iş akışı elle çalıştırıldığında API 36 için bir AAB üretir. Play'e yüklenebilir bir imzalı paket veya otomatik yayımlanan APK üretmez. Yayın imzası bu depodan ayrı yönetilmelidir.
- Harita (`www/js/harita.js`): kıyılar Natural Earth verisidir (kamu malı, `world-atlas` paketi); `araclar/kiyi.js` kurulumda `www/vendor/kiyi.bin` üretir. Vilayet sınırları `img/cihan_sinir.json`, dokunma ızgarası `img/cihan_vilayet.png`, kabartma `img/cihan.jpg` ve `img/zemin/`. Yazı tipleri Alegreya ve Alegreya Sans (SIL OFL 1.1, lisansları `www/vendor/yazi/` içinde).
- Android ekleri: `araclar/android-ek.sh` simgeleri, açılış ekranını ve arka plana geçince bütün sesi durduran `MainActivity`'yi yerleştirir.
- Zaman: çevrim içi dünyalarda bir gerçek gün 3 oyun yılıdır (`YAVAS`, `sunucu/dunya.js`), emir hakkı 10 dakikada bir dolar; tek kişilikte 10 dakika bir oyun ayıdır.
- Test APK'sı: `imzasiz-apk.yml` her zaman ayrı test uygulamasını derler (`com.fatihkoc.akinci.test`, "World of Empires Test"); Play sürümünün yanına kurulur. AAB `com.fatihkoc.akinci` kimliğiyle kalır.
