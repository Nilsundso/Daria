"""Private household web app. Only loopback or an HTTPS address on the LAN."""
import argparse
import asyncio
from collections import deque
from getpass import getpass
import hashlib
import ipaddress
import secrets
import ssl
import time

from aiohttp import web
from wohnzimmer import ROOT, files


ICONS = {'app-180.png', 'app-192.png', 'app-512.png', 'app.webmanifest'}
PAGES = {'index.html', 'traumwohnung.html', 'klassisch.html', 'spiele.html',
         'tierwelt.html', 'lagerfeuer.html'}
TTL = 12 * 60 * 60
LOGIN = (ROOT / 'tools' / 'anmeldung.html').read_text(encoding='utf-8')
NETWORKS = [ipaddress.ip_network(net) for net in
            ('192.168.0.0/16', '10.0.0.0/8', '172.16.0.0/12')]


def derive(password, salt):
    return hashlib.scrypt(password, salt=salt, n=2**17, r=8, p=1,
                          maxmem=192 * 1024**2, dklen=32)


def validate_address(host, secure):
    address = ipaddress.IPv4Address(host)
    if address.is_loopback:
        return
    if not any(address in net for net in NETWORKS):
        raise ValueError('Nur eine lokale IPv4-Adresse ist zulässig.')
    if not secure:
        raise ValueError('Für das Heimnetz sind ein HTTPS-Zertifikat und Schlüssel erforderlich.')


def application(host, port, secure, password, *, clock=time.monotonic):
    validate_address(host, secure)
    if not 1 <= port <= 65535:
        raise ValueError('Ungültiger Port.')
    if len(password.strip()) < 15 or len(password.encode()) > 512:
        raise ValueError('Bitte eine lange Passphrase mit mindestens 15 Zeichen verwenden.')
    salt = secrets.token_bytes(16)
    expected = derive(password.encode(), salt)
    del password
    address = host if port == (443 if secure else 80) else f'{host}:{port}'
    scheme = 'https' if secure else 'http'
    origin = scheme + '://' + address
    cookie = '__Host-zuhause' if secure else 'zuhause-local'
    sessions = {}
    attempts = deque()
    busy = asyncio.Lock()

    @web.middleware
    async def authorize(request, handler):
        if request.host != address or request.scheme != scheme:
            raise web.HTTPForbidden()
        if request.method == 'POST' and request.headers.get('Origin') != origin:
            raise web.HTTPForbidden()
        if request.path == '/anmelden' and request.method == 'POST':
            return await handler(request)
        page = request.match_info.get('name', '') or 'index.html'
        if page in ICONS and request.method in ('GET', 'HEAD'):
            return await handler(request)
        token = request.cookies.get(cookie, '')
        remaining = sessions.get(token, 0) - clock()
        if remaining <= 0:
            sessions.pop(token, None)
            if request.path in ('/', *('/' + name for name in PAGES)) and request.method in ('GET', 'HEAD'):
                return web.Response(text=LOGIN, content_type='text/html',
                                    headers={'X-Zuhause-Login': '1'})
            raise web.HTTPUnauthorized()
        request['remaining'] = max(1, int(remaining))
        return await handler(request)

    async def headers(request, response):
        response.headers.update({
            'Cache-Control': 'private, no-store',
            'Referrer-Policy': 'no-referrer',
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'SAMEORIGIN',
            'Content-Security-Policy': "frame-ancestors 'self'; base-uri 'none'; form-action 'self'; object-src 'none'",
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
        })

    async def login(request):
        now = clock()
        while attempts and attempts[0][0] <= now - 60:
            attempts.popleft()
        if (len(attempts) >= 20 or busy.locked() or
                sum(ip == request.remote for _, ip in attempts) >= 5):
            raise web.HTTPTooManyRequests(headers={'Retry-After': '60'})
        # The limit is shared across tabs. Bound both the body and concurrent
        # memory use, and never trust a client-supplied forwarding header.
        attempt = (now, request.remote)
        attempts.append(attempt)
        async with busy:
            try:
                raw = await asyncio.wait_for(request.read(), timeout=5)
            except asyncio.TimeoutError:
                raise web.HTTPRequestTimeout() from None
            if len(raw) > 512 or not raw:
                raise web.HTTPUnauthorized()
            actual = await asyncio.to_thread(derive, raw, salt)
            if not secrets.compare_digest(expected, actual):
                raise web.HTTPUnauthorized()
        attempts.remove(attempt)
        sessions.pop(request.cookies.get(cookie, ''), None)
        for key in list(sessions):
            if sessions[key] <= clock():
                del sessions[key]
        if len(sessions) >= 32:
            del sessions[min(sessions, key=sessions.get)]
        token = secrets.token_urlsafe(32)
        sessions[token] = clock() + TTL
        response = web.Response(status=204)
        response.set_cookie(cookie, token, max_age=TTL, httponly=True,
                            secure=secure, samesite='Strict', path='/')
        return response

    async def logout(request):
        sessions.pop(request.cookies.get(cookie, ''), None)
        response = web.Response(status=204)
        response.set_cookie(cookie, '', max_age=0, httponly=True,
                            secure=secure, samesite='Strict', path='/')
        return response

    async def session(request):
        return web.json_response({'seconds': request['remaining']})

    async def page_or_asset(request):
        name = request.match_info['name'] or 'index.html'
        if name not in PAGES:
            return await files(request)
        path = (ROOT / name).resolve()
        if not path.is_relative_to(ROOT) or not path.is_file():
            raise web.HTTPNotFound()
        # The login shell is separate. Only authenticated documents receive
        # the session monitor, including standalone legacy pages.
        html = await asyncio.to_thread(path.read_text, encoding='utf-8')
        marker = (f'<meta name="zuhause-privat" content="{request["remaining"]}">'
                  '<script defer src="/wohnung/session.js"></script>')
        return web.Response(text=html.replace('</head>', marker + '</head>', 1),
                            content_type='text/html')

    app = web.Application(client_max_size=1024, middlewares=[authorize])
    app.on_response_prepare.append(headers)
    app.router.add_post('/anmelden', login)
    app.router.add_post('/abmelden', logout)
    app.router.add_get('/sitzung', session)
    app.router.add_get('/{name:.*}', page_or_asset)
    return app


def main():
    parser = argparse.ArgumentParser(description='Unser Zuhause privat öffnen')
    parser.add_argument('--host', default='127.0.0.1')
    parser.add_argument('--port', type=int, default=8113)
    parser.add_argument('--cert')
    parser.add_argument('--key')
    opts = parser.parse_args()
    if bool(opts.cert) != bool(opts.key):
        parser.error('Zertifikat und Schlüssel zusammen angeben.')
    tls = None
    if opts.cert:
        tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        tls.minimum_version = ssl.TLSVersion.TLSv1_2
        tls.load_cert_chain(opts.cert, opts.key)
    try:
        validate_address(opts.host, bool(tls))
        password = getpass('Gemeinsame Passphrase (mindestens 15 Zeichen) · ')
        if password != getpass('Passphrase wiederholen · '):
            parser.error('Die Eingaben unterscheiden sich.')
        app = application(opts.host, opts.port, bool(tls), password)
        del password
    except ValueError as error:
        parser.error(str(error))
    web.run_app(app, host=opts.host, port=opts.port, ssl_context=tls, access_log=None)


if __name__ == '__main__':
    main()
