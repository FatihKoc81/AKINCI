# AKINCI — Fetih • Taht • Darbe

Çevrim içi, uzun soluklu Osmanlı fetih, saltanat ve savaş oyunu (Android, Türkçe).

## Oyun
- **Cihan:** Açılışta dünya haritası. 1300, 1451 ya da 1520 yılında 172 vilayet ve 80'den fazla devletten biri seçilir; o devletin hükümdarı, hanedanı, komutanı ya da askeri olunur veya yeni karakter oluşturulur. On sunucunun her biri ayrı dünyadır: birindeki fetih, evlilik ya da ölüm diğerlerini etkilemez. Bu sürümde on sunucu da cihazda, tek kişilik çalışır.
- **Saltanat kuralları:** Divan atamaları, azil, sancak, kelle fermanı, entrika, siyasi evlilik, veraset, taht kavgası, darbe, bağımsızlık, vilayet fethi, vakayiname ve mektuplar.
- **Savaş:** 3 yollu canlı kart savaşı. Enerjiyle birlik kartı (Solak, Yeniçeri, Akıncı Okçu, Deli, Şahi Topu, Börü Akıncıları) ve güç kartı (Sancak Emri, Mehter Hücumu, Ok Yağmuru, Hükümdar Buyruğu) oynanır. Kahraman kartı bütün savaşa özel yetenek verir. Kuşatma ve meydan savaşları 3D sahnede (three.js) oynanır; ayarlardan kapatılabilir.
- **Sefer haritası:** Koyunhisar'dan Preveze'ye 12 aşama, yıldızlar ve kahraman ödülleri.
- **Başkent:** Kışla, Saray, Atölye, Karargâh, Hazine, Akademi geliştirmeleri.
- **Kartlar, Kahramanlar, Deste, Pazar (oyun içi altın/elmas), Görevler, Etkinlik, Sıralama.** Gerçek parayla satın alma yoktur.

## Teknik
- `www/` Capacitor web uygulaması; `js/mantik.js` dünya mantığı hem istemcide (tek kişilik dünya) hem sunucuda çalışır.
- `sunucu/` Cloudflare Worker + D1 (`derle.sh` → `worker.js`).
- Bu deponun derlemesi varsayılan olarak çevrimdışıdır; tek kişilik oyun çalışır. Çevrim içi oyun için yalnızca kendi HTTPS Worker sunucunuzun kök adresini `www/index.html` içindeki `akinci-sunucu` meta alanına girin. API anahtarlarını, veritabanı bağlantı bilgilerini, parolaları veya açık (şifresiz) imzalama dosyalarını istemciye ya da depoya koymayın. Tek istisna, aşağıdaki şifreli yükleme anahtarıdır.
- **İmzasız Android paketi** iş akışları API 36 için imzasız APK ve AAB üretir; içlerinde anahtar olmadığı denetlenir.
- **Play yükleme anahtarı:** *Yükleme anahtarını üret (bir kez)* iş akışı AKINCI'ya özel anahtarı üretir ve depoya yalnız şifreli `release.keystore.enc` dosyasını koyar. Parola yalnız `KEYSTORE_PASS` depo gizli değerindedir; dosyaya, günlüğe ya da çıktıya yazılmaz. Açık anahtar hiçbir zaman depoya ya da çıktılara girmez. Deneme APK'larının test anahtarı ayrıdır ve bu depoya girmez.
- **Play için imzalı AAB** iş akışı elle çalışır, AAB'yi bu anahtarla imzalayıp taslak sürüme koyar; Play Console'a bir şey yüklemez.
- İki imza iş akışı da depo özel (private) değilse, `KEYSTORE_PASS` boşsa ya da `main` dışında çalıştırılırsa durur; anahtar bir kez üretildiyse yenisi üretilmez.
