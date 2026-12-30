// Two isolated application instances with their own DOM and storage, connected
// to the same loopback server. Use the actual UI for joining, building and saving.
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'
if (isMainThread) {
  const { proc, origin, login, ready } = await import('./server.mjs')
  const clients = []
  async function launch() {
    const headers = await login()
    const worker = new Worker(new URL(import.meta.url), {
      workerData: { headers, page: { href: origin + '/?welt=block&lokal=1' } },
    })
    clients.push(worker)
    async function reply() {
      const [msg] = await once(worker, 'message', { signal: AbortSignal.timeout(60000) })
      if (msg.error) throw Error(msg.error)
      return msg
    }
    await reply()
    return (command) => {
      worker.postMessage(command)
      return reply()
    }
  }
  try {
    await ready()
    const [a, b] = await Promise.all([launch(), launch()])
    await b('private')
    await a('first')
    await b('second')
    await a('build')
    await b('wait')
    const left = await a('save')
    const right = await b('save')
    assert.deepEqual(left.changes, {})
    assert.deepEqual(Object.values(right.changes), [30])
    assert.equal(Object.values(right.signs)[0], 'Privater Text')
    for (const personal of [left, right]) {
      assert.equal(personal.lamps, true)
      assert.notEqual(personal.lighting[0], false, 'Raumlicht im lokalen Spielstand')
    }
    const imported = await b('adopt')
    assert.deepEqual(Object.values(imported.changes), [35])
    assert.deepEqual(imported.signs, {})
    assert.equal(imported.lamps, false)
    await b('switch')
    await a('check')
    assert.equal((await b('save')).lamps, false)
    assert.equal((await b('backup')).lamps, true)
    console.log(
      'Zwei getrennte Inselszenen, Raumbeitritt, Bauwerk, Licht, Privatstand und explizite Übernahme OK',
    )
  } finally {
    await Promise.all(clients.map((w) => w.terminate()))
    proc.kill('SIGTERM')
  }
} else {
  const Base = globalThis.WebSocket
  const received = []
  globalThis.WebSocket = class extends Base {
    constructor(url) {
      super(url, { headers: workerData.headers })
      this.addEventListener('message', (e) => received.push(JSON.parse(e.data)))
    }
  }
  const { ctx, command, render, key, $, seen, prefix, parse, lights } = await import('./setup.mjs')
  const saved = (slot = 'auto') => parse(seen.get(prefix + slot)).worlds.block
  async function until(fn, why) {
    for (let i = 0; i < 350; i++) {
      if (fn()) return
      await delay(30)
    }
    throw Error(why)
  }
  const room = (n) => $('#coast [aria-label="Raum · ' + n + '/2"]')
  function place(name) {
    key('KeyI')
    command('.cargo', name)
    render(3)
    key('KeyE')
    render(2)
  }
  function toggle() {
    command('#tools', 'Wetter')
    command('main', 'Alle Lampen an / aus')
  }
  async function run(op) {
    if (op === 'private') {
      command('#coast', 'Erkunden')
      render(3)
      place('Wegweiser')
      command('#coast', 'Benutzen')
      key('KeyE')
      $('main input').value = 'Privater Text'
      command('main', 'Übernehmen')
      key('Escape')
      assert.equal(Object.values(saved().signs)[0], 'Privater Text')
    }
    if (op === 'first' || op === 'second') {
      command('#coast', 'Zu zweit')
      command('main', 'Raum betreten')
      await until(() => room(op === 'first' ? 1 : 2), 'Raumbeitritt ' + op)
      render(3)
      assert.ok(ctx.mode.walking)
    }
    if (op === 'build') {
      await until(() => room(2), 'Warten auf zweite Figur')
      place('Spielekiste')
      await until(() => received.some((m) => m.type === 'edit'), 'Bauen über die Spieloberfläche')
      render(3)
      assert.equal($('#targetName').textContent, 'Spielekiste')
      toggle()
      await until(() => lights[0].on === false, 'Licht auf dem ersten Gerät')
    }
    if (op === 'wait') {
      await until(() => received.some((m) => m.cells?.[0][3] === 35), 'Empfang der Spielekiste')
      await until(() => lights[0].on === false, 'Licht im zweiten Spiel')
    }
    if (op === 'save') {
      assert.ok(ctx.save())
      return saved()
    }
    if (op === 'adopt') {
      command('#coast', 'Raum · 2/2')
      command('main', 'Bauwerk übernehmen')
      return saved()
    }
    if (op === 'switch') toggle()
    if (op === 'check') await until(() => lights[0].on === true, 'Licht im ersten Spiel')
    if (op === 'backup') return saved('backup')
    return true
  }
  parentPort.on('message', async (op) => {
    try {
      parentPort.postMessage(await run(op))
    } catch (e) {
      parentPort.postMessage({ error: e.stack })
    }
  })
  parentPort.postMessage(true)
}
