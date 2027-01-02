"""Optional, self-hosted two-player block room. Never started by GitHub Pages."""
import argparse
import asyncio
import ipaddress
import json
import math
from pathlib import Path
import re
import secrets
import ssl
import time
from aiohttp import web, WSMsgType

ROOT = Path(__file__).resolve().parents[1]
LOGIN = """<!doctype html><html lang="de"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Unser Zuhause · Privater Raum</title>
<style>body{margin:12vh auto;padding:24px;max-width:510px;color:#23483f;background:#fff9eb;
font:18px/1.5 system-ui}input,button{box-sizing:border-box;font:inherit;padding:12px;width:100%}
button{color:white;background:#23483f;border:0;margin-top:12px}</style>
<h1>Zu zweit auf der Insel</h1>
<p>Öffne nur einen Raum von jemandem, den du kennst. Der Raum läuft auf dem einladenden Rechner. Die Spielfiguren und Bauwerke verbindet ihr erst im Spiel.</p>
<form><label>Einladungscode<input type="password" maxlength="64" required></label>
<button>Zur Blockwelt</button></form><p id="error" role="status"></p>
<script>
const code=document.querySelector('input')
code.value=location.hash.slice(1)
history.replaceState(null,'','/')
document.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const r=await fetch('/beitritt',{method:'POST',body:code.value})
  if(r.ok)location.replace('/?welt=block&lokal=1')
  else document.querySelector('#error').textContent='Der Einladungscode ist ungültig.'
}
</script></html>"""
STATIC = re.compile(r'(?:app\.webmanifest|app-(?:180|192|512)\.png|index\.html|klassisch\.html|spiele\.html|tierwelt\.html|lagerfeuer\.html|'
                    r'Titelbild\.jpg|extras\.js|universe\.(?:css|js)|[245]\.jpg|Musik[1-6]\.mp3|'
                    r'wohnung/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9._-]+\.(?:js|css)|'
                    r'(?:assets/games|cover|kalender|Bilder|bilder|docs/welten)/[\w/ .-]+\.(?:webp|jpg|jpeg|png))')
COORD = re.compile(r'-?\d{1,3},-?\d{1,2},-?\d{1,3}')


def cell_ok(row):
    if not isinstance(row,list) or len(row)!=4 or not all(type(n) is int for n in row):
        return False
    x,y,z,tile = row
    if x == -11 and 9 <= z <= 12 and 0 <= y < 6:
        return False
    if -3 <= x <= 0 and 6 <= z <= 7 and -1 <= y < 5:
        return False
    return max(abs(x),abs(z)) <= 500 and -9 < y < 45 and 0 <= tile <= 37


def valid_map(data):
    return isinstance(data,dict) and len(data)<=30000 and all(
        COORD.fullmatch(k) and k == ','.join(str(int(v)) for v in k.split(',')) and cell_ok([*map(int,k.split(',')),v]) for k,v in data.items())


def pose_ok(p):
    return isinstance(p,list) and len(p)==4 and all(
        type(n) in (float,int) and abs(n)<1000 and math.isfinite(n) for n in p
    ) and max(abs(p[0]),abs(p[2]))<=250 and -5<=p[1]<=27


