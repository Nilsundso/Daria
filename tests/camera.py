"""Simulate pointer, touch and keyboard input against a local test server."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.goto('http://127.0.0.1:8111/traumwohnung.html')
    page.wait_for_selector('#loading[hidden]',state='attached',timeout=60000)
    ev=page.evaluate
    ev("async()=>{window.cam=await import('./wohnung/main.js');window.model=await import('./wohnung/model.js')}")
    def frames(n=3):
        ev('n=>new Promise(resolve=>{function tick(){if(--n<=0)resolve();else requestAnimationFrame(tick)}tick()})',n)
    def nav(text):
        page.get_by_role('button',name=text,exact=True).tap()
        frames(6)
    def position(x,y,z):
        return ev("""([x,y,z])=>{const v=cam.camera.position.clone().set(x,y,z).project(cam.camera)
        const clientX=(1+v.x)*innerWidth/2,clientY=(1-v.y)*innerHeight/2
        return [clientX,clientY,cam.at({clientX,clientY})]}""",[x,y,z])
    assert ev("document.querySelector('nav').scrollWidth<=innerWidth")
    nav('Wohnen')
    x,y,item=position(-.64,1.49,-1.92)
    print('TV',x,y,item)
    assert item=='tv'
    page.touchscreen.tap(x,y)
    page.wait_for_function("document.querySelector('dialog').open",timeout=12000)
    assert ev("model.state.tv && document.querySelector('dialog').open")
    page.locator('#close').tap()
    frames()
    x,y,item=position(1.87,.63,-2.05)
    assert item=='fire'
    page.touchscreen.tap(x,y)
    page.wait_for_function("document.querySelector('dialog').open",timeout=12000)
    assert ev("!model.state.fire")
    page.locator('#close').tap()
    print('Touch selection OK')
    cdp=page.context.new_cdp_session(page)
    def touch(kind,points):
        cdp.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':[{'id':i,'x':x,'y':y} for i,(x,y) in enumerate(points)]})
    before=ev('cam.orbit.getAzimuthalAngle()')
    touch('Start',[(135,400)])
    touch('Move',[(257,433)])
    touch('End',[])
    frames()
    assert abs(ev('cam.orbit.getAzimuthalAngle()')-before)>.01
    zoom=ev('cam.camera.zoom')
    touch('Start',[(155,390),(235,390)])
    touch('Move',[(110,420),(280,420)])
    touch('End',[])
    frames()
    assert ev('cam.camera.zoom')>zoom
    assert not ev("document.querySelector('dialog').open")
    print('Swipe and pinch OK')
    nav('Übersicht')
    page.set_viewport_size({'width':990,'height':660})
    frames()
    before=ev("cam.camera.zoom")
    page.mouse.move(440,300)
    page.mouse.wheel(0,-150)
    frames()
    assert ev("cam.camera.zoom")>before
    before=ev("cam.orbit.target.x")
    page.keyboard.press('ArrowRight')
    assert ev("cam.orbit.target.x")!=before
    print('Wheel and keyboard OK')
    page.locator('#tools button').first.click()
    for i,choice in enumerate(['Nacht','Schnee','Winter']):
        page.locator('select').nth(i).select_option(label=choice)
    page.locator('#close').click()
    frames(6)
    assert ev("model.state.night>.7 && model.state.weather===2 && model.state.season===3")
    print('Night and snow OK')
    print('errors',errors)
    assert not errors
    browser.close()
