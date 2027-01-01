"""Browser suite for V3. Serve the repository root on port 8111, SHOTS is optional."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


def smoke(page, width, height, compare=None):
    page.set_viewport_size(dict(width=width, height=height))
    base = os.getenv('BASE_URL', 'http://127.0.0.1:8111/').rstrip('/') + '/'
    page.goto(base + '?welt=' + (compare or 'zuhause'))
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

    def screenshot(name, editor=False):
        path = os.getenv('SHOTS')
        if path:
            Path(path).mkdir(parents=True, exist_ok=True)
            filename = f'{width}-{compare}-{name}' if compare else f'{width}-{name}'
            dest = str(Path(path) / f'{filename}.jpg')
            if editor:
                page.locator('.studio-stage canvas').screenshot(
                    path=dest, quality=92, style='.studio-stage div {visibility:hidden!important}')
            elif compare:
                page.screenshot(path=dest, quality=92,
                                style='body > :not(canvas) {visibility:hidden!important}')
            else:
                page.screenshot(path=dest, quality=92)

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

    def closeup(label, shot, world_point, action=None):
        button('Kamerawinkel', '#camera')
        button(label, 'main')
        page.wait_for_function("""([xyz,action])=>{
          const point=home.camera.position.clone().fromArray(xyz).project(home.camera)
          return data.game.speed===0 && home.camera.zoom>4.5 &&
            Math.abs(point.x)<.8 && Math.abs(point.y)<.7 &&
            (!action || home.at({clientX:(1+point.x)*innerWidth/2,clientY:(1-point.y)*innerHeight/2})===action)
        }""",arg=[world_point,action])
        page.wait_for_function("""async()=>{
          const p=home.camera.position.clone(), z=home.camera.zoom
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
          return p.distanceTo(home.camera.position)<.001 && Math.abs(z-home.camera.zoom)<.001
        }""")
        screenshot(shot)

    def finish_activity():
        button('Weiter', '#life')
        ev("""()=>{
          const now=document.querySelector('#now')
          for(let n=0;n<260 && now.dataset.phase!=='idle';n++)home.ctx.step(.1)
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

    if compare:
        # Use a new browser context for each world, with the same two default
        # characters, clock, viewport and lighting. Keep the playthrough separate.
        ready(compare)
        assert ev("!!document.querySelector('body>canvas').getContext('webgl2')")
        assert ev("data.local.sun === 1 && data.game.speed === 1")
        ev("""async()=>{
          home.ctx.view.setQuality(2)
          const garden=await import('./wohnung/garden.js')
          garden.season(1)
          home.ctx.view.season(1)
        }""")
        if not ev('data.local.people'):
            button('Figuren und Alltag', '#camera')
            button('Figuren einblenden', 'main')
        button('Pause', '#life')
        for room, view in [(-1, 'uebersicht'), (1, 'wohnzimmer')]:
            ev('room => home.ctx.view.focus(room,true)', room)
            ev('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
            screenshot(view)
        button('Welten', '#tools')
        expect(page.locator('.landscapes')).to_contain_text('Knetmodus (Klassik)')
        button('Figuren gestalten', 'main')
        assert ev("document.querySelector('.studio-stage select').selectedIndex===Object.keys(data.worlds).indexOf(data.world)")
        for mode in ['ganzkoerper','portraet']:
            if mode == 'portraet':
                button('Gesicht', '.studio-stage')
            for i in [0,1]:
                page.locator('.choices button').nth(i).click()
                screenshot(f'{mode}-{i}', editor=True)
        page.locator('.choices button').first.click()
        button('Übernehmen', '.confirm')
        assert ev("home.ctx.interact('cooking')")
        button('Zusammen kochen', 'main')
        pose_at('Kochen', 0, 'kueche', 2.2)
        assert ev('data.local.agenda.every(([q])=>q.key==="cook" && Math.abs(q.elapsed-2.2)<.001)')
        finish_activity()
        assert ev("home.ctx.interact('music')")
        button('Zusammen tanzen', 'main')
        pose_at('Tanzen', 3, 'tanz', 2.66)
        closeup('Tanz aus der Nähe', 'tanz-detail', [-2.2, 1, 5.6])
        finish_activity()
        assert ev("home.ctx.save() && data.game.bond===2 && !data.local.agenda")
        if compare == 'traum':
            assert ev("home.ctx.interact('pages')")
            button('Im Sessel lesen', 'main')
            pose_at('Im Sessel lesen', 3, 'lesen', 3.1)
            closeup('Lesesessel aus der Nähe', 'lesesessel', [-4.3,1,6.2])
            closeup('Buch auf dem Couchtisch', 'couchtisch', [-3.93,.695,2.228], 'pages')
            finish_activity()
        return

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
    button('Pause', '#life')
    closeup('Plattenspieler aus der Nähe', 'musik', [-4.912,.897,4.494], 'music')
    button('Lied 1 abspielen', '#actions')
    page.wait_for_function("document.querySelector('audio').currentTime > .2 && model.state.music")
    button('Lied 1 pausieren', '#actions')
    page.wait_for_function("document.querySelector('audio').paused && !model.state.music")
    button('Nächstes Lied', '#actions')
    page.wait_for_function("document.querySelector('audio').dataset.track==='1' && document.querySelector('audio').currentTime>.8 && model.state.music")
    screenshot('plattenspieler')
    button('Lied 2 pausieren', '#actions')
    button('Weiter', '#life')
    assert ev("home.ctx.interact('fridge')")
    button('Snack auswählen', 'main')
    button('Gurkentaler', 'main')
    pose_at('Snack zubereiten · Gurkentaler', 0, 'kuehlschrank', 1.04)
    assert ev("model.scene.getObjectByName('Kühlschranktür').rotation.y < -.46")
    closeup('Kühlschrank aus der Nähe', 'snack-zubereitung', [2.84,1.65,4.09], 'fridge')
    pose_at('Snack essen · Gurkentaler', 1, 'snack', 2.49)
    assert ev("model.scene.getObjectByName('Häppchen-0').visible && !data.local.dinners")
    finish_activity()
    assert ev("!model.scene.getObjectByName('Snackteller') && !data.game.bond")
    activity('Händchen halten', 'Händchen halten', 1, 'haende')
    button('Tagesablauf', '#life')
    button('Zusammen kochen', 'main')
    pose_at('Kochen', 0, 'kochen', 2.2)
    pose_at('Anrichten', 0, 'schoepfen', 3.32)
    assert ev("[0,1].every(i=>model.scene.getObjectByName('Gießstrahl-'+i).visible) && !data.local.dinners")
    closeup('Herd von oben', 'herd-nah', [5.565,1.37,5.336], 'cooking')
    finish_activity()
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
    closeup('Esstisch aus der Nähe', 'essen-nah', [.183,1.043,5.53], 'supper')
    finish_activity()
    assert ev('!data.local.dishes && data.local.dinners===0 && data.game.bond===5')
    assert ev("home.ctx.interact('cooking')")
    button('Rezept auswählen', 'main')
    page.locator('.idea-grid button').filter(has_text='Gnocchi vom Blech').click()
    button('Dieses Rezept zusammen kochen', 'main')
    pose_at('Backblech belegen · Gnocchi vom Blech', 0, 'belegen', 1.8)
    assert ev("model.scene.getObjectByName('Backform-0').getWorldPosition(home.ctx.camera.position.clone()).y > 1.24")
    pose_at('Backen · Gnocchi vom Blech', 0, 'backwagen', 2.23)
    assert ev('model.rooms[0].oven.drawer.position.z===.39')
    pose_at('Backen · Gnocchi vom Blech', 0, 'einschieben', 4.68)
    assert ev("model.scene.getObjectByName('Blechheber-0').visible")
    pose_at('Backen · Gnocchi vom Blech', 0, 'im-ofen', 7.5)
    assert ev('model.rooms[0].oven.coils.visible')
    pose_at('Backen · Gnocchi vom Blech', 0, 'herausheben', 10.28)
    assert ev("model.scene.getObjectByName('Blechheber-1').visible && !data.local.dinners")
    tray = ev("model.scene.getObjectByName('Backblech').getWorldPosition(home.camera.position.clone()).toArray()")
    closeup('Backofen von der Seite', 'ofen-nah', tray, 'cooking')
    pose_at('Backen · Gnocchi vom Blech', 0, 'abgestellt', 13.13)
    assert ev("Math.abs(model.scene.getObjectByName('Backblech').getWorldPosition(home.ctx.camera.position.clone()).y-1.15)<1e-6")
    pose_at('Anrichten · Gnocchi vom Blech', 0, 'anrichten', 2.52)
    assert ev("model.scene.getObjectByName('Servierheber-0').visible && !data.local.dinners")
    pose_at('Servieren · Gnocchi vom Blech', 1, 'servieren', 1.85)
    assert ev("data.local.dinners===1 && model.scene.getObjectByName('Serviergriff-0-0').visible")
    pose_at('Servieren · Gnocchi vom Blech', 1, 'gedeckt', 2.95)
    assert ev("model.scene.getObjectByName('Portion-1').position.y===1.015")
    finish_activity()
    activity('Zusammen essen', 'Essen · Gnocchi vom Blech', 1, 'gnocchi')
    assert ev('!data.local.dishes && data.local.dinners===0 && data.game.bond===7')
    assert ev("home.ctx.interact('tv')")
    button('Kino zu zweit','main')
    pose_at('Filmabend', 1, 'filmabend', 14.5)
    assert ev("model.rooms[1].screen.material.map.image===document.querySelector('#cinema canvas')")
    button('Großbild', '#life')
    expect(page.locator('#cinema')).to_be_visible()
    screenshot('abend-am-see')
    button('Weiter', '#cinema')
    page.wait_for_function('data.game.speed>0')
    button('Pause', '#cinema')
    button('Zurück zum Sofa', '#cinema')
    expect(page.locator('#cinema')).to_be_hidden()
    finish_activity()
    assert ev('data.game.bond===8 && !document.querySelector("#cinema")')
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
        for world in ([None,'zuhause','traum'] if os.getenv('SHOTS') else [None]):
            page=browser.new_page(reduced_motion='reduce',has_touch=size[0]<500)
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
            page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
            smoke(page,*size,compare=world)
            assert not errors,errors
            print(world or 'Welten, Regal, Figuren, Einrichtung und Blöcke',size,'OK')
            page.close()
    browser.close()
