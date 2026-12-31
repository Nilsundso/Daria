import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import {
  ctx,
  command,
  scene,
  render,
  T,
  id,
  game,
  local,
  seen,
  state,
  url,
  at,
  $,
  dialog,
} from './setup.mjs'
const V = T.Vector3
const save = () => {
  assert.ok(ctx.save())
  return local.agenda
}
const wait = (check) => {
  for (let n = 0; n < 340 && !check(); n++) ctx.step(0.1)
  assert.ok(check(), $('#now').textContent)
}
const selected = (i) => scene.children.find((o) => o.userData.action === 'person' + i)
const visible = (i) =>
  [0, 1, 2].filter((n) => selected(i).getObjectByName('Häppchen-' + n)?.visible)
const frame = () =>
  [0, 1].map((i) =>
    ['Snackteller', 'Häppchen-0', 'Häppchen-1', 'Häppchen-2'].map((name) => {
      const obj = selected(i).getObjectByName(name)
      assert.ok(obj)
      obj.updateWorldMatrix(true, false)
      return [obj.visible, ...obj.matrixWorld.toArray()]
    }),
  )
if (process.argv[2] === '--journey') {
  assert.equal(game.speed, 0)
  assert.deepEqual(frame(), state.frame)
  render(6)
  assert.deepEqual(frame(), state.frame)
  command('#life', 'Weiter')
  ctx.step(8)
  assert.equal(save(), undefined)
  assert.ok(!scene.getObjectByName('Snackteller'))
  assert.ok(!local.dinners && !game.bond)
  process.exit(0)
}

const fridge = () => {
  ctx.view.focus(0, true)
  render(2)
  const p = new V(2.74, 1.66, 3.95).project(ctx.camera)
  return at({ clientX: ((p.x + 1) * innerWidth) / 2, clientY: ((1 - p.y) * innerHeight) / 2 })
}
if (!local.people) {
  assert.equal(fridge(), 'date')
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
assert.equal(fridge(), 'fridge')
assert.ok(ctx.interact('fridge'))
command('main', 'Snack auswählen')
command('main', 'Zurück zum Kühlschrank')
assert.ok($('main [aria-label="Date-Ideen"]'))
dialog.close()
const order = (i, name) => {
  command('#life', game.avatars[i].name)
  assert.ok(ctx.interact('fridge'))
  command('main', 'Snack auswählen')
  command('main', name)
  assert.equal(dialog.open, false)
}
for (const values of game.needs) values[0] = 10
order(0, 'Käsebrote')
order(1, 'Gurkentaler')
assert.deepEqual(
  save().map((q) => q[0].snack),
  ['bread', 'cucumber'],
)
wait(() => [0, 1].every((i) => selected(i).getObjectByName('Snackteller')?.parent.visible))
assert.ok(selected(0).getObjectByName('Snack · Käsebrote'))
assert.ok(selected(1).getObjectByName('Snack · Gurkentaler'))
assert.ok(game.needs.every((n) => n[0] > 10))
command('#life', 'Pause')
save()
const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--journey'], {
  encoding: 'utf8',
  timeout: 60000,
  input: JSON.stringify({ href: url.href, values: [...seen], frame: frame() }),
})
assert.equal(child.status, 0, child.error?.message || child.stderr)
command('#life', 'Tagesablauf')
command('.routine', '1. Snack essen · Gurkentaler abbrechen')
dialog.close()
assert.equal(game.speed, 0)
assert.ok(!selected(1).getObjectByName('Snackteller'))
assert.ok(selected(0).getObjectByName('Snackteller'))
command('#life', 'Weiter')
ctx.step(8)
assert.equal(save(), undefined)
assert.ok(!local.dinners && !game.bond)
local.dinners = 1
local.dishes = { 0: 'dal' }
ctx.refresh()
assert.ok(ctx.interact('fridge'))
assert.ok($('main [aria-label="Zusammen essen"]'))
dialog.close()
order(0, 'Obstspieße')
wait(() => $('#now').textContent === 'Snack essen · Obstspieße')
const seek = (t) => ctx.step(t * 7 - save()[0][0].elapsed)
for (let n = 0; n < 3; n++) {
  seek(0.29 + 0.139 * (n + 0.01))
  assert.equal(visible(0).length, 3 - n)
  seek(0.29 + 0.139 * (n + 0.46))
  const piece = selected(0).getObjectByName('Häppchen-' + n)
  const palm = selected(0)
    .getObjectByName('forearm-positive')
    .localToWorld(id === 'traum' ? new V(0, -0.325, 0.012) : new V(0, -0.284, 0))
  assert.ok(piece.getWorldPosition(new V()).distanceTo(palm) < 0.075)
  seek(0.29 + 0.139 * (n + 0.71))
  assert.equal(visible(0).length, 2 - n)
}
let released = 0
scene.getObjectByName('Snackteller').traverse((o) => {
  if (o.isMesh) o.geometry.addEventListener('dispose', () => released++)
})
ctx.step(3)
assert.ok(released > 0)
assert.ok(!scene.getObjectByName('Snackteller') && !game.bond)
assert.equal(save(), undefined)
assert.equal(local.dinners, 1)
assert.deepEqual(local.dishes, { 0: 'dal' })
console.log(
  id,
  'Kühlschrank, drei Snacks, beide Figuren, Neustart, Abbruch, Verbrauch und Freigabe OK',
)
