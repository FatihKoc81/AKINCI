# Çağlar test sürümü

Bu dal mevcut Cihan sunucusunu değiştirmez. Proje kökünde Python 3.12 ile çalıştırın.

```
python -m pip install -r sunucu/cephe/requirements.txt
python sunucu/cephe/server.py
```

Tarayıcıda http://127.0.0.1:8765 açılır. Ortak cephe WebSocket üzerinden /cephe/0 … /cephe/7 uçlarına bağlanır. TLS sağlayan bir ters vekil arkasında HOST=0.0.0.0 ve PORT kullanılabilir. APK bağlantısı için HTTPS kök adresi girilir. Yalnızca www dizinini statik sunun. Sunucu tek süreçtir. SQLite dosyası DB_PATH ile www dışındaki kalıcı bir dizine yönlendirilmelidir. Ücretsiz geçici disk yeniden dağıtımda sıfırlanabilir.

Sekiz dünyada birbirinden bağımsız, saat başında yenilenen üç taraflı nüfuz yarışı vardır. Nüfuzdaki beraberlik puan getirmez. Her beş saniyede zirvedeki ülke bölge başına bir puan alır. Takım ve emir süresi tarayıcı kimliğine bağlıdır. Hesap doğrulama, çoklu hesap önleme, kalıcı sezon arşivi ve gerçek cihaz ölçümü tamamlanmadan ödüllü yarışma açılmamalıdır. Tek oyunculu seferler çevrim içi puan kazandırmaz.

## Denemeler

Her ağ testi için boş, geçici DB_PATH ile yeni bir yerel sunucu başlatın. Üretimde çalıştırmayın. Yük testi tek dünyada 3000 bağlantı ve birer emir kullanır. İstemci ve sunucu dosya tanıtıcı limitlerini buna göre seçin.

```
node sunucu/cephe/sefer.cjs
python sunucu/cephe/check.py
python sunucu/cephe/load_test.py
```

Yerel ölçümlerde 3000 istemci ortak sonucu iki ayrı koşuda 0,60 ve 1,70 saniyede aldı. Bu kısa test internet kapasitesi veya 3000 kişilik gerçek zamanlı 3B savaş ölçümü değildir. Sefer testi gerçek motoru çalıştırır, kayıt kontrollerinde zafer geri çağrısını taklit eder.


## 2.0.1 • Sunucu seçimi

Her tarih için S001–S1000 aynı süreçte çalışan, ayrı harita ve puanları olan mantıksal sunuculardır. Dünya anahtarı tarih dizini + 8 × (sunucu numarası − 1) olduğundan eski haritalar S001'de kalır. Eski bağlantılar birlik üyesi olarak oynar. Yeni istemci lobby=true gönderir, onarlı sayfalarda komutan durumunu ve önerilen sunucuyu görür. server=0 ilk uygun yere otomatik giriş, soldier=true aynı tarafta komutanlık almadan giriş sağlar.

SQLite benzersizlik kuralları her tarih ve saatlik turda cihaz başına bir komutan, sunucu ve ülke başına bir oyuncu komutan tanımlar. Kimlik yerel depolamaya bağlıdır. Saat başında haklar yenilenir. Aynı turda bağlantısı kopan oyuncunun yeri saklanır. 1000 mantıksal sunucu kapasite garantisi değildir.

Boş veritabanıyla ayrı çalıştırın  
`python sunucu/cephe/slots.py`
