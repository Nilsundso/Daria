import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import {
  state,
  url,
  seen,
  ctx,
  scene,
  render,
  command,
  game,
  local,
  $,
  id,
  at,
  listeners,
  T,
  key,
  dialog,
} from './setup.mjs'
const { camera, orbit } = ctx
const top = 'Herd von oben',
  side = 'Backofen von der Seite',
  turntable = 'Plattenspieler aus der Nähe',
  table = 'Esstisch aus der Nähe'
const sizes = [
  [1365, 768],
  [390, 844],
  [844, 390],
  [320, 568],
]
let count = 0
function wait(predicate) {
  for (let n = 0; n < 400 && !predicate(); n++) ctx.step(0.1)
  assert.ok(predicate(), $('#now').textContent)
}
function jump(status, seconds) {
  wait(() => $('#now').textContent === status)
  assert.ok(ctx.save())
  ctx.step(seconds - local.agenda[0][0].elapsed)
  command('#life', 'Pause')
  assert.equal(game.speed, 0)
}
function choose(label, source) {
  if (source) assert.ok(ctx.interact(source))
  else command('#camera', 'Kamerawinkel')
  command('main', label)
  assert.ok(!dialog.open)
  assert.equal(ctx.room(), label === turntable ? 3 : label === table ? 1 : 0)
  render(2)
}
function size(w, h) {
  globalThis.innerWidth = w
  globalThis.innerHeight = h
  for (const handle of listeners.get('resize')) handle()
  render(2)
}
const location = (name) => scene.getObjectByName(name).getWorldPosition(new T.Vector3())
function check(expected, samples) {
  const target = orbit.target.clone()
  for (const [w, h] of sizes) {
    size(w, h)
    assert.ok(orbit.target.distanceTo(target) < 0.001)
    assert.ok(camera.zoom <= orbit.maxZoom)
    for (const pos of samples) {
      const v = pos.clone().project(camera)
      assert.ok(Math.abs(v.x) < 0.78 && Math.abs(v.y) < 0.62, id + ' ' + w + ' ' + v.toArray())
      const hit = at({ clientX: (1 + v.x) * w * 0.5, clientY: (1 - v.y) * h * 0.5 })
      assert.equal(hit, expected, id + ' ' + w + ' ' + pos.toArray() + ' hit ' + hit)
      count++
    }
  }
  assert.ok(ctx.save())
  assert.deepEqual(local.view.slice(4, 7), target.toArray())
  assert.equal(local.view[7], camera.zoom)
}
// A restored pour must keep both streams, changing levels, the different
// rotations of the ladles and the camera even before the first active tick.
function pourFrame() {
  return [
    'Topfinhalt',
    'Speise-0',
    'Speise-1',
    'Schöpfkelle-0',
    'Schöpfkelle-1',
    'Gießstrahl-0',
    'Gießstrahl-1',
  ].map((name) => {
    const obj = scene.getObjectByName(name)
    assert.ok(obj.visible)
    obj.updateWorldMatrix(true, false)
    return obj.matrixWorld.toArray()
  })
}
if (process.argv[2] === '--journey') {
  assert.equal(game.speed, 0)
  assert.deepEqual(pourFrame(), state.frame)
  assert.ok(orbit.target.distanceTo(new T.Vector3(...state.target)) < 1e-8)
  assert.equal(camera.zoom, state.zoom)
  render(6)
  assert.deepEqual(pourFrame(), state.frame)
  assert.ok(!local.dinners && !game.bond)
  command('#life', 'Weiter')
  wait(() => game.bond === 1)
  assert.equal(local.dinners, 1)
  assert.ok(!local.dishes && !scene.getObjectByName('Anrichten'))
  process.exit(0)
}
if (!local.people) {
  choose(top)
  assert.ok(!local.people, 'A camera choice must not turn on the characters')
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
choose(turntable, 'music')
check('music', [new T.Vector3(-4.912, 0.897, 4.494)])
if (id === 'traum')
  for (const key of ['recordToggle', 'recordNext'])
    check(key, [location(key).add(new T.Vector3(0, 0.016, 0))])
const audio = $('audio')
audio.play = () => {
  audio.onplay()
  return Promise.resolve()
}
audio.pause = () => audio.onpause()
audio.currentTime = 0
audio.duration = 180
command('#actions', 'Lied 1 abspielen')
assert.equal(audio.dataset.track, '0')
const disc = scene.getObjectByName('Schallplatte')
const arm = scene.getObjectByName('Tonarm')
assert.equal(Boolean(arm && disc), id === 'traum')
const distance = () => {
  const needle = location('Tonabnehmer'),
    center = location('Schallplatte')
  return Math.hypot(needle.x - center.x, needle.z - center.z)
}
render(10)
if (disc) {
  assert.ok(
    !scene.getObjectByName('Abspielen').visible && scene.getObjectByName('Pausieren').visible,
  )
  assert.ok(Math.abs(distance() - 0.306) < 1e-5)
  audio.currentTime = 0.45
  render()
  assert.ok(Math.abs(disc.rotation.y + Math.PI / 2) < 1e-5)
}
audio.currentTime = 90
render(2)
if (disc) assert.ok(Math.abs(distance() - 0.2155) < 1e-5)
command('#actions', 'Lied 1 pausieren')
const angle = disc?.rotation.y
render(10)
if (disc) {
  assert.ok(
    scene.getObjectByName('Abspielen').visible && !scene.getObjectByName('Pausieren').visible,
  )
  assert.equal(arm.rotation.y, 0.12)
  assert.equal(disc.rotation.y, angle)
}
assert.ok(ctx.save())
assert.deepEqual(game.bookmark, [0, 90])
// The deck can resume a bookmark if a fresh document has no media source.
audio.removeAttribute('src')
delete audio.dataset.track
audio.currentTime = 0
command('#actions', 'Lied 1 abspielen')
audio.onloadedmetadata()
assert.equal(audio.currentTime, 90)
const labels = new Set()
for (let n = 0; n < 6; n++) {
  if (disc) {
    const sticker = disc.children.find((o) => o.material?.map).material.map.image
    labels.add(String(sticker.getContext('2d').getImageData(76, 149, 1, 1).data))
  }
  command('#actions', 'Nächstes Lied')
  render()
  assert.equal(audio.dataset.track, String((n + 1) % 6))
  assert.ok(audio.src.endsWith('Musik' + (((n + 1) % 6) + 1) + '.mp3'))
}
if (disc) assert.equal(labels.size, 6)
command('#actions', 'Lied 1 pausieren')
assert.equal(dialog.open, false)
choose('Kühlschrank aus der Nähe', 'fridge')
assert.ok(!$('#recordToggle'))
if (id === 'traum') assert.equal(scene.getObjectByName('Terrassendach').visible, false)
check('fridge', [new T.Vector3(2.84, 1.65, 3.94)])
check('secret', [new T.Vector3(2.964, 1.184, 3.995)])
assert.ok(ctx.interact('cooking'))
command('main', 'Zusammen kochen')
jump('Anrichten', 3.32)
assert.ok(ctx.save())
const atPause = local.agenda[0][0].elapsed
choose(top, 'cooking')
check('cooking', [
  location('Speise-0'),
  location('Speise-1'),
  location('Schöpfkelle-0'),
  location('Schöpfkelle-1'),
  new T.Vector3(5.565, 1.37, 5.336),
])
assert.equal(local.agenda[0][0].elapsed, atPause)
const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--journey'], {
  input: JSON.stringify({
    href: url.href,
    values: [...seen],
    frame: pourFrame(),
    target: orbit.target.toArray(),
    zoom: camera.zoom,
  }),
  timeout: 60000,
  encoding: 'utf8',
})
assert.equal(child.status, 0, child.error?.message || child.stderr)
const zoom = camera.zoom
command('#camera', 'Weiter')
assert.ok(camera.zoom < zoom)
key('ArrowRight')
assert.ok(Math.abs(orbit.target.x - 5.17) > 0.01)
command('#life', 'Weiter')
wait(() => game.bond === 1)
assert.ok(ctx.interact('supper'))
command('main', 'Zusammen essen')
jump('Essen', 2.62)
choose(table, 'supper')
check(
  'supper',
  [location('Portion-0'), location('Portion-1')].map((v) => v.add(new T.Vector3(0, 0.106, 0))),
)
command('#life', 'Weiter')
wait(() => game.bond === 2)
assert.ok(ctx.interact('cooking'))
command('main', 'Rezept auswählen')
;[...document.querySelectorAll('main .idea-grid button')]
  .find((b) => b.textContent.includes('Gnocchi vom Blech'))
  .click()
