"""Browser suite for V3. Serve the repository root on port 8111, SHOTS is optional."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


def smoke(page, width, height):
    page.set_viewport_size(dict(width=width, height=height))
    base = os.getenv('BASE_URL', 'http://127.0.0.1:8111/').rstrip('/') + '/'
    page.goto(base + '?welt=zuhause')
    ev = page.evaluate

    def button(name, scope='body'):
        page.locator(scope).get_by_role('button', name=name, exact=True).click()

    def ready(world):
        page.wait_for_selector('#loading[hidden]', state='attached', timeout=60000)
        expect(page.locator('body')).to_have_attribute('data-world', world)
        ev("""async()=>{window.home=await import('./wohnung/main.js')
              window.data=await import('./wohnung/welten/save.js')
              window.ui=await import('./wohnung/interface.js')
              window.model=await import('./wohnung/model.js')}""")
        assert ev('home.ctx.save()')
        assert ev('document.querySelectorAll("body>canvas").length===1')

    def switch(world, name):
        button('Welten', '#tools')
        expect(page.locator('.landscapes img')).to_have_count(3)
        page.wait_for_function("[...document.querySelectorAll('.landscapes img')].every(i=>i.naturalWidth>0)")
        screenshot('auswahl-' + world)
        with page.expect_navigation(wait_until='domcontentloaded'):
            button(name, '.landscapes')
        ready(world)

    def screenshot(name):
        path = os.getenv('SHOTS')
        if path:
            Path(path).mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(Path(path) / f'{width}-{name}.jpg'),quality=92)

    def pose_at(status, room, shot, seconds):
        # Advance only the application clock. Rendering still uses the
        # browser's WebGL framebuffer at the selected viewport size.
        ev("""([status,room,seconds])=>{
          if(!data.game.speed)document.querySelector('#life [aria-label="Weiter"]').click()
          const now=document.querySelector('#now')
          for(let n=0;n<300 && now.textContent!==status;n++) home.ctx.step(.1)
          if(now.textContent!==status)throw Error(now.textContent)
          if(!home.ctx.save())throw Error('Spielstand')
          const elapsed=data.local.agenda[0][0].elapsed
          if(elapsed>seconds)throw Error('Zeitpunkt verpasst')
          home.ctx.step((seconds-elapsed)/data.game.speed)
          document.querySelector('#life [aria-label="Pause"]').click()
          home.ctx.view.focus(room,true)
        }""", [status, room, seconds])
        assert ev('data.game.speed===0 && home.ctx.save()')
        expect(page.locator('#now')).to_have_attribute('data-phase','active')
        ev('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
        screenshot(shot)

    def finish_activity():
        button('Weiter', '#life')
        ev("""()=>{
          const now=document.querySelector('#now')
          for(let n=0;n<90 && now.dataset.phase!=='idle';n++)home.ctx.step(.1)
          if(now.dataset.phase!=='idle')throw Error(now.textContent)
        }""")

    def activity(label, status, room, shot):
        button('Tagesablauf', '#life')
        button(label, 'main')
        pose_at(status, room, shot, 2.2)
        finish_activity()

    def shelf(world):
        ev("ui.action('shelf')")
        page.wait_for_function('home.shelf.active && home.camera.layers.mask===2')
        expect(page.locator('.shelf-list button')).to_have_count(58)
        page.locator('#shelf input').fill('Orbitals')
        page.locator('.shelf-list button').first.click()
        page.wait_for_function("""async()=>{
          const {anchor}=await import('./wohnung/regal/furniture.js')
          return ['front','back'].every(side=>anchor.getObjectByName('Ausgewählte Hülle')
                       .getObjectByName(side)?.material.map?.image?.naturalWidth)
        }""")
        button('Rückseite', '#shelf')
        screenshot('regal-' + world)
        button('Zurück ins Regal', '#shelf')
        button('Wohnung', '#shelf')
        page.wait_for_function('!home.shelf.active')

    ready('zuhause')
    assert not ev('data.local.people')
    screenshot('zuhause')
    shelf('zuhause')
    switch('traum', 'Traumleben')
    screenshot('traum')
    button('Welten', '#tools')
    button('Figuren gestalten', 'main')
    page.locator('.controls input[type=text]').fill('Testfigur')
    button('Gesicht', '.sections')
    button('Gesicht', '.studio-stage')
    screenshot('gesicht')
    button('Übernehmen', '.confirm')
    assert ev("data.game.avatars[0].name==='Testfigur'")
    activity('Händchen halten', 'Händchen halten', 1, 'haende')
    activity('Zusammen kochen', 'Kochen', 0, 'kochen')
    assert ev('data.local.dinners===1')
    activity('Zusammen essen', 'Essen', 1, 'essen')
    assert ev('data.local.dinners===0 && data.game.bond===3')
    assert ev("home.ctx.interact('cooking')")
    button('Rezept auswählen', 'main')
    button('Süßes', '.filters')
    expect(page.locator('.idea-grid button')).to_have_count(3)
    page.locator('.idea-grid button').filter(has_text='Bananen-Pancakes').click()
    screenshot('rezept')
    button('Dieses Rezept zusammen kochen', 'main')
    pose_at('Kochen · Bananen-Pancakes', 0, 'wenden', 3.57)
    assert ev("Math.abs(model.scene.getObjectByName('Bananen-Pancakes · Zubereitung').rotation.z + Math.PI/2)<.00001")
    finish_activity()
    assert ev("data.local.dishes[0]==='pancakes'")
    assert ev("home.ctx.interact('supper')")
    button('Zusammen essen', 'main')
    pose_at('Essen · Bananen-Pancakes', 1, 'hinsetzen', 1.32)
    assert ev("model.rooms[1].chairs.every(c=>Math.abs(c.position.z)===1.29)")
    pose_at('Essen · Bananen-Pancakes', 1, 'pancakes', 2.62)
    assert ev("model.rooms[1].chairs.every(c=>Math.abs(c.position.z)===.89)")
    assert ev("model.scene.getObjectByName('Essgabel-1').visible")
    finish_activity()
    assert ev('!data.local.dishes && data.local.dinners===0 && data.game.bond===5')
    assert ev("home.ctx.interact('cooking')")
    button('Rezept auswählen', 'main')
    page.locator('.idea-grid button').filter(has_text='Gnocchi vom Blech').click()
    button('Dieses Rezept zusammen kochen', 'main')
    pose_at('Kochen · Gnocchi vom Blech', 0, 'backwagen', 2.23)
    assert ev('model.rooms[0].oven.drawer.position.z===.39')
    pose_at('Kochen · Gnocchi vom Blech', 0, 'im-ofen', 3.5)
    assert ev('model.rooms[0].oven.coils.visible')
    finish_activity()
    activity('Zusammen essen', 'Essen · Gnocchi vom Blech', 1, 'gnocchi')
    assert ev('!data.local.dishes && data.local.dinners===0 && data.game.bond===7')
    button('Einrichten', '#camera')
    button('Hocker', '#builder')
    coords=ev("""()=>{const v=home.camera.position.clone().set(0,0,2).project(home.camera)
        return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]}""")
    page.mouse.click(*coords)
    assert ev('data.local.furniture.length===1')
    button('Rückgängig', '#builder')
    assert ev('!data.local.furniture.length')
    button('Wiederholen', '#builder')
    button('Fertig', '#builder')
    shelf('traum')
    switch('block', 'Blockabenteuer')
    assert ev("data.game.avatars[0].name==='Testfigur'")
    assert ev('!data.local.furniture.length')
    screenshot('block')
    shelf('block')
    button('Erkunden', '#coast')
    page.keyboard.press('i')
    page.locator('.stock input').fill('Spiele')
    expect(page.locator('.cargo button:visible')).to_have_count(1)
    page.locator('.stock select').select_option(index=4)
    button('Spielekiste', '.cargo')
    page.wait_for_function('home.ctx.mode.walking && document.querySelector("#targetName").textContent')
    page.keyboard.press('e')
    page.wait_for_function('document.querySelector("#targetName").textContent==="Spielekiste"')
    screenshot('spielekiste')
    button('Benutzen', '#coast')
    page.keyboard.press('e')
    page.wait_for_function('home.shelf.active && home.camera.layers.mask===2')
    expect(page.locator('.shelf-list button')).to_have_count(58)
    button('Wohnung', '#shelf')
    page.wait_for_function('!home.shelf.active')
    button('Erkunden', '#coast')
    page.wait_for_function('document.querySelector("#targetName").textContent==="Spielekiste"')
    button('Abbauen', '#coast')
    page.keyboard.press('e')
    page.wait_for_function('Object.keys(data.local.changes).length===0')
    page.keyboard.press('i')
    button('Schiefer', '.cargo')
    page.wait_for_function('home.ctx.mode.walking')
    page.keyboard.press('e')
    page.wait_for_function('Object.keys(data.local.changes).length===1')
    screenshot('bauen')
    page.keyboard.press('Escape')
    switch('traum', 'Traumleben')
    assert ev('data.local.furniture.length===1')
    switch('block', 'Blockabenteuer')
    assert ev('Object.values(data.local.changes)[0]===2')
    assert ev('data.local.hotbar[3]===35 && data.local.bag[35]===1')
    switch('zuhause','Unser Zuhause')
    assert ev('!data.local.people && !data.local.furniture.length')


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                               args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    for size in [(1250,800),(390,844)]:
        page=browser.new_page(reduced_motion='reduce',has_touch=size[0]<500)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
        page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
        smoke(page,*size)
        assert not errors,errors
        print('Welten, Regal, Figuren, Einrichtung und Blöcke',size,'OK')
        page.close()
    browser.close()
