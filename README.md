# AKINCI — Fetih • Taht • Darbe

Çevrim içi, uzun soluklu Osmanlı fetih, saltanat ve savaş oyunu (Android, Türkçe).

## Oyun
- **Saltanat (çevrim içi):** Kuruluş (1299), Fetih (1451) ve Muhteşem Yüzyıl (1520) sunucuları. Her tarihî karakteri bir sunucuda yalnız bir oyuncu oynar. 10 dakikada bir oyun ayı geçer. Divan atamaları, azil, sancak, kelle fermanı, entrika, himaye, siyasi evlilik ve ittifak, doğan şehzadeler, veraset, taht kavgası ve isyan, harita üzerinde vilayet fethi, vakayiname ve mektuplar.
- **Savaş:** 3 yollu canlı kart savaşı. Enerjiyle birlik kartı (Solak, Yeniçeri, Akıncı Okçu, Deli, Şahi Topu, Börü Akıncıları) ve güç kartı (Sancak Emri, Mehter Hücumu, Ok Yağmuru, Hükümdar Buyruğu) oynanır. Kahraman kartı bütün savaşa özel yetenek verir.
- **Sefer haritası:** Koyunhisar'dan Preveze'ye 12 aşama, yıldızlar ve kahraman ödülleri.
- **Başkent:** Kışla, Saray, Atölye, Karargâh, Hazine, Akademi geliştirmeleri.
- **Kartlar, Kahramanlar, Deste, Pazar (oyun içi altın/elmas), Görevler, Etkinlik, Sıralama.** Gerçek parayla satın alma yoktur.

## Teknik
- `www/` Capacitor web uygulaması; `js/mantik.js` dünya mantığı hem istemcide (tek kişilik dünya) hem sunucuda çalışır.
- `sunucu/` Cloudflare Worker + D1 (`derle.sh` → `worker.js`).
- Bu deponun derlemesi varsayılan olarak çevrimdışıdır; tek kişilik oyun çalışır. Çevrim içi oyun için yalnızca kendi HTTPS Worker sunucunuzun kök adresini `www/index.html` içindeki `akinci-sunucu` meta alanına girin. API anahtarlarını, veritabanı bağlantı bilgilerini veya özel imzalama dosyalarını istemciye ya da depoya koymayın.
- **İmzasız Android paketi** iş akışı elle çalıştırıldığında API 36 için bir AAB üretir. Play'e yüklenebilir bir imzalı paket veya otomatik yayımlanan APK üretmez. Yayın imzası bu depodan ayrı yönetilmelidir.
