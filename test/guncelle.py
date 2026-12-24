"""Sanal telefonda: eski test APK'sını kur, oyuna gir, Ayarlar > Güncelle, Android'in kurma ekranını onayla, sürümü ve ilerlemeyi denetle."""
import hashlib, json, os, re, subprocess, sys, time, urllib.request
G = json.load(open("test/guncelle-girdi.json")); PK = "com.fatihkoc.akinci.test"; ADB = os.environ["ANDROID_HOME"] + "/platform-tools/adb"; os.makedirs("cikti", exist_ok=True); n = 0
def sh(*a, t=60): return subprocess.run([ADB, *a], capture_output=True, text=True, timeout=t).stdout
def resim(ad):
    global n; n += 1
    with open(f"cikti/{n:02d}-{ad}.png", "wb") as f: f.write(subprocess.run([ADB, "exec-out", "screencap", "-p"], capture_output=True, timeout=60).stdout)
def agac():
    sh("shell", "uiautomator", "dump", "/sdcard/a.xml"); return sh("shell", "cat", "/sdcard/a.xml")
def bul(re_, x=None):
    for m in re.finditer(r'<node [^>]*?text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', x or agac()):
        if re.search(re_, m[1]) or re.search(re_, m[2]):
            a = list(map(int, m.groups()[2:])); return (a[0]+a[2])//2, (a[1]+a[3])//2
def bekle(re_, s=60, ad=None):
    t = time.time() + s
    while time.time() < t:
        x = agac(); y = bul(re_, x)
        if y: return y
        if bul(r"isn't responding|yanıt vermiyor", x):
            w = bul(r"^Wait$", x); w and bas(w)
        time.sleep(1.5)
    resim("bulunamadi"); open("cikti/agac.xml", "w").write(agac()); sys.exit(f"görünmedi: {ad or re_}")
def bas(y): sh("shell", "input", "tap", str(y[0]), str(y[1])); time.sleep(1.2)
def surum(): m = re.search(r"versionCode=(\d+)", sh("shell", "dumpsys", "package", PK)); return int(m[1]) if m else None
urllib.request.urlretrieve(G["eski"]["url"], "/tmp/eski.apk"); assert hashlib.sha256(open("/tmp/eski.apk", "rb").read()).hexdigest() == G["eski"]["sha256"]
print(sh("install", "/tmp/eski.apk", t=180)); assert surum() == G["eski"]["kod"], surum()
def ag(ac):   # oyun canlı sunucuda deneme hesabı açmasın: ağ yalnız güncelleme sırasında açık
    for x in ("wifi", "data"): sh("shell", "svc", x, "enable" if ac else "disable")
    time.sleep(8 if ac else 3)
ag(False)
sh("shell", "monkey", "-p", PK, "-c", "android.intent.category.LAUNCHER", "1")
bas(bekle(r"Örn\. Sefer Bey|Tarih seni hangi", 120, "ad penceresi")); e = bul(r"Örn\. Sefer Bey"); e and bas(e)
x = agac(); m = re.search(r'class="android.widget.EditText"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', x); a = list(map(int, m.groups())); bas(((a[0]+a[2])//2, (a[1]+a[3])//2))
sh("shell", "input", "text", "DenemeBey"); time.sleep(1); sh("shell", "input", "keyevent", "111"); time.sleep(1); resim("ad")
bas(bekle(r"^(Başla|Devam|Tamam|Yola çık|Başlayalım)", 20, "ad düğmesi")); time.sleep(4); resim("baskent")
W, H = map(int, re.search(r"(\d+)x(\d+)", sh("shell", "wm", "size")).groups())
for _ in range(8):   # başkente dön, günlük ödülü kapat
    x = agac(); k = bul(r"^(Al|Harika|Kapat|Tamam)$", x)
    if k: bas(k); continue
    if bul(r"^Kartlar$", x): break
    bas((int(W*.08), int(H*.09)))
resim("baskentte"); bas((int(W*.915), int(H*.09)))
y = bekle(r"^Güncelle$", 25); resim("ayarlar"); ag(True); bas(y)
print("onaylandı mı:", bool(bekle(r"indiriliyor|indi$|Update|Settings|İzin", 40))); resim("indiriliyor")
for _ in range(40):
    x = agac(); u = bul(r"^(Update|Güncelle)$", x) if "packageinstaller" in x else None; s = bul(r"^Settings$", x)
    if "packageinstaller" in x and s: resim("izin-ister"); bas(s); time.sleep(2); resim("izin"); bas(bekle(r"Allow from this source", 20)); time.sleep(2); continue
    if bul(r"Allow from this source", x):   # izin açıldı, geri dön
        g = bul(r"^(Navigate up|Back)$", x); bas(g) if g else sh("shell", "input", "keyevent", "4"); time.sleep(2); resim("izinden-donus"); continue
    if u: resim("kurma-ekrani"); bas(u); break
    k = bul(r"^Kurulum ekranını aç$", x)   # telefon izin verilince oyuna döndüyse
    if k and "packageinstaller" not in x: resim("oyuna-dondu"); bas(k); time.sleep(2); continue
    if bul(r"Güncellenemedi|Bakılamadı", x): resim("hata"); sys.exit("güncellenemedi")
    time.sleep(1.5)
t = time.time() + 120
while time.time() < t and surum() != G["yeni"]["kod"]: time.sleep(2)
resim("kuruldu"); open("cikti/son.xml", "w").write(agac()); assert surum() == G["yeni"]["kod"], f"sürüm {surum()}"
sh("shell", "am", "force-stop", PK); ag(False); sh("shell", "monkey", "-p", PK, "-c", "android.intent.category.LAUNCHER", "1"); bekle(r"DenemeBey", 90, "korunan ad"); resim("yeni-surum"); print("TAMAM", surum())
