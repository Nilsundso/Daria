import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'

const portFinder = createServer()
portFinder.listen(0, '127.0.0.1')
await once(portFinder, 'listening')
const port = portFinder.address().port
portFinder.close()
await once(portFinder, 'close')
const proc = spawn('python3', ['-B', '-u', 'tools/wohnzimmer.py', '--port', String(port)], {
  stdio: ['ignore', 'pipe', 'inherit'],
})
const origin = 'http://127.0.0.1:' + port
let code
proc.stdout.on('data', (data) => {
  code = data.toString().match(/#([\w-]{32})/)?.[1] || code
})
async function expect(fn, message) {
  for (let i = 0; i < 180; i++) {
    if (fn()) return
    await delay(20)
  }
  throw Error('Zeitüberschreitung ' + message)
}
async function login() {
  const login = await fetch(origin + '/beitritt', {
    method: 'POST',
    headers: { Origin: origin },
    body: code,
  })
  assert.equal(login.status, 200)
  const headers = { Cookie: login.headers.get('set-cookie').split(';')[0], Origin: origin }
  assert.equal((await fetch(origin + '/wohnung/welten/coast.js', { headers })).status, 200)
  assert.equal((await fetch(origin + '/tools/wohnzimmer.py', { headers })).status, 404)
  return headers
}
export { proc, origin, expect, login }

export async function ready() {
  await expect(() => !!code, 'Einladung')
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(origin + '/')).ok) break
    } catch {}
    await delay(20)
  }
  assert.equal((await fetch(origin + '/wohnung/welten/coast.js')).status, 403)
}
