"""Verify the standalone preview and the range support needed by WebKit."""
import asyncio
from pathlib import Path
import sys
from aiohttp.test_utils import TestClient, TestServer

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'tools'))
from vorschau import app


async def test_preview():
    async with TestClient(TestServer(app, host='127.0.0.1')) as client:
        for path in ['/', '/wohnung/welten/dance.js', '/wohnung/welten/reading.js',
                     '/wohnung/welten/style.css', '/docs/welten/traum.jpg',
                     '/kalender/1_Kalender_1.jpg', '/kalender/4_Kalender_65.jpg']:
            async with client.get(path) as response:
                assert response.status == 200 and await response.read(), path
        for n in range(1, 7):
            name = f'Musik{n}.mp3'
            path = root / name
            async with client.get('/' + name, headers={'Range': 'bytes=72-199'}) as response:
                assert response.status == 206
                assert response.headers['Content-Range'] == f'bytes 72-199/{path.stat().st_size}'
                with path.open('rb') as audio:
                    audio.seek(72)
                    assert await response.read() == audio.read(128)
        for path in ['/insel', '/beitritt', '/tools/wohnzimmer.py', '/DEVELOPMENT_STATUS.md']:
            async with client.get(path) as response:
                assert response.status == 404, path
    print('Preview, static files and byte ranges of six tracks OK')


if __name__ == '__main__':
    asyncio.run(test_preview())
