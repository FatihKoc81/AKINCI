"""Independent Android native upgrade gate, exact existing signed APK, synthetic emulator only."""
import subprocess, re, time, pathlib, json, shlex
P="com.fatihkoc.akinci.test"
def adb(*args):
    return subprocess.check_output(["adb",*args],text=True,stderr=subprocess.STDOUT)
def info():
    x=adb("shell","dumpsys","package",P)
    uid=re.search(r'\buid:(\d+)',adb("shell","pm","list","packages","-U",P)).group(1)
    code=re.search(r'\bversionCode=(\d+)',x).group(1)
    name=re.search(r'\bversionName=([^\r\n]+)',x).group(1)
    first=re.search(r'\bfirstInstallTime=([^\r\n]+)',x).group(1)
    return dict(uid=uid,code=code,name=name,first=first)
def start():
    out=adb("shell","am","start","-W","-n",P+"/com.fatihkoc.akinci.MainActivity")
    print(out,flush=True);assert "Status: ok" in out and "Error" not in out
    time.sleep(28)
    pid=adb("shell","pidof",P).strip();assert pid.isdigit(),pid
    act=adb("shell","dumpsys","activity","activities")
    assert any(P in l and ("ResumedActivity" in l or "topResumedActivity" in l) for l in act.splitlines()),"Activity not resumed"
    return pid
def snap(label):
    pathlib.Path("native-"+label+".png").write_bytes(subprocess.check_output(["adb","exec-out","screencap","-p"]))
    try:
        adb("shell","uiautomator","dump","/sdcard/woe-basic.xml")
        raw=adb("shell","cat","/sdcard/woe-basic.xml")
        pathlib.Path("native-"+label+".xml").write_text(raw)
    except Exception: pass
def storage():
    # Force-stopped app: exact hashes of its WebView Local Storage files, not personal or live account data.
    root="/data/user/0/"+P+"/app_webview"
    result=adb("shell","find",root,"-type","f").splitlines()
    paths=sorted(p for p in result if "/Local Storage/leveldb/" in p and p.endswith((".ldb",".log","CURRENT","MANIFEST-000001")))
    assert paths,"No real WebView local-storage database opened"
    return {p:adb("shell","sha256sum "+shlex.quote(p)).split()[0] for p in paths}
adb("root");adb("wait-for-device")
assert "uid=0" in adb("shell","id"),"Synthetic emulator root unavailable"
old=info();print("OLD",old,flush=True)
assert old["code"]=="32" and old["name"]=="1.9.1",old
start();snap("old-launch")
adb("shell","am","force-stop",P)
old_db=storage()
print("Old WebView local-storage file count:",len(old_db),flush=True)
# Keep a marker in the local package data; actual WebView local-storage hashes also verified.
marker="/data/user/0/"+P+"/files/woe-qa-keep"
adb("shell","mkdir","-p","/data/user/0/"+P+"/files")
adb("shell",f"printf woe-qa-sentinel > {marker} && chown {old['uid']}:{old['uid']} {marker}")
assert adb("shell","cat",marker)=="woe-qa-sentinel"
assert "Success" in adb("install","-r","signed/World-of-Empires-1.9.2-Test-CONFIGURED.apk")
new=info();print("NEW",new,flush=True)
assert new["code"]=="33" and new["name"]=="1.9.2",new
assert (new["uid"],new["first"])==(old["uid"],old["first"]),(old,new)
assert adb("shell","cat",marker)=="woe-qa-sentinel"
for p,h in old_db.items():
    assert adb("shell","sha256sum "+shlex.quote(p)).split()[0]==h,"WebView local-storage file changed during install"
pid=start();snap("new-launch")
adb("shell","input","gamepad","keyevent","22")
adb("shell","input","gamepad","keyevent","96")
assert adb("shell","pidof",P).strip()==pid
snap("new-gamepad")
print("PASS exact old-to-new Android install, same UID/time, WebView local-storage bytes and marker preserved before launch, actual resumed launcher, gamepad dispatch did not crash",flush=True)

# The native SDK config must be actually read by the exact foreground app, but fresh consent remains OFF.
# Synthetic offline emulator only. Do not read auth token, UID or user data.
adb("shell","test","-f","/data/user/0/"+P+"/no_backup/fk_presence_install_v1")
import xml.etree.ElementTree as ET
raw=adb("shell","cat","/data/user/0/"+P+"/shared_prefs/fk_presence_v1.xml")
doc=ET.fromstring(raw)
for tag in doc:
    if tag.get("name") in ("consent","hadData","deletePending"):
        assert tag.get("value")=="false", "Unexpected enabled/pending measure"
    assert tag.get("name") != "boundUid", "Unexpected identity before opt-in"
print("PASS actual native config read, install sentinel, consent OFF, no identity before opt-in",flush=True)

def node_tap(labels):
    adb("shell","uiautomator","dump","/sdcard/woe-qa-access.xml")
    doc=ET.fromstring(adb("shell","cat","/sdcard/woe-qa-access.xml"))
    for n in doc.iter("node"):
        a=n.get("text","").strip();b=n.get("content-desc","").strip()
        if a in labels or b in labels:
            xy=list(map(int,re.findall(r'\d+',n.get("bounds",""))))
            if len(xy)==4:
                adb("shell","input","tap",str((xy[0]+xy[2])//2),str((xy[1]+xy[3])//2));time.sleep(2);return True
    return False
# Settings button may be below fold. Capture a genuine accessible settings or failure evidence, never report guessed pass.
if node_tap({"Ayarlar","AYARLAR"}):
    for _ in range(5):
        if node_tap({"İsteğe bağlı test ölçümü"}): break
        adb("shell","input","swipe","450","1800","450","500","400");time.sleep(1)
    snap("consent-preview")
    if node_tap({"İzin verme"}):
        print("PASS actual consent dialog explicitly refused; no opt-in",flush=True)
        snap("consent-refused")
    else: print("HOLD UX: native consent dialog not accessible; inspect real evidence",flush=True)
else: print("HOLD UX: settings entry not accessible; inspect real evidence",flush=True)
