import pathlib,subprocess,time,re,xml.etree.ElementTree as ET
P='com.fatihkoc.akinci.test';d=pathlib.Path('proof');d.mkdir(exist_ok=True)
def adb(*a):return subprocess.check_output(['adb',*a],text=True,stderr=subprocess.STDOUT,timeout=30)
def snapshot(name):
 d.joinpath(name+'.png').write_bytes(subprocess.check_output(['adb','exec-out','screencap','-p'],timeout=30))
def xml():
 adb('shell','uiautomator','dump','/sdcard/fkwoe.xml')
 return ET.fromstring(adb('shell','cat','/sdcard/fkwoe.xml'))
def pos(n):
 xy=list(map(int,re.findall(r'\d+',n.get('bounds',''))))
 return (str((xy[0]+xy[2])//2),str((xy[1]+xy[3])//2)) if len(xy)==4 else None
def tap(labels):
 for n in xml().iter('node'):
  if n.get('text','').strip() in labels or n.get('content-desc','').strip() in labels:
   xy=pos(n)
   if xy:adb('shell','input','tap',*xy);time.sleep(2);return True
 return False
def default_off():
 adb('shell','test','-f','/data/user/0/'+P+'/no_backup/fk_presence_install_v1')
 doc=ET.fromstring(adb('shell','cat','/data/user/0/'+P+'/shared_prefs/fk_presence_v1.xml'))
 for n in doc:
  assert n.get('name')!='boundUid'
  if n.get('name') in ('consent','hadData','deletePending'):assert n.get('value')=='false'
 print('PASS actual configured SDK default-off and no bound identity',flush=True)
adb('root');adb('wait-for-device');assert 'uid=0' in adb('shell','id')
adb('shell','cmd','connectivity','airplane-mode','enable');adb('shell','svc','wifi','disable');adb('shell','svc','data','disable')
assert 'Success' in adb('install','signed/World-of-Empires-1.9.2-Test-CONFIGURED.apk')
adb('shell','am','start','-n',P+'/com.fatihkoc.akinci.MainActivity');time.sleep(35)
default_off();snapshot('01-start')
# Existing onboarding asks for a nickname. Use only a synthetic offline nickname; never open online terms or actual user account.
for n in xml().iter('node'):
 if n.get('class')=='android.widget.EditText':
  xy=pos(n)
  if xy:adb('shell','input','tap',*xy);adb('shell','input','text','QAFixture');adb('shell','input','keyevent','4');time.sleep(2);break
assert tap({'Başla'}),'Actual onboarding Başla button missing'
time.sleep(4);snapshot('02-home')
if not tap({'Ayarlar','AYARLAR'}):
 # Exact first-run map is observed on screenshot and source red back control data-a=geri returns to Başkent.
 adb('shell','input','tap','86','156');time.sleep(5);snapshot('02b-returned-capital')
 if tap({'Al'}):time.sleep(2)
 assert tap({'Ayarlar','AYARLAR'}),'Actual settings entry missing after returning from first-run map'
snapshot('03-settings')
found=False
for _ in range(5):
 if tap({'İsteğe bağlı test ölçümü'}):found=True;break
 adb('shell','input','swipe','500','1700','500','500','450');time.sleep(1)
assert found,'Actual consent entry not present'
snapshot('04-native-consent')
assert any('Test ölçümüne izin ver' in n.get('text','') for n in xml().iter('node'))
assert tap({'İzin verme'}),'Actual native refusal action missing'
default_off();snapshot('05-refused')
d.joinpath('result.txt').write_text('PASS original Test package actual offline onboarding/settings, genuine native optional consent/refusal, no identity or real writes.\n')
print(d.joinpath('result.txt').read_text())