class Room:
    """The first player provides the initial map. The server orders all edits."""
    def __init__(self):
        self.players = {}
        self.positions = {}
        self.tiles = {}
        self.lights = True
        self.lock = asyncio.Lock()

    async def send(self, message):
        for socket in list(self.players.values()):
            if not socket.closed:
                try:
                    await socket.send_json(message)
                except (ConnectionError,RuntimeError):
                    pass

    async def join(self, ws, intro):
        if len(self.players)>=2:
            await ws.send_json({'type':'full'})
            return None
        if not isinstance(intro,dict) or intro.get('type')!='join':
            return None
        if not self.players:
            if not valid_map(intro.get('tiles')) or type(intro.get('lights')) is not bool:
                return None
            self.tiles=intro['tiles']
            self.lights=intro['lights']
        seat=0 if 0 not in self.players else 1
        self.players[seat]=ws
        self.positions[seat]=[-seat,0,3.25 if seat else 3.55,0]
        await ws.send_json({'type':'ready','seat':seat,'tiles':self.tiles,'lights':self.lights})
        await self.send({'type':'players','positions':self.positions})
        return seat

    async def handle(self, seat, msg):
        if not isinstance(msg,dict):
            return
        kind=msg.get('type')
        if kind=='pose' and pose_ok(msg.get('p')):
            self.positions[seat]=msg['p']
            if 1-seat in self.players:
                await self.players[1-seat].send_json({'type':'pose','seat':seat,'p':msg['p']})
        elif kind=='edit':
            cells=msg.get('cells')
            if not isinstance(cells,list) or not 1<=len(cells)<=32 or not all(map(cell_ok,cells)):
                return
            pos=self.positions[seat]
            if any(math.dist([x*.5+.25,y*.5+.25,z*.5+.25],[pos[0],pos[1]+1.55,pos[2]])>6.5 for x,y,z,_ in cells):
                return
            if any(tile and tile not in (23,25) and x*.5<p[0]+.19 and (x+1)*.5>p[0]-.19
                   and z*.5<p[2]+.19 and (z+1)*.5>p[2]-.19 and y*.5<p[1]+2.1 and (y+1)*.5>p[1]
                   for p in self.positions.values() for x,y,z,tile in cells):
                return
            diff={f'{x},{y},{z}':tile for x,y,z,tile in cells}
            if len(self.tiles)+sum(k not in self.tiles for k in diff)>30000:
                return
            self.tiles.update(diff)
            await self.send({'type':'edit','cells':cells,'seat':seat})
        elif kind=='light':
            self.lights=not self.lights
            await self.send({'type':'light','on':self.lights})

    async def connect(self, request):
        ws=web.WebSocketResponse(max_msg_size=900000,heartbeat=15,compress=False)
        await ws.prepare(request)
        seat=None
        try:
            intro=await ws.receive_json(timeout=10)
            async with self.lock:
                seat=await self.join(ws,intro)
            if seat is None:
                return ws
            start=time.monotonic()
            messages=0
            async for event in ws:
                if event.type!=WSMsgType.TEXT or len(event.data)>4096:
                    break
                if time.monotonic()-start>1:
                    start=time.monotonic()
                    messages=0
                messages+=1
                if messages>60:
                    break
                async with self.lock:
                    await self.handle(seat,json.loads(event.data))
        except (ValueError,TypeError,TimeoutError,ConnectionError,RecursionError):
            pass
        finally:
            async with self.lock:
                seat=next((k for k,v in self.players.items() if v is ws),None)
                if seat is not None:
                    self.players.pop(seat)
                    self.positions.pop(seat,None)
                    if not self.players:
                        self.tiles={}
                    else:
                        await self.send({'type':'players','positions':self.positions})
            await ws.close()
        return ws


def application(host, port, secure, code):
    room=Room()
    session=secrets.token_urlsafe(32)
    addr=f'{host}:{port}'
    origin=('https' if secure else 'http')+'://'+addr

    @web.middleware
    async def access(request, handler):
        if request.host!=addr:
            raise web.HTTPForbidden()
        if request.method=='POST' or request.path=='/insel':
            if request.headers.get('Origin')!=origin:
                raise web.HTTPForbidden()
        if request.path!='/beitritt' and not secrets.compare_digest(
                request.cookies.get('raum','').encode(),session.encode()):
            if request.path=='/':
                return web.Response(text=LOGIN,content_type='text/html',headers={'Cache-Control':'no-store'})
            raise web.HTTPForbidden()
        return await handler(request)

    async def login(request):
        token=await request.read()
        if not secrets.compare_digest(token,code.encode()):
            raise web.HTTPForbidden()
        result=web.Response(text='OK')
        result.set_cookie('raum',session,httponly=True,secure=secure,samesite='Strict')
        return result

    app=web.Application(client_max_size=128,middlewares=[access])
    app.router.add_post('/beitritt',login)
    app.router.add_get('/insel',room.connect)
    app.router.add_get('/{name:.*}',files)
    return app


async def files(request):
    path=request.match_info['name'] or 'index.html'
    if '..' in path or not STATIC.fullmatch(path):
        raise web.HTTPNotFound()
    file=(ROOT/path).resolve()
    if not file.is_relative_to(ROOT) or not file.is_file():
        raise web.HTTPNotFound()
    return web.FileResponse(file,headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'})


if __name__=='__main__':
    args=argparse.ArgumentParser(description='Privater Bauraum für zwei Personen')
    args.add_argument('--host',default='127.0.0.1')
    args.add_argument('--port',type=int,default=8112)
    args.add_argument('--cert')
    args.add_argument('--key')
    opts=args.parse_args()
    address=ipaddress.IPv4Address(opts.host)
    lan=any(address in ipaddress.ip_network(n) for n in ['10.0.0.0/8','192.168.0.0/16','172.16.0.0/12'])
    if not address.is_loopback and not lan:
        args.error('Bitte eine lokale IPv4-Adresse verwenden.')
    context=None
    if opts.cert and opts.key:
        context=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(opts.cert,opts.key)
    if lan and not context:
        args.error('Im Heimnetz sind --cert und --key für HTTPS erforderlich.')
    invite=secrets.token_urlsafe(24)
    scheme='https' if context else 'http'
    print(f'Privat öffnen und nur mit der zweiten Person teilen\n{scheme}://{opts.host}:{opts.port}/#{invite}',flush=True)
    web.run_app(application(opts.host,opts.port,bool(context),invite),host=opts.host,
                port=opts.port,ssl_context=context,access_log=None)
