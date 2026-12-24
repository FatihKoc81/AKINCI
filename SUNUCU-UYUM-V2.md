# World of Empires 1.8.1 — sunucu uyumu V2, yayımlanmadı

Bu ayrı, test amaçlı sunucu adayıdır. İmzalanmış Play AAB 28/1.8.1 ve tüm
oyun dosyaları aynen kalır. Canlı Worker veya veri tabanı değişmedi.

- Hesap sahibinin doğrulanmış isteği hesabı geçici kilitler. Aynı takma adı
  kullanan başka bir oyuncunun kaydının adı metin eşleşmesiyle silinmez.
  Kesin oyuncu kimliği ve sahiplik etiketi bulunan bağlantılar doğrudan
  temizlenir. Belirsiz eski kayıtlar, içerik kopyalanmadan, yalnız dünya,
  sabit opak işaretçi ve SHA-256 özetiyle atıf kuyruğuna alınır. HTTP 409
  bekleme anlamına gelir, silme tamamlandı anlamına gelmez. Kesin olmayan
  atıf için yönetici araştırması gerekir. Yanlış kişiye ait kayıt korunur.
- Yalnız doğrulanmış bekleyen istekleri bitiren yetkili inceleme: HTTPS
  /moderasyon, sunucuda **MODERATION_TOKEN** adlı 32+ karakter rastgele
  şifreli Worker Secret. Anahtar depoda, URL'de, günlükte, sohbette veya
  yerel depolamada tutulmaz. Token kurulmadan inceleme API'leri kapalıdır.
  Yöneticinin kendi tarayıcısında yalnız ilgili kaydı açması gerekir.
  Kaynağı belirsizse karar vermeyip beklet, doğrulanmış başka oyuncu
  kaydını koru; yalnız doğrulanmış ilgili içeriği anonimleştir. Bildirime
  konu kesin işaretçiyi veya hesabı inceleyip gerekçeli çöz; diğer kayıtları
  değiştirme. Her gün sırayı kontrol et ve destek üzerinden gelen doğrulanmış
  hesap silme taleplerini geciktirmeden tamamla. Kayıp anahtarlar için
  sahiplik doğrulaması şart, e-postayla oyun anahtarı isteme.
- Anonim ve girişli sıralamalar yasaklı/kilitli hesapları göstermiyor.
  Eski /api uçları için güvenlik kontrolü yeni Worker sarmalayıcısındadır;
  gerçek canlı eski.js dosyasını yeniden derleyip değiştirmeyin.
- Eklenen bir tek inceleme tablosu dahil toplam 6 yeni tablo yalnız
  CREATE TABLE IF NOT EXISTS. Önce canlı sürümün ve D1 dönüş yerinin
  doğrulanması gerekir; SQL veya Durable Object kaynakları burada
  değişmemiştir. Sürüm geri alınması D1/DO verisini geri almaz.
- Yerel test: `bash sunucu/derle.sh`; `test/uyum-sunucu-v2.mjs`
  Miniflare/Cloudflare Wrangler 4.177.0 ile sadece sentetik yerel D1/DO,
  sahte DB kimliği ve token kullanır. Cloudflare hesabına bağlanmaz.
  Ayrı doğrulama: sahte aynı adlı iki oyuncunun geçmişi korunuyor,
  bilinmeyen atıf bekliyor; kimlik hırsızlığı, yetkisiz moderasyon,
  yanlış özet ve anonim sıralamada yasaklı hesabın görünmesi engelleniyor.
  Canlı kod eşleşmesi doğrulanmadan bu adayı deploy ETME.
- Aktif sürüm fc545800 API ile yüklenmiş, worker.js ve eski.js minified
  dosyalarının gözlenen SHA-256 özetleri yerel GitHub kaynaklarından
  yeniden üretilen çıktılarla eşleşmiyor. Önce resmî dashboard dosya
  indirmesi veya yalnız ilgili Worker'a kapsamlı Content Read-Only API
  üzerinden mevcut iki modülü edin ve hash eşleşmesini doğrula. Canlı
  eski.js korunmalıdır. Bu test adayı gerçek canlı sürümün üzerine
  uygulanmış kesin ham kod değildir.
