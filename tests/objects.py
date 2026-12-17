"""Check object picking using projected world coordinates in a browser."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':1060,'height':720},device_scale_factor=.8)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.goto('http://127.0.0.1:8111/traumwohnung.html')
    page.wait_for_selector('#loading[hidden]',state='attached',timeout=60000)
    ev=page.evaluate
    ev("async()=>{window.cam=await import('./wohnung/main.js');window.model=await import('./wohnung/model.js')}")
    tests={
        4:{'pc':[-1.57,1.6,-6.27],'ps5':[-3.9,1.4,-5.93],'switch':[-2.64,.92,-2.83],'switch2':[-.82,.92,-2.83]},
        3:{'music':[-6.9,1.15,-6.21],'spotify':[-6.75,1.98,-6.77]},
        5:{'calendar':[2.46,1.95,-6.75],'lamp':[3.77,1.52,-6.03]},
        7:{'bath':[6.02,.92,-3.67]},
        6:{'coffee':[-7.18,1.65,-1.7],'date':[-5.54,.99,2.8]},
        1:{'door':[-2.94,1.2,1],'fire':[1.87,.63,-1.05],'tv':[-.64,1.49,-1.38]},
        2:{'album':[5.5,1.34,.92],'letter':[6.62,1.27,.93],'anniversary':[6,1.27,2]},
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
            if key!=found:
                errors.append([key,found])
    print('errors',errors)
    assert not errors
    browser.close()
