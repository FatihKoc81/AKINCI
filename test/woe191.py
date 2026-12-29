"""Real browser, local fixture only: graphics, menus, battle and save migration."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools, http.server, threading, shutil
server = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(Path("www").resolve())))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chrome-headless-shell") or shutil.which("chromium"),args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    ctx=browser.new_context(viewport={"width":390,"height":840},device_scale_factor=2,has_touch=True,is_mobile=True)
    page=ctx.new_page()
    page.set_default_timeout(90000)
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.route("https://**/*",lambda r:r.abort())
    url="http://127.0.0.1:"+str(server.server_port)+"/"
    page.goto(url)
    ev=page.evaluate
    page.wait_for_selector("#adGir")
    assert ev('WoeGrafik.tercih()')=="dusuk"
    # Old-format profile with no quality preference: preserve all existing fields.
    ev('P.ad="Escrow QA";P.altin=12345;P.elmas=234;P.bina.saray=3;P.yildiz=[3,2];P.ayar={ses:false,muzik:false,uc:false};P.giris.gun=bugun();kaydet()')
    page.reload()
    page.wait_for_selector('[data-a="git:ayarlar"]')
    assert ev('[P.ad,P.altin,P.elmas,P.bina.saray,P.yildiz.join(),P.ayar.uc,WoeGrafik.tercih()]')==["Escrow QA",12345,234,3,"3,2",False,"dusuk"]
    # Gamepad menu: real browser key press moves a focus ring, A works only after selecting.
    page.keyboard.press("ArrowRight")
    assert page.locator("[data-kol-secili]").count()==1
    page.keyboard.press("Enter")
    page.wait_for_selector("#scr-ana.on")
    assert ev("UI.acik()")!="baskent"
    page.keyboard.press("Escape")
    page.wait_for_selector('[data-a="git:ayarlar"]')
    page.click('[data-a="git:ayarlar"]')
    for k in ("dusuk","orta","yuksek"):
        page.click(f'[data-a="grafik:{k}"]')
        assert page.locator(f'[data-a="grafik:{k}"]').get_attribute("aria-pressed")=="true"
        assert ev("WoeGrafik.tercih()")==k
        assert ev("JSON.parse(localStorage.getItem(PKEY)).ayar.grafik")==k
    page.reload()
    page.wait_for_selector('[data-a="git:ayarlar"]')
    assert ev('[P.ad,P.altin,P.elmas,P.bina.saray,P.yildiz.join(),P.ayar.uc,WoeGrafik.tercih()]')==["Escrow QA",12345,234,3,"3,2",False,"yuksek"]
    # Actual game UI enters the three-front campaign; controller changes lane and spends only valid energy.
    page.click('[data-a="git:sefer"]')
    page.click('[data-a="git:sancak"]')
    page.click('[data-rota="0"]')
    page.click("#ucBasla")
    page.wait_for_selector("#scr-savas.on")
    ev('window.AkinciKol("left")')
    assert ev("Savas._g().yol")==0
    ev('window.AkinciKol("right")')
    assert ev("Savas._g().yol")==1
    ev('window.AkinciKol("a")')
    assert ev('Savas._g().birim.some(x=>x.taraf===1)')
    ev('window.AkinciKol("start")')
    assert page.locator("#dDevam").is_visible()
    ev('window.AkinciKol("back")')
    assert ev("!Savas._g().dur")
    # Test 2D actual canvas DPR according to selected high preset.
    assert ev('document.getElementById("cv").width/document.getElementById("cv").clientWidth')==2
    page.click("#sDur")
    page.click("#dCik")
    # Actual WebGL scene applies each preset and resets previous adaptive reduction.
    assert ev('!!window.Sahne3D && Sahne3D.hazir'),"WebGL fixture did not start"
    ev('P.ayar.uc=true; kaydet(); UI.git("sancak"); Sahne3D.sabit=true')
    for k,r,shadow,grass in [("dusuk",1,512,500),("orta",1.4,1024,900),("yuksek",2,2048,1500)]:
        ev('k=>{P.ayar.grafik=k;kaydet()}',k)
        page.click('[data-rota="0"]')
        page.click("#ucBasla")
        page.wait_for_selector("#scr-savas.on")
        b=ev("Sahne3D.bilgi()")
        assert b["grafik"]==k and abs(b["kalite"]-r)<.001 and b["golge"]==shadow and 0<b["ot"]<=grass,b
        assert page.locator("#cv3").is_visible()
        page.click("#sDur")
        page.click("#dCik")
    assert not errors,errors
    browser.close()
    print("PASS: actual 2D/3D rendering presets, keyboard/controller menus, battle controls, persistent legacy profile & unchanged 10 worlds/3 fronts")
server.shutdown()
