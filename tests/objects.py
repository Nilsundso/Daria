"""Check object picking using projected world coordinates in a browser."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':1060,'height':720},device_scale_factor=.8)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.goto('http://127.0.0.1:8111/')
    page.wait_for_selector('#loading[hidden]',state='attached',timeout=60000)
    ev=page.evaluate
    ev("async()=>{window.cam=await import('./wohnung/main.js');window.model=await import('./wohnung/model.js')}")
    tests={
        4:{'pc':[-4.616,1.485,-5.47],'switch':[-4.811,1.024,-5.105],'switch2':[-3.363,1.024,-5.105]},
        3:{'music':[-4.912,.94,4.494],'shelf':[-5.4,2.4,5.51],'boards':[-5.4,2.79,5.51],'seat':[-4.59,1.1,6.26]},
        5:{'door':[3.94,1.5,-1.42],'date':[2.15,2.14,-3.63],'calendar':[3.83,1.87,-.419]},
        7:{'bath':[3.038,.12,-7.051]},
        6:{'cooking':[4.472,1.52,3.36],'date':[2.74,1.66,3.95]},
        1:{'ps5':[-5.113,.59,1.922],'fire':[-4.172,.846,2.671],'tv':[-5.4,1.82,1.922],'spotify':[-5.33,1.056,.522], 'lamp':[-1.249,1.77,.577]},
        2:{'album':[-3.753,1.391,-2.209],'note':[-2.749,1.337,-2.129],'anniversary':[-3.18,1.22,-1.15]}
    }
    for i,targets in tests.items():
        ev("""async i=>{
        document.querySelectorAll('nav button')[i].click()
        dispatchEvent(new Event('resize'))
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
        }""",i)
        if i==4 and os.getenv('SHOT'):
            page.screenshot(path=os.environ['SHOT'],quality=91)
        for key,xyz in targets.items():
            found=ev("""pos=>{
            const v=cam.camera.position.clone().set(...pos).project(cam.camera)
            const item=cam.at({clientX:(1+v.x)*innerWidth/2,clientY:(1-v.y)*innerHeight/2})
            if(typeof item==='object')return item.door?'door':'lamp'
            return item}""",xyz)
            print(key,found)
            if {'seat':'music','note':'anniversary'}.get(key,key)!=found:
                errors.append([key,found])
    print('errors',errors)
    assert not errors
    browser.close()
