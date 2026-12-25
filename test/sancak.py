"""Depo kökünde python test/sancak.py (playwright ve Chromium)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chrome-headless-shell') or shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':360,'height':800},has_touch=True,is_mobile=True)
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.route('https://**/*',lambda route:route.abort())
    page.goto(Path('www/index.html').resolve().as_uri())
    ev=page.evaluate
    worlds=ev('Mantik.CIHAN.sunucular.map(id=>[id,Mantik.SUNUCULAR[id].ad,Mantik.SUNUCULAR[id].yil])')
    assert worlds==[[f's{i+1}',name,1300 if i<4 else 1451 if i<7 else 1520] for i,name in enumerate(['Atlas', 'Orion', 'Nova', 'Titan', 'Aurora', 'Phoenix', 'Eclipse', 'Zenith', 'Valhalla', 'Elysium'])]
    page.wait_for_selector('#adGir')
    ev('P.ad="Deneme"; P.yildiz=[3,2]; kaydet(); UI.modalKapat(); UI.git("baskent")')
    ev('UI.git("saltanatAna")')
    for y,count in [(1300,4),(1451,3),(1520,3),(0,10)]:
        page.click(f'[data-cag="{y}"]')
        assert page.locator('.diyar[data-a^="sunGir:yerel"]:visible').count()==count
    ev('UI.geri()')
    page.click('[data-a="git:sefer"]')
    assert page.locator('.ucDavet').last.inner_text().startswith('Sırpsındığı')
    page.click('[data-a="git:sancak"]')
    assert page.locator('[data-rota]').count()==2
    page.click('[data-rota="0"]')
    page.click('#ucBasla')
    page.wait_for_timeout(400)
    assert ev('Savas._g().t>0')
    page.click('#sDur')
    page.click('#dCik')
    assert ev('!P.sancak')
    ev('Savas.baslat=c=>window.cfg=c')
    def start(risk):
        page.click(f'[data-rota="{risk}"]')
        page.click('#ucBasla')
    def finish(win):
        ev('win=>{for(let i=0;i<2;i++)cfg.bitti(win,win?3:0,{olu:8,kayip:2,sure:50})}',win)
        page.click('#ucSon')
    start(1)
    finish(False)
    assert ev('P.altin===1500')
    start(0)
    finish(True)
    assert ev('P.altin===1590 && JSON.parse(localStorage.getItem(PKEY)).sancak.yol.length===1')
    ev('P=JSON.parse(localStorage.getItem(PKEY));UI.yenile()')
    start(1)
    assert ev('cfg.bizCanCarpan===1.15')
    finish(True)
    start(0)
    assert ev('cfg.can===730')
    finish(True)
    assert ev('P.altin===1970 && P.elmas===150 && P.zafer===3 && P.yildiz.join()==="3,2"')
    assert page.locator('.uc article').count()==3
    ev('gorevArt("g_sandik");UI.git("gorevler")')
    page.click('[data-a="topluAl:gunluk"]')
    assert ev('P.altin===2970 && P.elmas===210')
    assert not page.locator('[data-a="topluAl:gunluk"]').count()
    ev('P.sancak.gun="eski";UI.git("etkinlik")')
    page.click('[data-a="git:sancak"]')
    start(0)
    ev('bugun=()=>"2027-1-1";cfg.bitti(true,3,{})')
    assert ev('P.altin===2970 && !P.sancak.yol[3]')
    assert not errors,errors
    print('OK')
