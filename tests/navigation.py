"""Run with Playwright and a static server on 127.0.0.1:8111."""
import os
from playwright.sync_api import sync_playwright

rooms = {
    'Schlafen': ['18. August', 'Fotoalbum', 'Date-Ideen'],
    'Musik': ['Plattenspieler', 'Spotify'],
    'Gaming': ['Spieleregal', 'Minispiele', 'Brettspiele'],
    'Flur': ['Kalender', 'Wohnungstour', 'Hauswirtschaft'],
    'Küche': ['Date-Ideen', 'Kochideen'],
    'Bad': ['Dusche'],
    'Garten': ['Kühe', 'Nilpferde', 'Tierquiz'],
    'Wohnen': ['Filmabend', 'Kerzenlicht', 'Spieleregal', 'Minispiele', 'Brettspiele'],
}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'),
                                 args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 1100, 'height': 820}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto('http://127.0.0.1:8111/')
    page.wait_for_selector('#loading[hidden]', state='attached', timeout=60000)
    ev = page.evaluate
    ev("""async () => {
      window.cam = await import('./wohnung/main.js')
      const {walls} = await import('./wohnung/model.js')
      window.doors = []
      for (const {g,interior} of walls) if(interior) g.traverse(o=>{
        if(o.userData.action?.door) doors.push(o.userData.action)
      })
    }""")
    def click(selector):
        page.locator(selector).evaluate('el=>el.click()')

    def shot(name):
        if os.getenv('SHOTS'):
            page.screenshot(path=os.environ['SHOTS']+'/'+name+'.jpg',quality=88)

    menu = '#tools [aria-label="Menü"]'
    click(menu)
    assert page.locator('.rooms section').count() == 8
    shot('menue')
    for key in ['Date-Ideen','Kochideen']:
        click('.rooms [aria-label="'+key+'"]')
        if key == 'Kochideen':
            shot('kochideen')
        assert ev("""()=>{
          if(document.querySelectorAll('.idea-grid button').length!==12) return false
          const filters=()=>document.querySelectorAll('.filters button')
          for(let i=1;i<=4;i++){
            filters()[i].click()
            const cards=()=>document.querySelectorAll('.idea-grid button')
            if(cards().length!==3)return false
            const titles=Array.from(cards(),b=>b.querySelector('strong').textContent)
            for(let j=0;j<3;j++){
              cards()[j].click()
              if(document.querySelectorAll('article li').length!==3)return false
              document.querySelector('.surprise').click()
              const next=document.querySelector('article h3').textContent
              if(!titles.includes(next)||titles[j]===next)return false
              document.querySelector('.back').click()
            }
          }
          return true
        }""")
        click('.title [aria-label="Zurück zum Menü"]')
        assert page.locator('.rooms section').count() == 8
    click('#close')
    for name, actions in rooms.items():
        click('nav [aria-label="'+name+'"]')
        assert page.locator('#actions button').all_text_contents() == actions, name
    for w,h in [(870,600),(700,375),(390,844),(320,568),(320,480)]:
        page.set_viewport_size({'width':w,'height':h})
        ev("dispatchEvent(new Event('resize'))")
        assert ev("""()=>{
          const rects=Array.from(document.querySelectorAll('#actions button'),b=>b.getBoundingClientRect())
          return rects.every((r,i)=>r.left>=0 && r.right<=innerWidth &&
            r.bottom<=document.querySelector('nav').getBoundingClientRect().top &&
            !rects.slice(i+1).some(s=>s.left<r.right && s.right>r.left && s.top<r.bottom && s.bottom>r.top))
          && [...document.querySelectorAll('#actions button')].every(b=>b.scrollWidth<=b.clientWidth)
        }"""), (w,h)
        if w==390:
            ev("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            shot('wohnen-mobil')
            click(menu)
            shot('menue-mobil')
            click('#close')
    print('Room labels, directory, dates, recipes and action layout OK')
    page.set_viewport_size({'width': 960, 'height': 580})
    click('nav [aria-label="Flur"]')
    ev("dispatchEvent(new Event('resize'))")
    before = ev('doors.map(d=>d.on)')
    click('#actions [aria-label="Wohnungstour"]')
    assert ev('cam.tour.active && !cam.orbit.enabled && doors.length>0 && doors.every(d=>d.on)')
    assert page.locator('#tour [data-play]').get_attribute('aria-label')=='Abspielen'
    click('#tour [data-next]')
    assert page.locator('#tour strong').text_content()=='Bad'
    click('#tour [data-prev]')
    click('#tour [data-play]')
    page.wait_for_function("document.querySelector('#tour input').valueAsNumber>0")
    click('#tour [data-play]')
    for t in (70,88,92):
        ev("""async t=>{
          const el=document.querySelector('#tour input')
          el.value=t
          el.dispatchEvent(new Event('input'))
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
        }""", t)
        shot('tour-'+str(t))
    assert page.locator('#tour [data-play]').get_attribute('aria-label')=='Tour wiederholen'
    page.keyboard.press('Escape')
    assert ev("!cam.tour.active && cam.orbit.enabled && document.querySelector('nav [aria-pressed=true]').title==='Flur'")
    assert ev('doors.map(d=>d.on)') == before
    page.emulate_media(reduced_motion='no-preference')
    click(menu)
    click('.walk')
    assert ev("cam.tour.active && !document.querySelector('dialog').open")
    assert page.locator('#tour [data-play]').get_attribute('aria-label')=='Pause'
    click('#tour [data-exit]')
    click(menu)
    click('.rooms [aria-label="Spieleregal"]')
    assert ev('cam.shelf.active && !cam.tour.active')
    assert not errors, errors
    print('Tour playback, navigation, door restoration and shelf OK')
    browser.close()
