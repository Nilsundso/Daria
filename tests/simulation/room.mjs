// End-to-end local test with two instances of the actual JS room client.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { link } from '../../wohnung/welten/paired.js'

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
async function client(tiles) {
  const login = await fetch(origin + '/beitritt', {
    method: 'POST',
    headers: { Origin: origin },
    body: code,
  })
  assert.equal(login.status, 200)
  const headers = { Cookie: login.headers.get('set-cookie').split(';')[0], Origin: origin }
  assert.equal((await fetch(origin + '/wohnung/welten/coast.js', { headers })).status, 200)
  assert.equal((await fetch(origin + '/tools/wohnzimmer.py', { headers })).status, 404)
  const log = [],
    client = link({
      url: origin,
      world: { tiles, lights: true },
      connect: (url) => new WebSocket(url, { headers }),
      onChange: (e) => log.push(e),
      onState: () => {},
    })
  client.start()
  return { client, log }
}
try {
  await expect(() => !!code, 'Einladung')
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(origin + '/')).ok) break
    } catch {}
    await delay(20)
  }
  assert.equal((await fetch(origin + '/wohnung/welten/coast.js')).status, 403)
  const a = await client({ '3,1,1': 7 })
  await expect(() => a.client.players === 1, 'erster Beitritt ' + a.client.status)
  const b = await client({ '8,0,9': 2 })
  await expect(() => b.client.players === 2 && a.client.players === 2, 'zweiter Beitritt')
  assert.equal(a.client.seat, 0)
  assert.equal(b.client.seat, 1)
  assert.deepEqual(b.log[0].tiles, { '3,1,1': 7 })
  const c = await client({})
  await expect(() => c.client.status === 'full', 'Raumgrenze')
  a.client.update([0.32, 0, 3.8, 0.72], 1)
  await expect(() => b.log.some((m) => m.type === 'pose'), 'Bewegung')
  assert.deepEqual(b.log.at(-1).p, [0.32, 0, 3.8, 0.72])
  b.client.change([[-3, 1, 3, 7]])
  await expect(() => a.log.at(-1).type === 'edit', 'Stein setzen')
  assert.deepEqual(a.log.at(-1), b.log.at(-1))
  assert.equal(a.log.at(-1).seat, 1)
  a.client.change([[-3, 1, 3, 0]])
  await expect(() => b.log.at(-1).seat === 0, 'Stein abbauen')
  assert.equal(b.log.at(-1).cells[0][3], 0)
  a.client.change([
    [1, 0, 0, 22],
    [1, 1, 0, 22],
  ])
  b.client.lights()
  await expect(
    () =>
      a.log.some((e) => e.type === 'light' && !e.on) && b.log.some((e) => e.cells?.length === 2),
    'Tür und Licht',
  )
  b.client.close()
  await expect(() => a.client.players === 1, 'Austritt')
  const d = await client({})
  await expect(() => d.client.players === 2, 'Wiedereintritt')
  assert.equal(d.log[0].tiles['1,0,0'], 22)
  assert.equal(d.log[0].lights, false)
  d.client.close()
  a.client.close()
  await expect(() => a.client.status === 'lost' && d.client.status === 'lost', 'Raum leeren')
  const fresh = await client({})
  await expect(() => fresh.client.players === 1, 'neuer Raum')
  assert.deepEqual(fresh.log[0].tiles, {})
  fresh.client.close()
  console.log(
    'Zwei WebSocket-Clients, Einladung, Raumgrenze, Bewegung, Bauen, Türen, Licht, Wiedereintritt und leerer Neustart OK',
  )
} finally {
  proc.kill('SIGTERM')
}
