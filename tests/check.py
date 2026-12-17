"""Run from the repository root with a local static server on port 8111."""
from pathlib import Path
import os, re, unicodedata
from playwright.sync_api import sync_playwright
from PIL import Image

for n in range(365):
    assert Path(f'kalender/{n//100+1}_Kalender_{n%100+1}.jpg').exists()
for photo in Path('.').rglob('*.jpg'):
    with Image.open(photo) as img:
        img.verify()
games = re.findall(r"\{name:'(.*?)',",Path('spiele.html').read_text())
for name in games:
    clean = re.sub('[\u0300-\u036f]','',unicodedata.normalize('NFD',name.lower()))
    slug = re.sub('[^a-z0-9]+','-',clean).rstrip('-')
    assert Path('cover',slug+'.jpg').is_file(), name
print('365 calendar paths,',len(games),'game covers, jpg headers verified')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':890,'height':650}, device_scale_factor=.7, has_touch=True)
    external=[]
    errors=[]
    def intercept(route):
        if route.request.url.startswith('http://127.0.0.1:8111/'):
            route.continue_()
        else:
            external.append(route.request.url)
            route.fulfill(content_type='text/html',body='Offline test')
    page.route('**/*',intercept)
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    page.goto('http://127.0.0.1:8111/')
    page.wait_for_selector('#loading[hidden]',state='attached',timeout=60000)
    ev=page.evaluate
    ev("async()=>{window.home=await import('./wohnung/interface.js');window.model=await import('./wohnung/model.js')}")
    assert ev("""()=>{
    for(const year of [2023,2024,2100,2000]){
      let n=0
      for(let d=new Date(year,0,1);d.getFullYear()===year;d.setDate(d.getDate()+1)){
        const url=home.calendarPath(d)
        if(d.getDate()===29&&d.getMonth()===1){if(url!==null)return false;continue}
        if(url!==('kalender/'+(Math.floor(n/100)+1)+'_Kalender_'+(n%100+1)+'.jpg'))return false
        n++
      }
      if(n!==365)return false
    }return true}""")
    def open_action(key):
        ev('key=>home.action(key)',key)
    def frame():
        return page.frame_locator('dialog iframe')
    def count(query):
        return frame().locator(query).count()
    def back_home():
        links=frame().locator('a[href="index.html"]')
        assert links.count() and all('Zurück zur Wohnung' in t for t in links.all_text_contents())
        links.first.evaluate('el=>el.click()')
        page.wait_for_selector('dialog',state='hidden')
        assert ev('!!window.model && document.querySelectorAll("canvas").length===1')
    open_action('calendar')
    page.wait_for_function("document.querySelector('main img').naturalWidth>0")
    open_action('album')
    page.wait_for_function("[...document.querySelectorAll('.gallery img')].every(i=>i.naturalWidth>0)")
    assert page.locator('.gallery img').count()==3
    page.locator('.gallery img').first.click()
    assert page.locator('.gallery img.large').count()==1
    print('Calendar, album, zoom OK')
    open_action('music')
    for n in range(6):
        page.locator('main button').nth(n).click()
        page.wait_for_function("document.querySelector('audio').currentTime>0")
    assert ev("model.state.music")
    print('Six tracks played')
    page.locator('#close').click()
    page.wait_for_timeout(450)
    assert ev('model.state.music && !document.querySelector("audio").paused')
    for key in ['pc','switch','switch2','ps5']:
        open_action(key)
        frame().locator('[data-filter='+key+'].active').wait_for(state='attached')
        assert count('#video-list .rec')>0
        print(key,count('#video-list .rec'))
    open_action('boards')
    frame().locator('#board-list .rec').first.wait_for()
    print('boards',count('#board-list .rec'))
    open_action('games')
    frame().locator('#tt-mode').select_option('two')
    frame().locator('#ttt-board button').first.click()
    assert frame().locator('#ttt-board button').first.inner_text()=='X'
    assert count('.memory-board button')==16
    back_home()
    for key in ['cow','hippo']:
        open_action(key)
        frame().locator('#'+key+'-grid img').first.wait_for()
        assert count('#'+key+'-grid img')==10
    back_home()
    open_action('quiz')
    frame().locator('#quiz-options button').first.click()
    assert 'Punkte' in frame().locator('#message').inner_text()
    back_home()
    assert not external,external
    open_action('spotify')
    page.get_by_text('Spotify laden',exact=True).click()
    page.wait_for_timeout(300)
    assert any('open.spotify.com/embed/playlist/6f511doDQYv9wDXM13ERYR' in u for u in external)
    open_action('fire')
    page.get_by_text('Lagerfeuer-Videos',exact=True).click()
    for i in range(4):
        frame().locator('#choices button').nth(i).click()
        assert 'youtube-nocookie.com/embed/' in frame().locator('#screen iframe').get_attribute('src')
        frame().locator('#stop').click()
    back_home()
    print('Legacy games, animals, consent and embed URLs OK (offline)')
    print('errors',errors)
    assert not errors
    browser.close()
