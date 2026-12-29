"""Run in actual Android emulator, preserving install identity and the local player name."""
import subprocess, re, time, xml.etree.ElementTree as ET, pathlib
PKG="com.fatihkoc.akinci.test"
def adb(*args):
    return subprocess.check_output(["adb",*args],text=True,stderr=subprocess.STDOUT)
def info():
    x=adb("shell","dumpsys","package",PKG)
    uid=adb("shell","pm","list","packages","-U",PKG)
    u=re.search(r"\buid:(\d+)",uid)
    assert u,uid
    vals={"userId":u.group(1)}
    for key in ("versionCode","versionName","firstInstallTime"):
        m=re.search(r"\b"+key+r"=([^\r\n]+)",x)
        assert m,key
        vals[key]=m.group(1).strip().split(" ")[0] if key=="versionCode" else m.group(1).strip()
    print("Package info:",vals,flush=True)
    return vals
def xml():
    adb("shell","uiautomator","dump","/sdcard/woe-qa.xml")
    t=adb("shell","cat","/sdcard/woe-qa.xml")
    return ET.fromstring(t[t.index("<?xml"):])
def locate(pattern,seconds=90):
    until=time.monotonic()+seconds
    while time.monotonic()<until:
        try:
            last=xml()
            for n in last.iter('node'):
                desc=(n.get('text','')+" "+n.get('content-desc','')).strip()
                if re.search(pattern,desc,re.I): return n
        except Exception: pass
        time.sleep(1)
    pathlib.Path("native-woe-last.xml").write_text(ET.tostring(last,encoding='unicode') if 'last' in locals() else "No UI")
    raise AssertionError("Not present: "+pattern)
def tap(n):
    x1,y1,x2,y2=map(int,re.findall(r'\d+',n.get('bounds')))
    adb("shell","input","tap",str((x1+x2)//2),str((y1+y2)//2))
def launch():
    adb("shell","am","force-stop",PKG)
    adb("shell","monkey","-p",PKG,"-c","android.intent.category.LAUNCHER","1")
def pad(key):
    adb("shell","input","gamepad","keyevent",str(key))
def initial():
    launch()
    n=locate("Örn\\. Sefer Bey|Sefer Bey")
    tap(n);adb("shell","input","text","QA191")
    adb("shell","input","keyevent","4")
    tap(locate("^Başla$"))
    # Name is committed before the optional world picker. Stop and relaunch to return to the capital.
    time.sleep(2);launch()
    locate("QA191")
    if exists("Hoş geldin"):
        tap(locate("^Al$"))
    locate("QA191")
def exists(pat):
    try:return any(re.search(pat,(n.get('text','')+" "+n.get('content-desc','')).strip(),re.I) for n in xml().iter('node'))
    except:return False
def home():
    launch()
    locate("QA191")
    if exists("Hoş geldin"):
        tap(locate("^Al$"))
    locate("QA191")
old=info()
assert old["versionCode"]=="30" and old["versionName"]=="1.9.0",old
initial()
install=adb("install","-r","signed/World-of-Empires-1.9.1-Test.apk")
assert "Success" in install,install
new=info()
assert new["versionCode"]=="32" and new["versionName"]=="1.9.1",new
assert (old["userId"],old["firstInstallTime"])==(new["userId"],new["firstInstallTime"]),(old,new)
home()
# Source=GAMEPAD: real Android dispatcher, no test-only bridge. First directional selects profile,
# A opens it, B navigates back. The old profile name is still present after upgrade.
pad(22)
pad(96)
locate("^Karakterlerim$")
pad(97)
locate("QA191")
tap(locate("^Ayarlar$"))
locate("Grafik kalitesi")
tap(locate("^Yüksek$"))
locate("^Yüksek$")
home()
tap(locate("^Ayarlar$"))
locate("Grafik kalitesi")
# Genuine same package, original data and user-facing settings are reachable.
print("PASS: signed 30 -> 32 same UID and install time, saved profile, Android GAMEPAD A/B and new settings")
