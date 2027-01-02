import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setImmediate } from 'node:timers/promises'

process.argv[2] = 'traum'
const { $, ctx, dialog, command, seen, prefix, parse } = await import('./setup.mjs')
const entry = readFileSync('index.html', 'utf8')
const version = $('meta[name="zuhause-version"]').getAttribute('content')
const next = entry.replace('content="' + version + '"', 'content="new.2"')
let result = () => new Response(entry)
let reloads = 0
const calls = []
location.reload = () => { reloads++ }
globalThis.fetch = async (path, opts) => {
  calls.push([path, opts.cache, opts.credentials, opts.redirect])
  return result()
}
const status = () => $('main [role="status"]').textContent
const update = () => $('main [aria-label="Speichern & aktualisieren"]')
async function check() {
  command('main', 'Auf Updates prüfen')
  await setImmediate()
}
async function apply() {
  assert.ok(!update().hidden && !update().disabled)
  update().click()
  await setImmediate()
}
command('#tools', 'Menü')
command('main', 'App & Zugang')
await setImmediate()
assert.match(status(), /aktuelle Version/)
assert.match($('main').textContent, /keinen eigenen Anmeldeschutz/)
assert.ok(update().hidden)
result = () => new Response(next)
await check()
assert.match(status(), /neue Version/)
assert.ok(document.body.classList.contains('has-update'))
result = () => { throw Error('offline') }
await apply()
assert.match(status(), /Verbindung/)
assert.ok(update().hidden && !document.body.classList.contains('has-update'))
result = () => new Response('Login', { headers: { 'X-Zuhause-Login': '1' } })
await check()
assert.match(status(), /Anmeldung ist abgelaufen/)
assert.ok(update().hidden)
result = () => new Response('<html></html>')
await check()
assert.match(status(), /fehlgeschlagen/)
assert.ok(update().hidden)
result = () => new Response(next)
await check()
ctx.mode.editing = true
await apply()
assert.match(status(), /Einrichten/)
ctx.mode.editing = false
ctx.mode.leave = () => false
await apply()
delete ctx.mode.leave
const slot = prefix + 'auto'
assert.ok(ctx.save())
const original = seen.get(slot)
seen.set(slot, 'other tab')
await apply()
assert.match($('.save-error').textContent, /Speicherkonflikt/)
assert.equal(seen.get(slot), 'other tab')
seen.set(slot, original)
update().click()
dialog.close()
await setImmediate()
assert.equal(reloads, 0)
ctx.view.appInfo()
await setImmediate()
ctx.view.time = 2
await apply()
assert.equal(reloads, 1)
assert.equal(parse(seen.get(slot)).worlds.traum.sun, 2)
for (const call of calls) assert.deepEqual(call, ['./index.html', 'no-store', 'same-origin', 'error'])
console.log('Update, Verbindungsfehler, abgelaufene Anmeldung, Abbruch, Speicherblockade und Laden nach Sicherung OK')
process.exit(0)