command('main', 'Dieses Rezept zusammen kochen')
for (const time of [3.3, 4.87, 5.48, 10.28, 11.44]) {
  jump('Backen · Gnocchi vom Blech', time)
  choose(side, time === 3.3 ? 'cooking' : null)
  check('cooking', [location('Backblech')])
  command('#life', 'Weiter')
}
jump('Anrichten · Gnocchi vom Blech', 2.46)
choose(top)
check('cooking', [location('Speise-0'), location('Speise-1')])
// Normal motion eases into a shot. Manual control must interrupt it.
globalThis.matchMedia = () => ({ matches: false })
const from = orbit.target.clone()
choose(table)
assert.ok(
  orbit.target.distanceTo(from) > 0.1 &&
    orbit.target.distanceTo(new T.Vector3(0.17, 1.09, 5.84)) > 0.1,
)
orbit.dispatchEvent({ type: 'start' })
const paused = orbit.target.clone()
render(15)
assert.ok(paused.distanceTo(orbit.target) < 1e-6)
choose(table)
render(20)
assert.ok(orbit.target.distanceTo(new T.Vector3(0.17, 1.09, 5.84)) < 0.01)
command('#camera', 'Ansicht zurücksetzen')
render(20)
assert.equal(ctx.room(), -1)
if (id === 'traum') assert.equal(scene.getObjectByName('Terrassendach').visible, true)
assert.equal(game.bond, 2)
assert.equal(local.dinners, 0)
console.log(
  id,
  count,
  'visible targets in five camera views, six local tracks, resize, free controls, pause and restored pour OK',
)
