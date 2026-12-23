/* CİHAN — bütün dünya: vilayetler, devletler, çağlar ve on sunucu.
   Sunucu (Worker) ile istemci ortak kullanır; mantik.js'ten sonra yüklenir. */
(function(kok){
"use strict";
const M = kok.Mantik;
// kod | ad | boylam | enlem | gelir | kale | kıyı
const VILAYET = `
istanbul|İstanbul|28.8|41.2|30|12|1
bursa|Bursa|28.2|39.8|13|5|1
sogut|Söğüt|30.6|40.3|7|3|0
kutahya|Kütahya|30.2|38.7|10|5|0
aydin|Aydın|28.0|37.5|11|4|1
karaman|Karaman|33.0|37.4|11|6|0
ankara|Ankara|32.9|39.7|9|5|0
kastamonu|Kastamonu|33.8|41.4|9|4|1
sivas|Sivas|36.6|39.7|10|5|0
trabzon|Trabzon|39.5|40.8|12|8|1
erzurum|Erzurum|41.6|39.7|10|6|0
diyarbakir|Diyarbakır|40.6|37.7|10|7|0
kibris|Kıbrıs|33.1|35.0|11|6|1
rodos|Rodos|28.0|36.2|7|9|1
girit|Girit|24.9|35.2|9|6|1
edirne|Edirne|26.4|41.8|14|6|0
selanik|Selanik|22.9|40.7|13|6|1
mora|Mora|22.3|37.4|9|6|1
tirnova|Tırnova|25.4|43.2|10|5|0
uskup|Üsküp|21.4|42.8|10|5|0
kruya|Kruya|19.7|41.0|7|8|1
belgrad|Belgrad|20.4|44.7|11|8|0
bogdan|Boğdan|27.6|47.0|8|4|0
eflak|Eflak|25.4|45.0|9|4|0
erdel|Erdel|23.6|46.8|10|5|0
budin|Budin|19.1|47.4|16|7|0
bosna|Bosna|17.4|44.2|8|5|0
venedik|Venedik|12.2|45.6|26|9|1
cenova|Cenova|8.8|44.6|22|8|1
floransa|Floransa|11.2|43.6|20|6|0
roma|Roma|12.5|42.0|18|9|1
napoli|Napoli|15.2|40.9|15|6|1
sicilya|Sicilya|14.1|37.5|14|6|1
paris|Paris|2.3|48.8|30|9|0
burgonya|Burgonya|5.0|46.7|15|6|0
tuluz|Tuluz|1.6|43.7|13|6|0
bordo|Bordo|-0.6|45.0|12|5|1
flandre|Flandre|4.0|51.1|24|6|1
londra|Londra|-0.4|51.6|24|9|1
york|York|-1.6|54.0|12|6|1
galler|Galler|-3.6|52.4|7|6|1
iskocya|Edinburg|-3.8|56.4|8|7|1
irlanda|Dublin|-7.4|53.2|7|4|1
toledo|Toledo|-3.9|40.0|14|7|0
leon|Leon|-5.8|42.6|10|5|1
sevilya|Sevilya|-5.9|37.7|15|7|1
girnata|Gırnata|-3.3|37.1|13|9|1
zaragoza|Zaragoza|-0.9|41.7|11|5|0
barselona|Barselona|1.9|41.6|15|7|1
valensiya|Valensiya|-0.6|39.4|11|5|1
lizbon|Lizbon|-8.7|39.0|14|7|1
viyana|Viyana|15.8|48.1|15|8|0
munih|Münih|11.6|48.2|13|6|0
ren|Köln|7.4|50.7|17|7|0
saksonya|Saksonya|12.0|51.4|13|6|0
lubek|Lübek|10.4|53.6|17|6|1
prag|Prag|14.5|50.0|18|8|0
danimarka|Kopenhag|10.4|55.9|12|6|1
norvec|Bergen|7.4|60.6|8|5|1
isvec|Stokholm|16.6|59.6|9|6|1
finlandiya|Turku|24.2|61.6|5|3|1
krakov|Krakov|20.2|50.2|13|7|0
poznan|Poznan|17.2|52.4|10|5|0
prusya|Marienburg|20.4|54.0|11|9|1
riga|Riga|25.2|57.0|9|7|1
vilnius|Vilnius|25.4|54.7|8|6|0
halic|Lviv|24.4|49.7|10|5|0
kiyev|Kiyev|30.6|50.3|9|4|0
smolensk|Smolensk|32.2|54.6|7|5|0
moskova|Moskova|37.8|55.7|10|6|0
novgorod|Novgorod|31.6|58.6|14|7|0
kazan|Kazan|49.4|55.4|9|5|0
saray|Saray|46.4|48.2|15|4|0
kirim|Kırım|34.6|45.4|11|5|1
azak|Azak|39.8|46.9|8|4|1
tiflis|Tiflis|44.2|42.0|10|6|0
sibir|Sibir|68.0|58.4|5|2|0
kipcak|Kıpçak Bozkırı|62.0|49.6|5|2|0
urgenc|Ürgenç|59.8|42.0|11|5|0
tebriz|Tebriz|46.8|38.0|18|7|0
bagdat|Bağdat|44.2|33.4|18|7|0
isfahan|İsfahan|51.6|32.9|14|6|0
siraz|Şiraz|53.0|29.6|12|5|0
nisabur|Nişabur|58.6|36.3|12|5|0
herat|Herat|62.2|34.2|11|7|0
halep|Halep|37.3|36.0|15|7|0
sam|Şam|36.6|33.5|16|7|0
kudus|Kudüs|35.1|31.6|10|6|1
kahire|Kahire|31.2|30.1|30|9|1
asvan|Asvan|32.7|24.6|9|4|0
medine|Medine|39.6|24.7|7|4|0
mekke|Mekke|40.4|21.4|12|5|1
aden|Yemen|44.8|14.6|14|6|1
maskat|Maskat|57.8|22.8|8|5|1
hurmuz|Hürmüz|56.4|27.3|14|5|1
tunus|Tunus|9.8|35.9|13|7|1
trablus|Trablusgarp|13.8|31.9|8|5|1
binGazi|Bingazi|21.2|31.4|6|3|1
tilimsan|Tilimsan|-1.0|34.9|10|6|1
cezayir|Cezayir|4.0|35.9|9|6|1
fes|Fes|-5.0|33.8|13|7|1
marakes|Marakeş|-7.9|31.3|11|6|1
timbuktu|Timbuktu|-3.2|17.0|18|4|0
niani|Niani|-9.2|11.9|17|4|0
gao|Gao|0.6|15.4|12|4|0
kano|Kano|8.4|12.0|10|5|0
bornu|Bornu|14.2|13.2|10|4|0
benin|Benin|5.8|6.7|11|5|1
nubya|Dongola|30.8|18.4|7|4|0
habes|Habeş|38.6|11.6|11|7|0
zeyla|Zeyla|43.0|9.8|8|4|1
mogadisu|Mogadişu|45.0|2.6|9|4|1
kilva|Kilva|38.4|-8.6|12|4|1
zimbabve|Büyük Zimbabve|30.8|-20.0|13|6|0
kongo|Kongo|14.8|-6.2|8|3|1
semerkant|Semerkant|67.0|39.8|18|7|0
kasgar|Kaşgar|76.2|39.4|9|4|0
almalik|Almalık|80.4|44.2|7|3|0
kabil|Kabil|68.8|34.4|9|6|0
delhi|Delhi|77.2|28.6|26|9|0
lahor|Lahor|73.6|31.6|16|7|0
sind|Sind|68.6|26.0|10|5|1
gucerat|Gucerat|72.2|22.9|19|6|1
bengal|Bengal|89.0|24.0|20|5|1
bihar|Bihar|84.8|25.6|13|5|0
dekkan|Dekkan|75.6|19.4|16|8|0
varangal|Varangal|80.0|17.9|13|7|0
hampi|Hampi|76.2|14.6|15|7|0
madurai|Madurai|78.2|10.0|14|5|1
seylan|Seylan|80.8|7.4|9|5|1
lhasa|Lhasa|91.0|29.8|7|5|0
hanbalik|Hanbalık|116.2|40.0|30|11|0
kayfeng|Kayfeng|114.0|34.6|22|7|0
hangcu|Hangçu|119.4|30.0|30|7|1
kanton|Kanton|113.0|23.9|20|6|1
sicuan|Siçuan|104.0|30.6|15|6|0
yunnan|Yunnan|101.8|25.0|9|5|0
gansu|Gansu|102.0|37.6|9|5|0
karakurum|Karakurum|102.8|47.2|8|3|0
altay|Altay|90.0|48.0|5|2|0
mancurya|Mançurya|125.6|44.6|8|4|0
kore|Kaesong|127.2|37.2|15|7|1
kyoto|Kyoto|135.4|35.0|18|7|1
kamakura|Kamakura|139.8|36.4|16|7|1
kyusu|Kyuşu|130.8|32.6|11|5|1
hanoy|Hanoy|105.6|20.9|14|7|1
campa|Çampa|108.6|14.0|9|5|1
angkor|Angkor|103.8|13.2|15|7|0
sukotay|Sukotay|99.8|16.6|11|5|0
pagan|Pagan|95.2|21.2|11|5|0
malaka|Malaka|102.2|2.8|12|4|1
pasay|Pasay|97.0|4.2|10|3|1
cava|Cava|112.0|-7.4|18|6|1
borneo|Brunei|114.4|3.8|7|3|1
filipin|Tondo|121.0|15.2|7|3|1
meksika|Meksika Vadisi|-98.9|19.4|20|7|0
tarasko|Miçoakan|-102.6|20.0|9|5|1
oaksaka|Oahaka|-95.8|17.0|10|4|1
maya|Mayapan|-89.0|20.2|11|5|1
kahokya|Kahokya|-90.0|38.6|7|3|0
pueblo|Pueblo|-108.0|35.6|5|3|0
irokua|İrokua Yurdu|-76.4|43.0|5|3|0
kusko|Kusko|-72.0|-13.6|14|7|0
cimu|Çan Çan|-78.6|-7.6|13|7|1
kito|Kito|-78.6|-0.8|8|4|0
titikaka|Titikaka|-68.8|-17.0|8|4|0
muiska|Bogota|-73.6|5.0|9|4|0
tupi|Tupi Yurdu|-41.0|-14.0|5|2|1
guarani|Guarani Yurdu|-56.0|-25.4|5|2|0
mapuce|Mapuçe Yurdu|-72.2|-38.4|5|4|1
arnhem|Arnhem|133.6|-13.6|4|2|1
aotearoa|Aotearoa|175.6|-38.4|4|2|1`.trim().split("\n").map(s=>s.split("|"));

// kod | ad | renk | din | unvan | kültür
const DEVLET = `
osmanli|Osmanlı|#c0262d|m|Sultan|turk
bizans|Bizans|#7a3fa8|h|İmparator|rum
germiyan|Germiyanoğulları|#a0784a|m|Bey|turk
menteseogullari|Menteşeoğulları|#3f8f7a|m|Bey|turk
karaman|Karamanoğulları|#2e7d4f|m|Bey|turk
candar|Candaroğulları|#6a8a3a|m|Bey|turk
ilhanli|İlhanlı|#3a5fa8|m|Han|mogol
trabzon|Trabzon Rum|#9a5fc0|h|İmparator|rum
akkoyunlu|Akkoyunlu|#d8d0b8|m|Bey|turk
karakoyunlu|Karakoyunlu|#44444c|m|Bey|turk
safevi|Safevî|#1f9a8a|m|Şah|fars
timurlu|Timurlular|#3f76c0|m|Mirza|turk
memluk|Memlük|#cf9a2a|m|Sultan|arap
kibris|Kıbrıs Krallığı|#5a7fbf|h|Kral|frank
rodos|Rodos Şövalyeleri|#c9c9d2|h|Üstat|frank
bulgar|Bulgar Çarlığı|#4f8f3a|h|Çar|slav
sirp|Sırp Krallığı|#3a6fb0|h|Kral|slav
bosna|Bosna|#b5822f|h|Kral|slav
eflak|Eflak|#b08a2a|h|Voyvoda|slav
bogdan|Boğdan|#a65a2a|h|Voyvoda|slav
arnavut|Arnavutluk|#8f1f2a|h|Bey|slav
macar|Macar Krallığı|#5b8a2a|h|Kral|slav
venedik|Venedik|#2f6fae|h|Doç|latin
ceneviz|Ceneviz|#c06a6a|h|Doç|latin
floransa|Floransa|#a8437a|h|Gonfalonyer|latin
papalik|Papalık|#e0c860|h|Papa|latin
napoli|Napoli Krallığı|#4a90b0|h|Kral|latin
sicilya|Sicilya Krallığı|#d08a3a|h|Kral|latin
fransa|Fransa|#2f4fb8|h|Kral|frank
burgonya|Burgonya|#8a2f4a|h|Dük|frank
ingiltere|İngiltere|#b8303a|h|Kral|ingiliz
iskocya|İskoçya|#3f7fc8|h|Kral|ingiliz
irlanda|İrlanda Beyleri|#2f9a4f|h|Kral|ingiliz
kastilya|Kastilya|#c8a030|h|Kral|iber
aragon|Aragon|#d06a2a|h|Kral|iber
ispanya|İspanya|#d0a020|h|Kral|iber
portekiz|Portekiz|#2f8a5a|h|Kral|iber
girnata|Gırnata Emirliği|#2aa06a|m|Emir|arap
kutsalroma|Kutsal Roma|#8a8a9a|h|İmparator|alman
bohemya|Bohemya|#a04a8a|h|Kral|slav
hansa|Hansa Birliği|#c0504a|h|Bürgermeister|alman
danimarka|Danimarka|#c03a50|h|Kral|nord
norvec|Norveç|#3a5f8f|h|Kral|nord
isvec|İsveç|#3a7fc0|h|Kral|nord
polonya|Polonya|#d05a78|h|Kral|slav
toton|Töton Şövalyeleri|#6a6a78|h|Üstat|alman
litvanya|Litvanya|#8f5a2f|h|Grandük|slav
galicya|Galiçya|#5a8fb0|h|Kral|slav
moskova|Moskova|#2f7a3f|h|Knez|slav
novgorod|Novgorod|#4f9fb8|h|Posadnik|slav
altinordu|Altın Orda|#d4a017|m|Han|mogol
kirimhan|Kırım Hanlığı|#2a9dc0|m|Han|turk
kazanhan|Kazan Hanlığı|#3f9f6f|m|Han|turk
sibirhan|Sibir Hanlığı|#6f8fa8|m|Han|turk
ozbek|Özbek Hanlığı|#4fa89a|m|Han|turk
gurcistan|Gürcistan|#b04a5a|h|Kral|slav
mekke|Mekke Şerifliği|#4f9f4f|m|Şerif|arap
resuli|Yemen Resulîleri|#a84f3a|m|Sultan|arap
hurmuz|Hürmüz|#4a8fa0|m|Emir|arap
hafsi|Hafsîler|#7fa03a|m|Halife|arap
zeyyani|Zeyyânîler|#a0803a|m|Emir|arap
merini|Merînîler|#3f8f4f|m|Emir|arap
cezayir|Cezayir Reisleri|#a83a2f|m|Reis|turk
mali|Mali İmparatorluğu|#d0902a|m|Mansa|afrika
songay|Songay|#9f6f2a|m|Sonni|afrika
kano|Hausa Kano|#6f8f3a|m|Sarki|afrika
bornu|Kanem-Bornu|#8f4f7a|m|Mai|afrika
benin|Benin|#b0452a|h|Oba|afrika
makurya|Makurya|#5f7fa8|h|Kral|afrika
habes|Habeş İmparatorluğu|#2f8f3a|h|Negus|afrika
adal|Adal|#4aa08a|m|Sultan|arap
mogadisu|Mogadişu|#5a9fd0|m|Sultan|arap
kilva|Kilva|#c07a4a|m|Sultan|arap
zimbabve|Büyük Zimbabve|#a07040|h|Mambo|afrika
kongo|Kongo|#7a5fb0|h|Mani|afrika
cagatay|Çağatay Hanlığı|#5f8fd0|m|Han|mogol
delhi|Delhi Sultanlığı|#3f7f3f|m|Sultan|turk
babur|Babür Devleti|#2f9a7a|m|Padişah|turk
gucerat|Gucerat Sultanlığı|#c08f4a|m|Sultan|turk
bengal|Bengal Sultanlığı|#5fa03f|m|Sultan|turk
behmeni|Behmenîler|#7f9f4a|m|Sultan|turk
yadava|Yadava|#d07f3a|h|Raca|hint
kakatiya|Kakatiya|#b85f8f|h|Raca|hint
hoysala|Hoysala|#c9a34a|h|Raca|hint
vicayanagar|Vijayanagar|#d06f2a|h|Raya|hint
pandya|Pandya|#4f7fa0|h|Raca|hint
seylan|Seylan|#3fa07f|h|Raca|hint
yuan|Yuan Hanedanı|#c9b037|h|Büyük Han|cin
ming|Ming Hanedanı|#d8442f|h|İmparator|cin
mogol|Moğol Bozkırı|#7f9fb8|h|Han|mogol
cungar|Oyratlar|#6f7fa8|h|Tayşi|mogol
kore|Kore|#5f6fc0|h|Kral|kore
japonya|Japonya|#d04f6f|h|Şogun|japon
daiviet|Dai Viet|#c85f3f|h|İmparator|viet
campa|Çampa|#8f9f3f|h|Raca|viet
khmer|Khmer|#a88f3a|h|Kral|tay
sukotay|Siyam|#c84f9f|h|Kral|tay
pagan|Birmanya|#7f5f3f|h|Kral|tay
malaka|Malaka|#3f9fa8|m|Sultan|malay
pasay|Samudra Pasay|#4faf6f|m|Sultan|malay
macapahit|Macapahit|#b83f3f|h|Raca|malay
brunei|Brunei|#c8b84f|m|Sultan|malay
tondo|Tondo|#5f9f9f|h|Lakan|malay
aztek|Aztek|#2f9f8f|h|Tlatoani|nahua
tepanek|Tepanekler|#4f8f8f|h|Tlatoani|nahua
tarasko|Taraskolar|#8f6fa8|h|Kasonsi|nahua
zapotek|Zapotekler|#b86f4f|h|Kral|nahua
maya|Maya Birliği|#4f9f3f|h|Halaç|nahua
kahokya|Kahokya|#a8804f|h|Büyük Güneş|kuzey
pueblo|Pueblo Halkı|#c8805f|h|Reis|kuzey
irokua|İrokua Birliği|#6f5fa0|h|Saşem|kuzey
inka|İnka|#d8a02f|h|Sapa İnka|kecua
cimu|Çimu|#3f8fb0|h|Kral|kecua
kanari|Kito Beyliği|#8faf4f|h|Kuraka|kecua
ayamara|Aymaralar|#a85f6f|h|Kuraka|kecua
muiska|Muiska|#d0b83f|h|Zipa|kecua
tupi|Tupi|#3faf5f|h|Reis|guney
guarani|Guarani|#7faf3f|h|Reis|guney
mapuce|Mapuçe|#4f6fa8|h|Toki|guney
yolngu|Yolngu|#c0603f|h|Yaşlı|okyanus
maori|Maori|#4f8f6f|h|Ariki|okyanus`.trim().split("\n").map(s=>s.split("|"));

// Kültüre göre adlar ve rütbeler
const AD = {
  turk:["Mehmed,Ahmed,Mustafa,Murad,Bayezid,Selim,Korkut,Orhan,Süleyman,Alaeddin,Halil,Yusuf,Kasım,Ali,Hasan,Ömer,İshak,Turgut,Aydın,Savcı,Yakub","Fatma,Hatice,Ayşe,Gevher,Hafsa,Selçuk,Hundi,Nefise,Esma,Kamer,Gülruh,Melek,Tuğba,Zeyneb"],
  mogol:["Temür,Kaydu,Baraka,Mengü,Tuluy,Arık,Buka,Orda,Çoban,Kutluk,Toka,Esen,Börü,Alçı,Baydar,Nogay","Sorgan,Kutulun,Bulugan,Dokuz,Togay,Oğul,Çabi,Mandukay,Altan,Toregene"],
  fars:["İsmail,Tahmasb,Abbas,Behram,Rüstem,Mirza,Haydar,Cemşid,Elkas,Sam,Hüseyin,Dara","Perihan,Taçlı,Mahin,Şirin,Banu,Zeyneb,Gülşah"],
  arap:["Muhammed,Ahmed,Yusuf,İbrahim,Osman,Abdullah,Hasan,Hüseyin,İdris,Davud,Kasım,Salih,Nasır,Baybars,Kalavun,Hişam","Aişe,Fatıma,Zeyneb,Meryem,Safiye,Reyhane,Semra,Leyla,Hatice"],
  rum:["Konstantinos,Mihail,Andronikos,Ioannes,Manuel,Aleksios,Theodoros,Georgios,Nikolaos,Demetrios,Thomas","Maria,Helena,Anna,Eirene,Theodora,Sofia,Zoe,Eudokia"],
  slav:["Stefan,Ivan,Dmitri,Vladislav,Mihail,Boris,Andrei,Vasili,Kazimir,Georgi,Lazar,Mircea,Matyas,Roman,Vuk","Milica,Jelena,Olga,Jadwiga,Sofia,Katalin,Marina,Desislava,Elzbieta"],
  latin:["Lorenzo,Giovanni,Francesco,Pietro,Antonio,Marco,Andrea,Matteo,Roberto,Carlo,Enrico,Dante","Lucrezia,Beatrice,Caterina,Isabella,Bianca,Giovanna,Chiara"],
  frank:["Philippe,Louis,Charles,Jean,Henri,Guillaume,Robert,Hugues,Raoul,Gaston,Bertrand","Jeanne,Marguerite,Blanche,Isabelle,Catherine,Mahaut,Agnes"],
  ingiliz:["Edward,Henry,William,Robert,Richard,Thomas,James,John,Walter,Roger,Duncan","Eleanor,Matilda,Margaret,Joan,Alice,Elizabeth,Mary"],
  iber:["Alfonso,Fernando,Juan,Pedro,Enrique,Sancho,Jaime,Diego,Rodrigo,Afonso,Duarte","Isabel,Maria,Leonor,Beatriz,Juana,Constanza,Violante"],
  alman:["Heinrich,Friedrich,Otto,Albrecht,Rudolf,Ludwig,Konrad,Ulrich,Wilhelm,Dietrich,Sigismund","Adelheid,Kunigunde,Agnes,Margarete,Elisabeth,Gertrud"],
  nord:["Erik,Haakon,Magnus,Olaf,Birger,Knut,Sigurd,Valdemar,Sten,Harald","Ingeborg,Margrete,Astrid,Sigrid,Ragnhild,Helga"],
  afrika:["Musa,Süleyman,Sunjata,Kanku,Yekuno,Amda,Idris,Dunama,Ali,Zara,Ewuare,Mutota,Nzinga,Askia","Kassi,Eleni,Amina,Idia,Nandi,Sogolon,Makeda"],
  hint:["Harihara,Bukka,Ballala,Rama,Krişna,Deva,Prataparudra,Vira,Sundara,Narasimha,Vikrama","Rudrama,Gangambika,Lakşmi,Padma,Devika,Sita"],
  cin:["Yuan,Zhen,Wen,Long,Jun,Bo,Heng,Zhao,Wei,Cheng,Yi,Hao","Mei,Lan,Xiu,Hua,Ying,Fang,Lian"],
  kore:["Wang Jeon,Yi Do,Jeong,Hyeon,Seong,Kim Bang,Choe Yeong,Jang,Min","Soheon,Jeonghui,Noguk,Hwa,Seon"],
  japon:["Yoritomo,Sadatoki,Takauji,Masashige,Yoşimasa,Nobuhiro,Tokimune,Morinaga,Haruki,Kenşin","Masako,Tomoe,Tomiko,Hino,Sayo,Aki"],
  viet:["Tran Quoc,Le Loi,Nguyen,Khanh Du,Quang Khai,Che Man,Anh,Minh","Huyen Tran,Linh,Ngoc,Thanh,Lan"],
  tay:["Ramesuan,Borom,Loethai,Suriya,Indra,Naresuan,Bayin,Thado,Kyaw","Suriyothai,Pwa Saw,Devi,Mala,Çanda"],
  malay:["Mahmud,Mansur,Wijaya,Gajah,Hayam,Malik,Tuah,Kalamba,Bolkiah,Adi","Tribhuwana,Gayatri,Nahrasiyah,Dewi,Putri"],
  nahua:["Akamapiçtli,Tizok,Itzkoatl,Kuautemok,Tezozomok,Çimalpopoka,Kuitlauak,Hunak,Nakxit,Tariakuri","Şoçitl,Papantzin,Çalçiuh,Itzel,Nikte"],
  kuzey:["Hiavata,Deganavida,Tadodaho,Kara Şahin,Ulu Boynuz,Gümüş Tilki,Yüksek Bulut","Cikonsase,Beyaz Turna,Yıldız Işığı,Kızıl Yaprak"],
  kecua:["Yupanki,Tupak,Vayna,Mayta,Roka,Vaskar,Ataval,Kapak,Minçan,Saguaman","Okllo,Kusi,Rava,Koyllur,Mama Anavarke"],
  guney:["Lautaro,Kaupolikan,Araçi,Tibirika,Kunambebe,Lambare,Kolokolo","Yasi,Guakolda,Fresia,Bartira"],
  okyanus:["Kupe,Tama,Toi,Hoturoa,Mavi Yıldız,Rangi,Bunggul","Hinemoa,Vairaka,Mirri,Aroha"]
};
const RUTBE = {
  mogol:["Çoban Çocuğu","Nöker","Bozkır Atlısı","Onbaşı","Yüzbaşı","Binbaşı Noyan","Tümen Beyi","Vezir","Baş Vezir"],
  arap:["Köylü Çocuğu","Gulâm","Süvari","Onlar Emiri","Kırklar Emiri","Sancak Emiri","Yüzler Emiri","Vezir","Atabek"],
  latin:["Balıkçı Çocuğu","Çırak","Piyade","Condottiere","Muhafız Kaptanı","Kont","Dük","Danışman","Şansölye"],
  frank:["Köylü Çocuğu","Seyis","Silahşor","Şövalye","Muhafız Kaptanı","Kont","Dük","Danışman","Şansölye"],
  afrika:["Çiftçi Çocuğu","Avcı","Mızraklı","Süvari","Muhafız Başı","Bölge Beyi","Eyalet Valisi","Danışman","Başkumandan"],
  hint:["Köylü Çocuğu","Fil Bakıcısı","Kılıçlı","Süvari Başı","Saray Muhafızı","Nayak","Eyalet Valisi","Mantri","Baş Mantri"],
  cin:["Köylü Çocuğu","Kâtip Çırağı","Yayan Asker","Yüzbaşı","Saray Muhafızı","Vilayet Memuru","Eyalet Valisi","Bakan","Büyük Sekreter"],
  japon:["Köylü Çocuğu","Aşigaru","Samuray","Kumandan","Muhafız Başı","Kale Beyi","Şugo","Rocu","Kanrei"],
  nahua:["Çiftçi Çocuğu","Savaşçı Adayı","Yaprak Mızraklı","Jaguar Savaşçısı","Kartal Savaşçısı","Kent Beyi","Bölge Beyi","Danışman","Siuakoatl"],
  kecua:["Çiftçi Çocuğu","Haberci","Sapancı","Yüzbaşı","Saray Muhafızı","Kuraka","Bölge Valisi","Danışman","Baş Kumandan"],
  boy:["Köy Çocuğu","İz Sürücü","Savaşçı","Akın Başı","Savaş Reisi","Köy Reisi","Boy Reisi","Yaşlılar Meclisi Üyesi","Baş Danışman"]
};
RUTBE.fars = null; const RUTBE_ES = {kore:"cin", viet:"cin", tay:"hint", malay:"hint", ingiliz:"frank", iber:"frank", alman:"frank", nord:"frank", kuzey:"boy", guney:"boy", okyanus:"boy"};

/* ---------- çağlar: kim nereye hükmediyor ---------- */
const CAG = {
1300:{ sahip:`osmanli:sogut
bizans:istanbul,bursa,edirne,selanik,mora,rodos
germiyan:kutahya
menteseogullari:aydin
karaman:karaman
candar:kastamonu
trabzon:trabzon
ilhanli:tebriz,ankara,sivas,erzurum,diyarbakir,bagdat,isfahan,siraz,nisabur,herat
memluk:kahire,asvan,binGazi,kudus,sam,halep
kibris:kibris
venedik:venedik,girit
bulgar:tirnova
sirp:uskup
macar:budin,belgrad,bosna,erdel
eflak:eflak
ceneviz:cenova
floransa:floransa
papalik:roma
napoli:napoli,kruya
sicilya:sicilya
fransa:paris,burgonya,tuluz,flandre
ingiltere:londra,york,galler,bordo
iskocya:iskocya
irlanda:irlanda
kastilya:toledo,leon,sevilya
aragon:barselona,zaragoza,valensiya
portekiz:lizbon
girnata:girnata
kutsalroma:viyana,munih,ren,saksonya
hansa:lubek
bohemya:prag
danimarka:danimarka
norvec:norvec
isvec:isvec,finlandiya
polonya:krakov,poznan
toton:prusya,riga
litvanya:vilnius
galicya:halic
moskova:moskova
novgorod:novgorod,smolensk
altinordu:saray,kazan,kirim,azak,kiyev,bogdan,urgenc,kipcak,sibir
gurcistan:tiflis
mekke:mekke,medine
resuli:aden
hurmuz:hurmuz,maskat
hafsi:tunus,trablus,cezayir
zeyyani:tilimsan
merini:fes,marakes
mali:niani,timbuktu,gao
kano:kano
bornu:bornu
benin:benin
makurya:nubya
habes:habes
adal:zeyla
mogadisu:mogadisu
kilva:kilva
zimbabve:zimbabve
kongo:kongo
cagatay:almalik,semerkant,kasgar,kabil
delhi:delhi,lahor,sind,gucerat
bengal:bengal,bihar
yadava:dekkan
kakatiya:varangal
hoysala:hampi
pandya:madurai
seylan:seylan
yuan:hanbalik,kayfeng,hangcu,kanton,sicuan,yunnan,gansu,karakurum,altay,mancurya,lhasa
kore:kore
japonya:kamakura,kyoto,kyusu
daiviet:hanoy
campa:campa
khmer:angkor
sukotay:sukotay
pagan:pagan
malaka:malaka
pasay:pasay
macapahit:cava
brunei:borneo
tondo:filipin
tepanek:meksika
tarasko:tarasko
zapotek:oaksaka
maya:maya
kahokya:kahokya
pueblo:pueblo
irokua:irokua
inka:kusko
cimu:cimu
kanari:kito
ayamara:titikaka
muiska:muiska
tupi:tupi
guarani:guarani
mapuce:mapuce
yolngu:arnhem
maori:aotearoa`,
 ordu:"osmanli:4000,germiyan:12000,karaman:14000,bizans:28000,ilhanli:70000,memluk:55000,altinordu:65000,yuan:110000,fransa:42000,ingiltere:32000,delhi:80000,cagatay:45000,mali:40000,kutsalroma:38000,venedik:18000,japonya:45000",
 // devlet | kod | ad | cins | doğum | görev | savaş | siyaset | nüfuz | portre | baba | anne | eş
 kisi:`osmanli|osman|Osman Gazi|e|1258|hukumdar|9|8|80|p_osman
osmanli|malhun|Malhun Hatun|k|1265|hatun|2|6|50||||osman
osmanli|orhan|Orhan|e|1281|sehzade|8|8|55|p_orhan|osman|malhun
osmanli|alaeddin|Alaeddin|e|1285|sehzade|4|9|40||osman
osmanli|edebali|Şeyh Edebali|e|1206|seyh|1|10|60|p_edebali
osmanli|turgut|Turgut Alp|e|1235|serasker|9|5|45|p_malkoc
osmanli|mihal|Köse Mihal|e|1255|bey|7|6|35|p_mihal
bizans|andronikos2|II. Andronikos|e|1259|hukumdar|4|7|65
bizans|mihail9|IX. Mihail|e|1277|sehzade|5|5|45||andronikos2
germiyan|yakub|Yakub Bey|e|1260|hukumdar|7|6|60
karaman|mahmudk|Mahmud Bey|e|1262|hukumdar|7|5|58
candar|suleymanc|Süleyman Paşa|e|1270|hukumdar|6|5|55
trabzon|aleksios2|II. Aleksios|e|1282|hukumdar|6|6|55
ilhanli|gazan|Gazan Han|e|1271|hukumdar|8|9|85
ilhanli|olcaytu|Olcaytu|e|1280|sehzade|6|7|50
ilhanli|resid|Reşidüddin|e|1247|sadrazam|1|10|60
memluk|nasir|Nâsır Muhammed|e|1285|hukumdar|6|7|60
memluk|baybars2|Baybars Çaşnigir|e|1260|serasker|8|6|55
memluk|salar|Seyfeddin Salar|e|1260|sadrazam|6|8|55
kibris|henri2|II. Henri|e|1270|hukumdar|4|6|50
venedik|gradenigo|Pietro Gradenigo|e|1251|hukumdar|4|9|65
venedik|marcopolo|Marko Polo|e|1254|bey|3|9|35
bulgar|svetoslav|Todor Svetoslav|e|1270|hukumdar|7|7|55
sirp|milutin|II. Milutin|e|1253|hukumdar|8|7|65
macar|andras3|III. Andras|e|1265|hukumdar|5|6|50
eflak|radu|Radu Negru|e|1255|hukumdar|6|5|50
eflak|basarab|Basarab|e|1270|serasker|8|6|40
papalik|bonifacio|VIII. Bonifacio|e|1235|hukumdar|2|9|75
floransa|dante|Dante Alighieri|e|1265|vezir|3|10|40
napoli|carlo2|II. Carlo|e|1254|hukumdar|5|6|55
sicilya|federico3|III. Federico|e|1272|hukumdar|7|7|60
fransa|philippe4|IV. Philippe|e|1268|hukumdar|6|9|80
fransa|valois|Charles de Valois|e|1270|serasker|8|5|50
ingiltere|edward1|I. Edward|e|1239|hukumdar|9|8|80
ingiltere|edward2|Prens Edward|e|1284|sehzade|3|4|45||edward1
iskocya|bruce|Robert Bruce|e|1274|hukumdar|9|8|60
iskocya|wallace|William Wallace|e|1270|serasker|10|5|55
kastilya|fernando4|IV. Fernando|e|1285|hukumdar|5|5|50
kastilya|molina|Maria de Molina|k|1265|valide|2|9|60
aragon|jaume2|II. Jaume|e|1267|hukumdar|7|8|65
portekiz|dinis|I. Dinis|e|1261|hukumdar|5|9|65
girnata|muhammed2|II. Muhammed|e|1235|hukumdar|6|8|60
kutsalroma|albrecht|I. Albrecht|e|1255|hukumdar|7|7|65
bohemya|vaclav2|II. Vaclav|e|1271|hukumdar|5|8|65
danimarka|erik6|VI. Erik|e|1274|hukumdar|6|5|55
norvec|haakon5|V. Haakon|e|1270|hukumdar|6|7|55
isvec|birger|Birger|e|1280|hukumdar|4|5|45
isvec|torkel|Torkel Knutsson|e|1250|serasker|8|7|55
polonya|lokietek|Vladislav Lokietek|e|1260|hukumdar|8|7|55
toton|hohenlohe|Gottfried von Hohenlohe|e|1265|hukumdar|7|6|55
litvanya|vytenis|Vytenis|e|1260|hukumdar|8|6|60
litvanya|gediminas|Gediminas|e|1275|bey|8|9|50
galicya|lev|I. Lev|e|1228|hukumdar|6|6|55
moskova|daniil|Daniil|e|1261|hukumdar|5|7|55
moskova|kalita|İvan Kalita|e|1288|sehzade|4|9|35||daniil
altinordu|toktay|Toktay Han|e|1270|hukumdar|8|6|75
altinordu|ozbeg|Özbek|e|1282|sehzade|7|9|45
gurcistan|david8|VIII. David|e|1273|hukumdar|6|5|50
mekke|numey|Ebû Nümey|e|1233|hukumdar|5|7|55
resuli|davud|Müeyyed Davud|e|1264|hukumdar|5|7|55
hafsi|asida|Ebû Asîde|e|1279|hukumdar|4|6|50
merini|yakubm|Ebû Yakub Yusuf|e|1245|hukumdar|8|6|65
mali|sakura|Mansa Sakura|e|1245|hukumdar|8|7|65
mali|musa|Kanku Musa|e|1280|sehzade|6|10|50
habes|wedem|Vedem Arad|e|1255|hukumdar|6|7|55
habes|amda|Amda Seyon|e|1286|sehzade|9|7|45||wedem
cagatay|duva|Duva Han|e|1250|hukumdar|8|7|65
cagatay|kaydu|Kaydu|e|1235|serasker|9|7|70
cagatay|kutulun|Kutulun|k|1260|sultan|10|6|60||kaydu
delhi|halaci|Alâeddin Halacî|e|1266|hukumdar|10|8|85
delhi|kafur|Melik Kâfur|e|1275|serasker|9|6|45
yadava|ramacandra|Ramaçandra|e|1240|hukumdar|5|6|55
kakatiya|pratapa|II. Prataparudra|e|1272|hukumdar|7|6|55
hoysala|ballala3|III. Ballala|e|1262|hukumdar|7|6|55
pandya|kulasekara|Kulasekara|e|1240|hukumdar|5|7|55
yuan|temurhan|Temür Han|e|1265|hukumdar|6|8|85
yuan|kulug|Külüg|e|1281|sehzade|8|5|50
yuan|ayurbar|Ayurbarvada|e|1285|sehzade|3|9|40
kore|cungnyeol|Çungnyeol|e|1236|hukumdar|4|6|50
kore|cungseon|Çungseon|e|1275|sehzade|4|8|45||cungnyeol
japonya|sadatoki|Hojo Sadatoki|e|1271|hukumdar|7|7|65
japonya|gouda|Go-Uda|e|1267|bey|2|8|50
japonya|masasige|Kusunoki Masaşige|e|1284|asker|10|6|20
daiviet|anhtong|Tran Anh Tong|e|1276|hukumdar|6|7|60
daiviet|hungdao|Tran Hung Dao|e|1228|serasker|10|9|75
campa|cheman|III. Simhavarman|e|1262|hukumdar|7|6|55
khmer|indra3|III. Indravarman|e|1255|hukumdar|5|7|55
sukotay|loethai|Loethai|e|1270|hukumdar|4|6|50
pagan|athin|Athinhaya|e|1261|hukumdar|8|6|55
pasay|zahir|Melik ez-Zahir|e|1270|hukumdar|4|7|50
macapahit|vicaya|Raden Vicaya|e|1258|hukumdar|8|8|65
inka|maytak|Mayta Kapak|e|1270|hukumdar|8|6|55
inka|kapaky|Kapak Yupanki|e|1284|sehzade|7|7|40||maytak`},
1451:{ temel:1300, sahip:`osmanli:edirne,bursa,sogut,kutahya,aydin,ankara,kastamonu,sivas,selanik,tirnova,uskup
bizans:istanbul,mora
karaman:karaman
trabzon:trabzon
akkoyunlu:diyarbakir,erzurum
karakoyunlu:tebriz,bagdat
timurlu:semerkant,herat,nisabur,isfahan,siraz,kabil
memluk:kahire,asvan,binGazi,kudus,sam,halep
mekke:mekke,medine
rodos:rodos
sirp:belgrad
bosna:bosna
arnavut:kruya
bogdan:bogdan
macar:budin,erdel
aragon:barselona,zaragoza,valensiya,sicilya,napoli
fransa:paris,tuluz
burgonya:burgonya,flandre
ingiltere:londra,york,galler,bordo
kastilya:toledo,leon,sevilya
kutsalroma:viyana,munih,ren,saksonya
danimarka:danimarka,norvec
isvec:isvec,finlandiya
polonya:krakov,poznan,halic
litvanya:vilnius,kiyev,smolensk
novgorod:novgorod
altinordu:saray,azak
kirimhan:kirim
kazanhan:kazan
sibirhan:sibir
ozbek:kipcak,urgenc
hafsi:tunus,trablus,cezayir
mali:niani
songay:gao,timbuktu
cagatay:kasgar,almalik
delhi:delhi,lahor,bihar
gucerat:gucerat,sind
bengal:bengal
behmeni:dekkan,varangal
vicayanagar:hampi,madurai
ming:hanbalik,kayfeng,hangcu,kanton,sicuan,yunnan,gansu,mancurya
mogol:karakurum
cungar:altay
japonya:kyoto,kamakura,kyusu
aztek:meksika
inka:kusko,titikaka
seylan:seylan`,
 sil:"germiyan,menteseogullari,candar,ilhanli,bulgar,napoli,sicilya,norvec,galicya,yuan,yadava,kakatiya,hoysala,pandya,tepanek,ayamara",
 ordu:"osmanli:70000,bizans:7000,memluk:60000,timurlu:60000,karakoyunlu:45000,ming:140000,fransa:50000,ingiltere:32000,macar:35000,venedik:25000,vicayanagar:60000,delhi:45000,aztek:50000,inka:55000,japonya:45000",
 kisi:`osmanli|fatih|II. Mehmed|e|1432|hukumdar|9|10|85|p_fatih
osmanli|gulbahar|Gülbahar Hatun|k|1433|hatun|1|6|40||||fatih
osmanli|bayezid2|Bayezid|e|1447|sehzade|4|7|25||fatih|gulbahar
osmanli|halilp|Çandarlı Halil Paşa|e|1390|sadrazam|4|9|70|p_halil
osmanli|zaganos|Zağanos Paşa|e|1410|vezir|8|7|50|p_mihal
osmanli|malkoc|Malkoçoğlu Bali|e|1425|bey|9|4|35|p_malkoc
osmanli|aksemseddin|Akşemseddin|e|1389|seyh|1|10|55|p_edebali
bizans|konstantin11|XI. Konstantinos|e|1405|hukumdar|7|6|60
bizans|notaras|Lukas Notaras|e|1402|sadrazam|4|8|50
bizans|thomasp|Thomas Paleologos|e|1409|sehzade|5|5|40
karaman|ibrahimk|İbrahim Bey|e|1400|hukumdar|6|6|55
trabzon|ioannes4|IV. Ioannes|e|1403|hukumdar|5|6|50
akkoyunlu|uzunhasan|Uzun Hasan|e|1423|serasker|9|8|60
karakoyunlu|cihansah|Cihan Şah|e|1397|hukumdar|8|7|70
timurlu|babur0|Ebü'l-Kasım Babür|e|1422|hukumdar|6|6|60
timurlu|ebusaid|Ebû Said|e|1424|sehzade|8|7|55
memluk|cakmak|Çakmak|e|1373|hukumdar|6|7|65
rodos|lastic|Jean de Lastic|e|1371|hukumdar|7|6|55
sirp|brankovic|Durad Brankoviç|e|1377|hukumdar|5|7|55
bosna|tomas|Stefan Tomaş|e|1411|hukumdar|5|6|50
eflak|vladislav2|II. Vladislav|e|1415|hukumdar|6|5|50
eflak|vlad3|Vlad Drakula|e|1431|sehzade|9|7|45
arnavut|iskender|İskender Bey|e|1405|hukumdar|10|7|65
macar|hunyadi|Hunyadi Yanoş|e|1406|hukumdar|10|7|75
macar|matyas|Matyas|e|1443|sehzade|7|9|25||hunyadi
venedik|foscari|Francesco Foscari|e|1373|hukumdar|4|9|65
floransa|cosimo|Cosimo de' Medici|e|1389|hukumdar|2|10|75
papalik|nicolas5|V. Nicolaus|e|1397|hukumdar|1|9|65
aragon|alfonso5|V. Alfonso|e|1396|hukumdar|7|8|70
fransa|charles7|VII. Charles|e|1403|hukumdar|5|8|75
fransa|louis11|Louis|e|1423|sehzade|5|10|55||charles7
burgonya|philip3|İyi Philippe|e|1396|hukumdar|7|8|70
burgonya|cesur|Cesur Charles|e|1433|sehzade|8|5|45||philip3
ingiltere|henry6|VI. Henry|e|1421|hukumdar|2|4|45
ingiltere|york|Richard of York|e|1411|vezir|7|7|60
iskocya|james2|II. James|e|1430|hukumdar|6|6|55
kastilya|juan2|II. Juan|e|1405|hukumdar|3|5|50
kastilya|enrique4|Enrique|e|1425|sehzade|4|4|40||juan2
portekiz|afonso5|V. Afonso|e|1432|hukumdar|7|6|60
portekiz|denizci|Denizci Henrique|e|1394|kaptan|5|9|60|p_piri
girnata|muhammed9|IX. Muhammed|e|1396|hukumdar|5|6|50
kutsalroma|friedrich3|III. Friedrich|e|1415|hukumdar|3|7|60
bohemya|jiri|Jiri z Podebrad|e|1420|hukumdar|7|8|60
danimarka|christian1|I. Christian|e|1426|hukumdar|5|7|60
isvec|karl8|VIII. Karl Knutsson|e|1408|hukumdar|7|6|55
polonya|kazimierz4|IV. Kazimierz|e|1427|hukumdar|6|8|70
moskova|vasili2|II. Vasili|e|1415|hukumdar|5|7|60
moskova|ivan3|İvan|e|1440|sehzade|7|10|40||vasili2
kirimhan|hacigiray|Hacı Giray|e|1397|hukumdar|7|7|60
altinordu|kucukm|Küçük Muhammed|e|1391|hukumdar|7|5|60
ozbek|ebulhayr|Ebülhayr Han|e|1412|hukumdar|8|6|60
hafsi|osmanh|Ebû Amr Osman|e|1419|hukumdar|5|7|60
songay|sonni|Sonni Süleyman|e|1410|hukumdar|7|5|50
songay|sonniali|Sonni Ali|e|1436|sehzade|10|6|45
benin|ewuare|Ewuare|e|1415|hukumdar|8|8|70
habes|zara|Zara Yakob|e|1399|hukumdar|7|9|70
delhi|behlul|Behlül Lodi|e|1410|hukumdar|8|7|65
vicayanagar|mallika|Mallikarcuna|e|1425|hukumdar|4|5|50
ming|jingtai|Jingtai|e|1428|hukumdar|4|7|75
ming|yuqian|Yu Qian|e|1398|serasker|8|9|60
cungar|esen|Esen Tayşi|e|1407|hukumdar|10|7|75
kore|munjong|Munjong|e|1414|hukumdar|4|9|60
kore|suyang|Prens Suyang|e|1417|sehzade|8|8|55
japonya|yosimasa|Aşikaga Yoşimasa|e|1436|hukumdar|2|6|50
japonya|sozen|Yamana Sozen|e|1404|serasker|8|6|55
malaka|muzaffer|Muzaffer Şah|e|1420|hukumdar|5|7|55
malaka|tunperak|Tun Perak|e|1420|sadrazam|7|9|50
aztek|moktezuma1|I. Moktezuma|e|1398|hukumdar|8|8|75
aztek|tlakaelel|Tlakaelel|e|1397|sadrazam|7|10|70
inka|pacakuti|Paçakuti|e|1418|hukumdar|10|9|80
inka|tupak|Tupak Yupanki|e|1441|sehzade|9|7|30||pacakuti
cimu|mincan|Minçançaman|e|1420|hukumdar|7|6|60`},
1520:{ temel:1451, sahip:`osmanli:istanbul,binGazi,edirne,bursa,sogut,kutahya,aydin,ankara,kastamonu,sivas,selanik,tirnova,uskup,mora,karaman,trabzon,diyarbakir,erzurum,bosna,kruya,halep,sam,kudus,kahire,asvan,mekke,medine
safevi:tebriz,bagdat,isfahan,siraz,nisabur,herat
rodos:rodos
venedik:venedik,girit,kibris
macar:budin,erdel,belgrad
fransa:paris,tuluz,bordo,burgonya
ispanya:toledo,leon,sevilya,girnata,barselona,zaragoza,valensiya,napoli,sicilya,flandre
ingiltere:londra,york,galler,irlanda
kutsalroma:viyana,munih,ren,saksonya
bohemya:prag
danimarka:danimarka,norvec
moskova:moskova,novgorod,smolensk
litvanya:vilnius,kiyev
altinordu:saray
kirimhan:kirim,azak
ozbek:semerkant,urgenc,kipcak
cagatay:kasgar,almalik
babur:kabil
hafsi:tunus,trablus
cezayir:cezayir
zeyyani:tilimsan
songay:gao,timbuktu,kano
portekiz:lizbon,maskat,malaka
hurmuz:hurmuz
inka:kusko,titikaka,cimu,kito
maya:maya`,
 sil:"bizans,karaman,trabzon,akkoyunlu,karakoyunlu,timurlu,memluk,mekke,kibris,sirp,bosna,arnavut,burgonya,kastilya,aragon,girnata,irlanda,novgorod,malaka,cimu,kanari",
 ordu:"osmanli:120000,safevi:55000,ispanya:75000,fransa:60000,ingiltere:35000,ming:150000,kutsalroma:55000,portekiz:28000,babur:15000,delhi:60000,vicayanagar:80000,aztek:60000,inka:70000,moskova:50000,venedik:26000",
 kisi:`osmanli|kanuni|Sultan Süleyman|e|1494|hukumdar|9|10|88|p_kanuni
osmanli|hafsa|Hafsa Sultan|k|1479|valide|2|8|60
osmanli|mahidevran|Mahidevran|k|1500|hatun|1|5|40||||kanuni
osmanli|hurrem|Hürrem|k|1504|hatun|1|9|40||||kanuni
osmanli|mustafa|Şehzade Mustafa|e|1515|sehzade|7|8|30|p_mustafa|kanuni|mahidevran
osmanli|piripasa|Pîrî Mehmed Paşa|e|1458|sadrazam|5|9|60
osmanli|ibrahimp|Pargalı İbrahim|e|1495|bey|7|9|45|p_kemal
osmanli|sinan|Mimar Sinan|e|1490|asker|5|9|20
osmanli|pirireis|Pîrî Reis|e|1470|kaptan|6|9|45|p_piri
safevi|sahismail|Şah İsmail|e|1487|hukumdar|9|7|75
safevi|tahmasb|Tahmasb|e|1514|sehzade|5|7|35||sahismail
cezayir|barbaros|Barbaros Hayreddin|e|1478|hukumdar|10|8|70|p_barbaros
rodos|villiers|Villiers de L'Isle-Adam|e|1464|hukumdar|8|6|60
macar|lajos2|II. Lajos|e|1506|hukumdar|4|4|45
venedik|loredan|Leonardo Loredan|e|1436|hukumdar|3|9|65
venedik|vinci0|Andrea Gritti|e|1455|serasker|7|8|50
papalik|leo10|X. Leo|e|1475|hukumdar|2|8|70
floransa|makyavel|Niccolo Machiavelli|e|1469|vezir|3|10|45
fransa|francois1|I. François|e|1494|hukumdar|7|8|80
ispanya|sarlken|Şarlken|e|1500|hukumdar|7|9|88
ispanya|kortes|Hernan Kortes|e|1485|serasker|9|7|45
ingiltere|henry8|VIII. Henry|e|1491|hukumdar|6|7|75
ingiltere|wolsey|Thomas Wolsey|e|1473|sadrazam|1|9|60
iskocya|james5|V. James|e|1512|hukumdar|4|5|40
kutsalroma|ferdinand|Ferdinand|e|1503|hukumdar|6|8|60
kutsalroma|luther|Martin Luther|e|1483|seyh|1|10|50
danimarka|christian2|II. Christian|e|1481|hukumdar|7|5|60
isvec|vasa|Gustav Vasa|e|1496|serasker|8|8|50
polonya|zygmunt1|I. Zygmunt|e|1467|hukumdar|6|8|70
toton|albrechth|Albrecht von Hohenzollern|e|1490|hukumdar|6|7|55
moskova|vasili3|III. Vasili|e|1479|hukumdar|7|8|72
kirimhan|mehmedg|I. Mehmed Giray|e|1465|hukumdar|8|6|60
ozbek|kocgunci|Köçkünci Han|e|1452|hukumdar|6|6|55
ozbek|ubeydullah|Ubeydullah|e|1487|serasker|9|7|55
babur|babursah|Babür|e|1483|hukumdar|10|9|75
babur|humayun|Hümayun|e|1508|sehzade|5|6|30||babursah
delhi|ibrahimlodi|İbrahim Lodi|e|1480|hukumdar|6|4|60
vicayanagar|krisna|Krişnadevaraya|e|1471|hukumdar|10|9|85
portekiz|manuel1|I. Manuel|e|1469|hukumdar|4|8|72
portekiz|gama|Vasko da Gama|e|1469|kaptan|7|8|50
songay|askia|Askia Muhammed|e|1443|hukumdar|8|9|72
habes|dawit2|II. Davit|e|1496|hukumdar|6|6|60
adal|gran|Ahmed Gran|e|1506|asker|10|7|25
kongo|afonsok|I. Afonso|e|1456|hukumdar|6|8|60
ming|zhengde|Zhengde|e|1491|hukumdar|5|3|70
ming|yangming|Vang Yangming|e|1472|serasker|8|10|55
kore|jungjong|Jungjong|e|1488|hukumdar|3|7|55
japonya|yositane|Aşikaga Yoşitane|e|1466|hukumdar|4|5|45
aztek|moktezuma2|II. Moktezuma|e|1466|hukumdar|6|7|80
aztek|kuautemok|Kuautemok|e|1497|asker|9|6|30
inka|vaynakapak|Vayna Kapak|e|1470|hukumdar|9|8|85
inka|vaskar|Vaskar|e|1500|sehzade|5|5|45||vaynakapak
inka|ataval|Atavalpa|e|1502|sehzade|9|7|50||vaynakapak
brunei|bolkiah|Bolkiah|e|1475|hukumdar|8|7|65`}
};

/* ---------- on sunucu: her biri kendi başına ilerleyen ayrı dünya ---------- */
const SUNUCU = `s1|Ertuğrul|1300|p_osman
s2|Söğüt|1300|p_orhan
s3|Cihangir|1300|p_edebali
s4|Bozkurt|1300|p_malkoc
s5|Konstantiniyye|1451|p_fatih
s6|Kızıl Elma|1451|p_halil
s7|Rumeli|1451|p_mihal
s8|Muhteşem|1520|p_kanuni
s9|Barbaros|1520|p_barbaros
s10|Pîrî Reis|1520|p_piri`.split("\n").map(s=>s.split("|"));
const CAG_YAZI = {1300:"Moğol hanları, Haçlı kralları, Mansalar… Söğüt'te küçük bir beylik doğuyor.", 1451:"Genç Mehmed tahtta, Konstantiniyye'nin surları önünde bir çağ kapanıyor.", 1520:"Süleyman, Şarlken, Babür ve İnka. Dünya birbirine açılıyor."};

/* ---------- yerleştirme ---------- */
const R2 = Math.PI/180, S2 = Math.SQRT1_2;
const UST = 77, ALT = -57;                                  // haritanın enlem sınırları
const gy = e => (1+S2)*Math.tan(e*R2/2);
const konum = (boy,en) => [(boy+169+360)%360/360*100, (gy(UST)-gy(en))/(gy(UST)-gy(ALT))*100];   // harita 169° batıdan başlar
const uzak = (a,b) => { let dx = Math.abs(a.boy-b.boy); if (dx>180) dx = 360-dx; return Math.hypot(dx*Math.cos((a.en+b.en)/2*R2), a.en-b.en); };
const W = "w_", iller = VILAYET.map(v=>{ const p = konum(+v[2],+v[3]); return {id:W+v[0], ad:v[1], boy:+v[2], en:+v[3], x:p[0], y:p[1], gelir:+v[4], kale:+v[5], deniz:+v[6]||undefined, dunya:1}; });
iller.forEach((v,i)=>{ v.no = i+1; M.ILLER[v.id] = v; M.KOMSU[v.id] = []; });
// komşuluk: arada başka vilayet yoksa komşudur (Gabriel çizgesi); çok uzaklar bağlanmaz
for (let i=0;i<iller.length;i++) for (let j=i+1;j<iller.length;j++) { const a = iller[i], b = iller[j], d = uzak(a,b); if (d > 27) continue;
  if (!iller.some(c=>c!==a&&c!==b&&uzak(a,c)**2+uzak(b,c)**2 < d*d*.98)) { M.KOMSU[a.id].push(b.id); M.KOMSU[b.id].push(a.id); } }
// 1492'den sonra açılan okyanus yolları
[["sevilya","maya"],["lizbon","tupi"],["lizbon","benin"],["bordo","irokua"],["londra","irokua"],["toledo","meksika"],["kilva","hampi"],["filipin","tarasko"],["cava","arnhem"],["arnhem","aotearoa"],["benin","kongo"],["kongo","zimbabve"]].forEach(([a,b])=>{ (M.OKYANUS[W+a]=M.OKYANUS[W+a]||[]).push(W+b); (M.OKYANUS[W+b]=M.OKYANUS[W+b]||[]).push(W+a); });
const TANIM = {}; DEVLET.forEach(d=>TANIM[d[0]] = {ad:d[1], renk:d[2], din:d[3], unvan:d[4], kul:d[5]});
Object.keys(AD).forEach(k=>{ M.ISIM[k] = {e:AD[k][0].split(","), k:AD[k][1].split(",")}; });
Object.keys(RUTBE).forEach(k=>{ if (RUTBE[k]) M.RUTBE[k] = RUTBE[k]; }); Object.keys(RUTBE_ES).forEach(k=>M.RUTBE[k] = M.RUTBE[RUTBE_ES[k]]);

function sahipler(y){ const c = CAG[y], s = c.temel ? sahipler(c.temel) : {}; (c.sil||"").split(",").forEach(d=>{ for (const i in s) if (s[i]===d) delete s[i]; });
  const yeni = c.sahip.split("\n").map(l=>l.split(":")), adlar = new Set(yeni.map(l=>l[0]));
  for (const i in s) if (adlar.has(s[i])) delete s[i];
  yeni.forEach(([d,l])=>l.split(",").forEach(i=>s[i]=d)); return s; }
const CAGLAR = {};
Object.keys(CAG).forEach(y=>{ const s = sahipler(y), il = {}, c = CAG[y];
  // o çağda listede kalmamış vilayet en yakın sahibin olur
  VILAYET.forEach((v,i)=>{ if (!s[v[0]]) { const yak = VILAYET.map((u,j)=>({u,d:uzak(iller[i],iller[j])})).filter(o=>s[o.u[0]]).sort((a,b)=>a.d-b.d)[0]; s[v[0]] = s[yak.u[0]]; } });
  // başkent her çağda listenin ilkidir
  const bas = {}; let k = y; while (k) { CAG[k].sahip.split("\n").forEach(l=>{ const [d,x] = l.split(":"); if (!bas[d]) { const ilk = x.split(",").find(i=>s[i]===d); if (ilk) bas[d] = W+ilk; } }); k = CAG[k].temel; }
  Object.keys(s).forEach(i=>(il[s[i]] = il[s[i]]||[]).push(W+i));
  const ordu = {}; c.ordu.split(",").forEach(o=>{ const [d,n] = o.split(":"); ordu[d] = +n; });
  Object.keys(il).forEach(d=>{ if (!ordu[d]) ordu[d] = 5000 + il[d].reduce((t,i)=>t+M.ILLER[i].gelir,0)*550; });
  const es = [], kisiler = c.kisi.split("\n").map(l=>l.split("|")).filter(k=>il[k[0]]).map(k=>{ if (k[12]) es.push([k[1],k[12]]);
    return {id:k[1], ad:k[2], cins:k[3], dogum:+k[4], devlet:k[0], gorev:k[5], olum:null, baba:k[10]||null, anne:k[11]||null, es:[], nufuz:+k[8], sadakat:70, savas:+k[6], siyaset:+k[7], emir:M.EMIR_MAX/2, il:null, portre:k[9]||null, oyuncu:null}; });
  CAGLAR[y] = {iller:il, baskent:bas, ordu, kisiler, es}; });
SUNUCU.forEach(([id,ad,y,resim],i)=>{ M.SUNUCULAR[id] = Object.assign({ad, no:i+1, yil:+y, ay:0, cihan:1, aciklama:CAG_YAZI[y], resim, tanim:+y===1300 ? Object.assign({}, TANIM, {osmanli:Object.assign({}, TANIM.osmanli, {unvan:"Bey"})}) : TANIM}, CAGLAR[y]); });
// adalar: karadan ulaşılamayan yere deniz savaşıyla çıkılır
const ADA = {kibris:"kibris",rodos:"rodos",girit:"girit",sicilya:"sicilya",irlanda:"irlanda",londra:"brit",york:"brit",galler:"brit",iskocya:"brit",kyoto:"jap",kamakura:"jap",kyusu:"jap",seylan:"seylan",pasay:"sumatra",cava:"cava",borneo:"borneo",filipin:"filipin",arnhem:"avus",aotearoa:"aot",meksika:"am",tarasko:"am",oaksaka:"am",maya:"am",kahokya:"am",pueblo:"am",irokua:"am",kusko:"am",cimu:"am",kito:"am",titikaka:"am",muiska:"am",tupi:"am",guarani:"am",mapuce:"am"};
iller.forEach(v=>v.ada = ADA[v.id.slice(2)]||"");
const KAR = "finlandiya,norvec,isvec,novgorod,moskova,smolensk,riga,vilnius,kazan,sibir,erzurum,lhasa,altay,karakurum,mancurya,titikaka,mapuce,almalik".split(","), COL = "asvan,kahire,kudus,sam,bagdat,siraz,hurmuz,maskat,medine,mekke,aden,trablus,binGazi,timbuktu,gao,nubya,zeyla,mogadisu,urgenc,sind,pueblo,marakes,kasgar,isfahan,bornu,kano,arnhem".split(",");
iller.forEach(v=>{ const k = v.id.slice(2); v.arazi = KAR.includes(k)?"kar":COL.includes(k)?"col":""; });
M.CIHAN = {iller, konum, tanim:TANIM, sunucular:SUNUCU.map(s=>s[0]), CAG_YAZI};
})(typeof globalThis !== "undefined" ? globalThis : this);
