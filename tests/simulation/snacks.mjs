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
const { rooms } = await import('../../wohnung/model.js')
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
const door = scene.getObjectByName('Kühlschranktür')
assert.ok(door)
function frame() {
  const plates = [0, 1].map((i) =>
    ['Snackteller', 'Häppchen-0', 'Häppchen-1', 'Häppchen-2'].map((name) => {
      const obj = selected(i).getObjectByName(name)
      if (!obj) return null
      obj.updateWorldMatrix(true, false)
      return [obj.visible, ...obj.matrixWorld.toArray()]
    }),
  )
  return { plates, angle: door.rotation.y, hunger: game.needs.map((v) => v[0]) }
}
function restart(stage) {
  assert.equal(game.speed, 0)
  save()
  const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--journey'], {
    encoding: 'utf8',
    timeout: 60000,
    input: JSON.stringify({ href: url.href, values: [...seen], frame: frame(), stage }),
  })
  assert.equal(child.status, 0, child.error?.message || child.stderr)
}
if (process.argv[2] === '--journey') {
  assert.equal(game.speed, 0)
  assert.deepEqual(frame(), state.frame)
  render(6)
  assert.deepEqual(frame(), state.frame)
  if (state.stage === 'prepare') {
    command('#life', game.avatars[0].name)
    command('#life', 'Tagesablauf')
    command('.routine', '1. Snack zubereiten · Käsebrote abbrechen')
    dialog.close()
    assert.deepEqual(frame(), state.frame)
    command('#life', 'Weiter')
    ctx.step(0.75)
    assert.ok(!selected(0).getObjectByName('Snackteller'))
    assert.ok(door.rotation.y === 0)
    assert.equal(save()[1][0].snack, 'cucumber')
  } else command('#life', 'Weiter')
  ctx.step(28)
  assert.equal(save(), undefined)
  assert.ok(!scene.getObjectByName('Snackteller'))
  assert.ok(!local.dinners && !game.bond && door.rotation.y === 0)
  assert.ok(game.needs[1][0] > 50)
  if (state.stage === 'prepare') assert.ok(game.needs[0][0] <= 10)
  else assert.ok(game.needs[0][0] > 50)
  process.exit(0)
}

const fridge = () => {
  ctx.view.focus(0, true)
  render(2)
  const p = new V(2.74, 1.66, 3.95).project(ctx.camera)
  return at({ clientX: ((p.x + 1) * innerWidth) / 2, clientY: ((1 - p.y) * innerHeight) / 2 })
}
if (!local.people) {
  assert.equal(fridge(), 'fridge')
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
assert.equal(fridge(), 'fridge')
// Both entry points must collect the variety before queueing a task.
command('#life', 'Tagesablauf')
command('main', 'Snack zubereiten')
assert.equal(save(), undefined)
command('main', 'Zurück zum Tagesablauf')
command('main', 'Snack zubereiten')
command('main', 'Obstspieße')
assert.deepEqual(save(), [[{ key: 'snackPrep', snack: 'fruit' }], []])
command('#life', 'Tagesablauf')
command('main', 'Aktionen beenden')
assert.equal(save(), undefined)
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
// The first actor opens a single door. The second keeps the order
// until the working space is free.
const hand = (i) =>
  selected(i)
    .getObjectByName('forearm-positive')
    .localToWorld(id === 'traum' ? new V(0, -0.325, 0.012) : new V(0, -0.284, 0))
const plate = (i) => selected(i).getObjectByName('Snackteller')
const seekPrep = (t) => ctx.step(t - save()[0][0].elapsed)
wait(() => plate(0))
assert.ok(ctx.interact('fridge'))
command('main', 'Kühlschrank aus der Nähe')
render(2)
seekPrep(0.56)
assert.ok(hand(0).distanceTo(rooms[0].fridge.grip()) < 0.025)
seekPrep(1.04)
assert.ok(door.rotation.y < -0.46)
assert.ok(game.needs.every((n) => n[0] <= 10))
assert.equal(save().filter(([q]) => q?.key === 'snackPrep' && q.elapsed !== undefined).length, 1)
assert.ok(!plate(1))
assert.ok(
  hand(0).distanceTo(selected(0).getObjectByName('Häppchen-1').getWorldPosition(new V())) < 0.06,
)
command('#life', 'Pause')
restart('prepare')
command('#life', 'Weiter')
seekPrep(2.52)
assert.ok(door.rotation.y === 0)
const onCounter = plate(0).getWorldPosition(new V())
assert.ok(Math.abs(onCounter.y - 1.09) < 0.001)
assert.ok(onCounter.x > 3.5 && onCounter.x < 3.8 && onCounter.z > 3.5 && onCounter.z < 3.66)
// Picking the actor does not distinguish an unobstructed plate from
// one hidden by the head. The first mesh hit must belong to the bite.
const visibleFood = []
for (const time of [2.605, 3.42, 3.844]) {
  seekPrep(time)
  render(1, 0)
  const meshes = []
  scene.traverseVisible((o) => {
    if (o.isMesh && o.material.depthWrite) meshes.push(o)
  })
  const ray = new T.Raycaster()
  let count = 0
  for (let i = 0; i < 3; i++) {
    const piece = selected(0).getObjectByName('Häppchen-' + i)
    const p = piece.getWorldPosition(new V())
    const ndc = p.clone().project(ctx.camera)
    assert.ok(Math.abs(ndc.x) < 0.8 && Math.abs(ndc.y) < 0.8)
    ray.setFromCamera(ndc, ctx.camera)
    const [hit] = ray.intersectObjects(meshes, false)
    if (hit && piece.getObjectById(hit.object.id)) count++
  }
  visibleFood.push(count)
}
assert.ok(
  Math.min(...visibleFood) >= 1 && Math.max(...visibleFood) >= 2,
  id + ' snacks in view ' + visibleFood,
)
seekPrep(4.16)
const tray = plate(0)
ctx.step(1.35)
assert.equal(plate(0), tray)
assert.ok(save()[0][0].carrying && !local.agenda[0][0].elapsed)
assert.ok(game.needs.every((n) => n[0] <= 10))
command('#life', 'Pause')
restart('walk')
command('#life', 'Weiter')
wait(() => $('#now').textContent === 'Snack essen · Gurkentaler')
assert.ok(game.needs[1][0] <= 10)
ctx.step(0.5)
assert.ok([0, 1].every((i) => plate(i)?.parent.visible))
assert.ok(selected(0).getObjectByName('Snack · Käsebrote'))
assert.ok(selected(1).getObjectByName('Snack · Gurkentaler'))
assert.ok(game.needs[0][0] > 10 && game.needs[1][0] <= 10)
command('#life', 'Pause')
restart('eat')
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
  const palm = hand(0)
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
  visibleFood,
  'Kühlschrank, drei Snacks, beide Figuren, drei Neustarts, Abbruch, Verbrauch und Freigabe OK',
)
