# Üçüncü taraf bileşenler ve görseller
| Bileşen | Kaynak | Lisans | Kullanım |
|---|---|---|---|
| three.js 0.169.0 | npm `three` | MIT (`www/vendor/three-LICENSE.txt` olarak pakete girer) | 3D savaş çizimi |
| Alegreya yazı tipi | npm `@fontsource/alegreya` (Juan Pablo del Peral, Huerta Tipográfica) | SIL OFL 1.1 (`www/vendor/yazi/Alegreya-OFL.txt` olarak pakete girer) | Başlık, buton ve harita yazıları |
| Arayüz çerçeveleri ve simgeler (`www/img/ui/`) | Oyuna özel çizim | Özgün | Buton, pano, madalyon ve kabartma simgeler; hepsi betikle çizildi |
| Capacitor 6/8 | npm `@capacitor/*` | MIT | Android kabuğu |
| Natural Earth | naturalearthdata.com | Kamu malı | Harita kıyıları |
| Dünya haritası (cihan.jpg, cihan_vilayet.png) | Oyuna özel çizim | Özgün | Kıyı, dağ ve nehir noktaları elle yazıldı, araziyi betik çizdi; dış harita verisi yok |
| Güç kartı resimleri (`g_tufek`, `g_makineli`, `g_tank`, `g_fuze`, `g_mehter`) | Oyuna özel çizim | Özgün | Oyunun kendi 3D modellerinden `araclar/kart/` betikleriyle ışık izlenerek çizildi; arkadaki gökyüzü depo sahibinin sahne görsellerinden |
| `g_ok`, `g_top`, `g_mancinik`, `g_sancak`, `u_deli`, `u_boru` | Depo sahibinin sahne görsellerinden kesit | Depo sahibi | Kart resimleri |
| Yüz çizimleri (yuz.js) | Oyuna özel çizim | Özgün | Portresi olmayan kişiler |

3D asker, at, top, çadır, kale ve bayrak modelleri `www/js/3d/` içinde kodla üretilir; dışarıdan model alınmamıştır. `www/img/3d/` dokuları depo sahibinin Canva'da ürettiği görsellerden ve kodla üretilen desenlerden yapılmıştır.
