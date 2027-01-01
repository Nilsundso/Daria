import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import {
  $, T, command, ctx, dialog, game, id, local, render, scene, seen, state, url,
} from './setup.mjs'

const { rooms } = await import('../../wohnung/model.js')
if (!local.people) {
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
const bed = rooms[2].bed
const chair = scene.getObjectByName('Schreibtischstuhl')
const people = [0, 1].map((i) => scene.children.find((o) => o.userData.action === 'person' + i))
const quilts = ['links', 'rechts'].map((side) => bed.getObjectByName('Bettdecke ' + side))
const book = (i) => people[i].getObjectByName('Lesebuch')
const save = () => {
  assert.ok(ctx.save())
  return local.agenda
}
const pose = () => {
  const values = []
  for (const root of [bed, chair, ...people]) {
    root.updateWorldMatrix(true, true)
    root.traverseVisible((o) => {
      if (!o.isMesh) return
      values.push(...o.matrixWorld.toArray(), ...(o.morphTargetInfluences || []))
      if (quilts.includes(o)) values.push(...o.geometry.attributes.position.array)
    })
  }
  return values
}
function match(previous) {
  const now = pose()
  assert.equal(now.length, previous.length)
  for (let i = 0; i < now.length; i++) {
    if (Math.abs(now[i] - previous[i]) < 1e-7) continue
    assert.fail([i, now[i], previous[i]].join(' '))
  }
}
function reset() {
  assert.equal(save(), undefined)
  assert.ok(!quilts.some((o) => o?.visible))
  assert.equal(chair.position.z, -4.187)
  assert.ok(!people.some((_, i) => book(i).visible))
}
if (state) {
  assert.equal(game.speed, 0)
  match(state.pose)
  render(6)
  match(state.pose)
  command('#life', 'Weiter')
  ctx.step(22)
  reset()
  assert.equal(game.bond, state.expected)
  process.exit(0)
}

function restart(expected) {
  assert.equal(game.speed, 0)
  save()
  const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--journey'], {
    input: JSON.stringify({ href: url.href, values: [...seen], pose: pose(), expected }),
    timeout: 60000,
    encoding: 'utf8',
  })
  assert.equal(child.status, 0, child.error?.message || child.stderr)
}
function order(label) {
  if (id === 'traum') assert.ok(ctx.interact('bed'))
  else command('#life', 'Tagesablauf')
  command('main', label)
}
function advance(label, seconds) {
  if (!game.speed) command('#life', 'Weiter')
  for (let n = 0; n < 300 && $('#now').textContent !== label; n++) ctx.step(0.1)
  assert.equal($('#now').textContent, label)
  ctx.step(seconds - save()[0][0].elapsed)
  command('#life', 'Pause')
  const before = pose()
  render(3)
  match(before)
}
order('Zusammen schlafen')
command('#camera', 'Kamerawinkel')
command('main', 'Doppelbett aus der Nähe')
advance('Schlafen', 2.58)
assert.ok(chair.position.z < -4.7)
restart(1)
advance('Schlafen', 6.15)
assert.equal(quilts.filter((o) => o?.visible).length, id === 'traum' ? 2 : 0)
restart(1)
advance('Schlafen', 11.42)
assert.ok(!quilts.some((o) => o?.visible))
command('#life', 'Weiter')
ctx.step(3)
reset()
assert.equal(game.bond, 1)

if (id === 'traum') {
  // Move both actors out of the footprint before using the real placement tool.
  for (const [name, x] of [['Nils', 1], ['Daria', -1]]) {
    command('#life', name)
    assert.ok(ctx.interact(1, { point: { x, y: 0, z: -4.2 } }))
    ctx.step(7)
  }
  assert.equal(save(), undefined)
  command('#camera', 'Einrichten')
  command('#builder', 'Doppelbett')
  const target = new T.Vector3(-2.75, 0, -2).project(ctx.camera)
  ctx.interact(1, null, {
    clientX: ((1 + target.x) * innerWidth) / 2,
    clientY: ((1 - target.y) * innerHeight) / 2,
  })
  command('#builder', 'Fertig')
  assert.equal(local.layout.at(-1)?.kind, 14)
  assert.equal(bed.position.x, -2.75)
}
order('Im Bett lesen')
command('#life', 'Nils')
order('Schlafen')
command('#life', 'Daria')
advance('Im Bett lesen', 8.04)
assert.ok(book(0).visible && !book(1).visible)
if (id === 'traum') assert.deepEqual(quilts.map((o) => o.visible), [false, true])
restart(1)
command('#life', 'Weiter')
ctx.step(10)
reset()

order('Zusammen im Bett kuscheln')
advance('Im Bett kuscheln', 6.28)
const before = pose()
command('#life', 'Tagesablauf')
command('.routine', '1. Im Bett kuscheln abbrechen')
dialog.close()
render(2)
match(before)
assert.ok(save().every(([q]) => q.stopping))
restart(1)
command('#life', 'Weiter')
ctx.step(5)
reset()
assert.equal(game.bond, 1)
console.log(id, 'Bed, separate covers, reading, chair, cancellation and four paused reloads OK')
