"""Run against the apartment served on port 8111, with Playwright and WebGL 2."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'),
                                 args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 950, 'height': 620}, has_touch=True,
                            reduced_motion='reduce', device_scale_factor=.8)
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('request', lambda r: requests.append(r.url) if '/assets/games/' in r.url else None)
    page.goto('http://127.0.0.1:8111/')
    page.wait_for_selector('#loading[hidden]', state='attached', timeout=60000)
    ev = page.evaluate
    ev("""async () => {
        window.cam = await import('./wohnung/main.js')
        window.ui = await import('./wohnung/interface.js')
        window.games = (await import('./wohnung/regal/collection.js')).games
        window.anchor = (await import('./wohnung/regal/furniture.js')).anchor
        window.bodyMesh = anchor.getObjectByName('Hüllen')
        window.spines = anchor.getObjectByName('Rücken')
        window.item = anchor.getObjectByName('Ausgewählte Hülle')
        window.tick = () => { cam.shelf.update(.1); cam.camera.updateMatrixWorld() }
        window.go = key => document.querySelector('[data-go='+key+']').click()
        window.matrix = () => JSON.stringify([bodyMesh,spines].map(m=>Array.from(m.instanceMatrix.array)))
        document.querySelectorAll('nav button')[3].click()
        dispatchEvent(new Event('resize'))
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    }""")
    page.wait_for_function('!!spines.material.map.image')
    assert len(requests) == 1, requests
    x, y = ev("""() => {
        const p=cam.camera.position.clone().set(-5.4,2.4,5.51).project(cam.camera)
        return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]
    }""")
    assert ev('([x,y])=>cam.at({clientX:x,clientY:y})', [x,y]) == 'shelf'
    page.mouse.click(x, y)
    page.wait_for_function('cam.shelf.active && !cam.orbit.enabled')
    ev("tick()")
    assert ev("cam.camera.layers.mask===2 && spines.layers.test(cam.camera.layers)")
    count = ev("""async () => {
        tick()
        const initial = matrix()
        const list = document.querySelectorAll('.shelf-list button')
        if (list.length !== games.length || bodyMesh.count !== games.length) throw Error('Count')
        for (const g of games) {
            list[g.index].click()
            tick()
            const limit = performance.now() + 12000
            for (const side of ['front','back']) {
                const panel=item.getObjectByName(side)
                while(!panel?.material.map?.image?.naturalWidth && performance.now()<limit)
                    await new Promise(r=>setTimeout(r,25))
                if (!panel?.visible || !panel.material.map?.image?.src.endsWith(g.textures[side]))
                    throw Error(g.id+' '+side)
            }
            if (!item.visible || bodyMesh.instanceMatrix.array[g.index*16]!==0) throw Error('Lift '+g.id)
            go('back')
            tick()
            if (item.visible || matrix() !== initial) throw Error('Return '+g.id)
        }
        return games.length
    }""")
    assert len(set(requests)) == 1 + count*2
    print(count, 'games, both textures and exact returns OK', flush=True)
    page.mouse.move(475,310)
    page.wait_for_function('document.querySelector(".shelf-status").textContent.includes("Nintendo")')
    page.locator('#shelf input').fill('KaRt Wo')
    assert page.locator('.shelf-list button').count() == 1
    page.locator('.shelf-list button').click()
    assert ev("item.visible && document.querySelector('.shelf-title').textContent.includes('Mario Kart World')")
    ev("go('backside');tick()")
    assert abs(ev('item.quaternion.y')) > .99
    ev("go('spine');tick()")
    assert .69 < abs(ev('item.quaternion.y')) < .72
    ev("go('reset');tick()")
    zoom = ev('cam.camera.zoom')
    page.mouse.move(400, 300)
    page.mouse.wheel(0, -160)
    page.wait_for_function(f'cam.camera.zoom > {zoom}')
    page.keyboard.press('Escape')
    page.wait_for_function('!item.visible')
    page.set_viewport_size({'width': 390, 'height': 844})
    page.locator('[data-system="switch-2"]').tap()
    page.wait_for_function("document.querySelector('.shelf-status').textContent.includes('5 Spiele')")
    ev('tick()')
    page.touchscreen.tap(195, 412)
    page.wait_for_function('item.visible')
    cdp = page.context.new_cdp_session(page)
    def touch(kind, points):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touch'+kind, 'touchPoints': [
            {'id': i, 'x': x, 'y': y} for i, (x, y) in enumerate(points)]})
    touch('Start', [(120, 420)])
    touch('Move', [(270, 472)])
    touch('End', [])
    ev('tick()')
    assert abs(ev('item.quaternion.y')) > .1
    zoom = ev('cam.camera.zoom')
    touch('Start', [(150, 410), (240, 410)])
    touch('Move', [(75, 403), (315, 403)])
    touch('End', [])
    page.wait_for_function(f'cam.camera.zoom > {zoom}')
    page.set_viewport_size({'width': 844, 'height': 390})
    page.locator('#shelf [data-go=back]').tap()
    page.wait_for_function('!item.visible')
    page.keyboard.press('ArrowRight')
    page.keyboard.press('Enter')
    page.wait_for_function('item.visible')
    ev("go('back');tick();go('back');tick()")
    assert ev('cam.orbit.enabled && !cam.shelf.active')
    print('Search, views, touch picking, drag, pinch, wheel, rotation and keyboard OK', flush=True)
    page.emulate_media(reduced_motion='no-preference')
    assert ev("""() => {
        const initial = matrix()
        const advance = n => {for(let i=0;i<n;i++) tick()}
        ui.action('shelf')
        advance(4)
        go('back')
        advance(6)
        if(cam.shelf.active) return false
        ui.action('shelf')
        advance(12)
        const b = document.querySelector('.shelf-list button')
        b.click(); b.click(); advance(5)
        go('right'); go('right'); advance(18)
        if(!document.querySelector('.shelf-title').textContent.includes(games[2].title)) return false
        go('zoomIn'); go('backside'); advance(3)
        go('back'); advance(12)
        b.click(); advance(11); go('back'); advance(12)
        go('back'); advance(12)
        return !item.visible && !cam.shelf.active && cam.orbit.enabled && cam.camera.layers.mask===1 && matrix()===initial
    }""")
    print('Interrupted camera flight and fast game changes OK', flush=True)
    assert not errors, errors
    browser.close()
