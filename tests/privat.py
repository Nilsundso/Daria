"""Private-mode regression tests. All accounts and TLS keys last one test only."""
import asyncio
from contextlib import contextmanager
import json
from pathlib import Path
import secrets
import socket
import ssl
import subprocess
import sys
import tempfile

import aiohttp
from aiohttp import web
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from privat import application, validate_address, TTL, PAGES


@contextmanager
def local_certificate():
    with tempfile.TemporaryDirectory() as dirname:
        cert = Path(dirname) / 'cert.pem'
        key = Path(dirname) / 'key.pem'
        subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
                        '-subj', '/CN=127.0.0.1', '-addext', 'subjectAltName=IP:127.0.0.1',
                        '-days', '1', '-out', cert, '-keyout', key],
                       check=True, capture_output=True)
        server = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        server.load_cert_chain(cert, key)
        yield server, ssl.create_default_context(cafile=str(cert))


async def check(tls=None, client_tls=None):
    now = [1000]
    password = secrets.token_urlsafe(24)
    host = '127.0.0.1'
    sock = socket.socket()
    sock.bind((host, 0))
    port = sock.getsockname()[1]
    scheme = 'https' if tls else 'http'
    base = f'{scheme}://{host}:{port}'
    runner = web.AppRunner(application(host, port, bool(tls), password, clock=lambda: now[0]))
    await runner.setup()
    await web.SockSite(runner, sock, ssl_context=tls).start()
    try:
        # Send cookies explicitly, including one revoked session.
        async with aiohttp.ClientSession(base_url=base, cookie_jar=aiohttp.DummyCookieJar(),
                                         connector=aiohttp.TCPConnector(ssl=client_tls or True)) as client:
            async def visit(path, status, *, login=None, token=None, extra=None, method=None):
                headers = {'Origin': base}
                if token:
                    headers['Cookie'] = token
                async with client.request(method or ('POST' if login is not None else 'GET'),
                                          path, headers={**headers, **(extra or {})},
                                          data=login, allow_redirects=False) as response:
                    body = await response.read()
                    assert response.status == status, (path, response.status, status)
                    assert 'no-store' in response.headers['Cache-Control']
                    return body, response.headers

            static = ['/2.jpg', '/kalender/1_Kalender_1.jpg', '/Musik1.mp3',
                      '/wohnung/main.js', '/docs/welten/traum.jpg', '/docs/welten/gerichte.png',
                      '/extras.js',
                      '/' + str(next((ROOT / 'assets/games').rglob('*.webp')).relative_to(ROOT))]
            for path in static + ['/sitzung', '/insel', '/tools/anmeldung.html']:
                await visit(path, 401)
            for name in PAGES | {''}:
                raw, headers = await visit('/' + name + '?welt=traum', 200)
                assert headers.get('X-Zuhause-Login') == '1'
                assert b'wohnung/main.js' not in raw and b'Daria' not in raw
                assert password.encode() not in raw and b'type="password"' in raw
            await visit('/Musik1.mp3', 401, extra={'Range': 'bytes=10-40'})
            await visit('/2.jpg', 401, method='HEAD')
            await visit('/', 403, extra={'Host': 'example.invalid'})
            await visit('/anmelden', 403, login=password, extra={'Origin': 'https://example.invalid'})
            await visit('/anmelden', 401, login='fehler')
            await visit('/anmelden', 413, login='x' * 2048)
            manifest, head = await visit('/app.webmanifest', 200)
            assert 'manifest+json' in head['Content-Type']
            m = json.loads(manifest)
            assert m['start_url'] == m['scope'] == './' and m['display'] == 'standalone'
            assert {icon['sizes'] for icon in m['icons']} == {'192x192', '512x512'}
            for size in (180, 192, 512):
                raw, _ = await visit(f'/app-{size}.png', 200)
                assert raw.startswith(b'\x89PNG')
                with Image.open(ROOT / f'app-{size}.png') as icon:
                    assert icon.size == (size, size)
            _, head = await visit('/anmelden', 204, login=password)
            cookie = head['Set-Cookie']
            assert 'HttpOnly' in cookie and 'SameSite=Strict' in cookie and 'Path=/' in cookie
            assert ('Secure' in cookie) == bool(tls) and cookie.startswith('__Host-') == bool(tls)
            token = cookie.split(';')[0]
            other = (await visit('/anmelden', 204, login=password))[1]['Set-Cookie'].split(';')[0]
            assert token != other
            for path in static:
                raw, _ = await visit(path, 200, token=token)
                assert raw
            for name in PAGES:
                raw, _ = await visit('/' + name, 200, token=token)
                assert b'zuhause-privat' in raw and b'wohnung/session.js' in raw
            for path in ['/tools/privat.py', '/.git/config', '/MASTER_PROMPT.md', '/insel']:
                await visit(path, 404, token=token)
            raw, _ = await visit('/Musik1.mp3', 206, token=token, extra={'Range': 'bytes=10-40'})
            assert len(raw) == 31
            await visit('/abmelden', 403, token=token, login='', extra={'Origin': 'https://example.invalid'})
            await visit('/sitzung', 200, token=token)
            await visit('/abmelden', 204, token=token, login='')
            await visit('/2.jpg', 401, token=token)
            await visit('/sitzung', 200, token=other)
            now[0] += TTL + 1
            await visit('/sitzung', 401, token=other)
            await visit('/2.jpg', 401, token=other)
            for _ in range(5):
                await visit('/anmelden', 401, login='')
            await visit('/anmelden', 429, login=password)
            now[0] += 61
            await visit('/anmelden', 204, login=password)
            print(scheme, 'Anmeldung, Direktlinks, Medien, zwei Sitzungen, Ablauf, Abmeldung und Drosselung OK')
    finally:
        await runner.cleanup()


if __name__ == '__main__':
    for addr, tls in [('0.0.0.0', True), ('192.168.1.23', False)]:
        try:
            validate_address(addr, tls)
        except ValueError:
            continue
        raise AssertionError(addr)
    asyncio.run(check())
    with local_certificate() as pair:
        asyncio.run(check(*pair))
