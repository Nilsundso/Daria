"""Loopback preview for local play and browser tests with MP3 byte ranges."""
from aiohttp import web
from wohnzimmer import files

app = web.Application()
app.router.add_get('/{name:.*}', files)
if __name__ == '__main__':
    web.run_app(app, host='127.0.0.1', port=8111)
