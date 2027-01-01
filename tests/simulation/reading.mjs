import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import {
  $, T, action, at, command, ctx, dialog, game, id, listeners, local, render,
  scene, seen, state, url,
} from './setup.mjs'

const { rooms } = await import('../../wohnung/model.js')
const { led } = await import('../../wohnung/regal/furniture.js')
const V = T.Vector3
const save = () => {
  assert.ok(ctx.save())
  return local.agenda
}
const people = [0, 1].map((i) => scene.children.find((o) => o.userData.action === 'person' + i))
const book = (i) => people[i].getObjectByName('Lesebuch')
const pose = () => {
  const transforms = []
  people.forEach((root, i) => {
    if (!book(i).visible) return
    root.updateWorldMatrix(true, true)
    root.traverseVisible((o) => {
      if (o.isMesh) transforms.push(...o.matrixWorld.toArray())
    })
  })
  return transforms
}
if (state) {
  assert.equal(game.speed, 0)
  assert.deepEqual(pose(), state.pose)
  render(6)
  assert.deepEqual(pose(), state.pose)
  command('#life', 'Weiter')
  ctx.step(28)
  assert.equal(save(), undefined)
  assert.ok(!book(0).visible && !book(1).visible)
  process.exit(0)
}
const hit = (point) => {
  const v = point.clone().project(ctx.camera)
  assert.ok(Math.max(Math.abs(v.x), Math.abs(v.y)) < 1)
  return at({ clientX: ((1 + v.x) * innerWidth) / 2, clientY: ((1 - v.y) * innerHeight) / 2 })
}
const detail = (name) => {
  command('#camera', 'Kamerawinkel')
  command('main', name)
  render(2)
}
if (id === 'zuhause') {
  ctx.view.focus(3, true)
  render(2)
  assert.equal(hit(new V(-4.59, 1.1, 6.26)), 'music')
  command('#camera', 'Kamerawinkel')
  assert.ok(!$('main [aria-label="Lesesessel aus der Nähe"]'))
  assert.ok(!$('main [aria-label="Buch auf dem Couchtisch"]'))
  console.log('Classic chair retained')
  process.exit(0)
}
assert.equal(id, 'traum')
const table = rooms[1].coffee
const page = () => table.localToWorld(new V(0.065, 0.695, -0.015))
const chair = () => new V(-4.59, 1.14, 6.26)
const toggle = new V(0.495, 1.79, -0.432)
  .applyAxisAngle(new V(0, 1, 0), -1.28)
  .add(new V(-4.59, 0, 6.26))
for (const [width, height] of [[1365, 768], [390, 844], [844, 390], [320, 568]]) {
  globalThis.innerWidth = width
  globalThis.innerHeight = height
  for (const handle of listeners.get('resize')) handle()
  detail('Lesesessel aus der Nähe')
  assert.equal(hit(chair()), 'nook')
  assert.equal(hit(toggle), led)
  assert.equal(hit(new V(-4.912, 0.94, 4.494)), 'music')
  ctx.view.focus(3, true)
  render(2)
  assert.equal(hit(new V(-5.4, 2.4, 5.51)), 'shelf')
  ctx.view.focus(1, true)
  render(2)
  assert.equal(hit(new V(-2.39, 1.21, 2.3)), 'sofa')
  assert.equal(hit(page()), 'pages')
  for (let turn = 0; turn < 4; turn++) {
    table.position.set(0, 0, 2)
    table.rotation.y = turn * Math.PI / 2
    detail('Buch auf dem Couchtisch')
    assert.equal(hit(page()), 'pages')
    assert.equal(hit(table.localToWorld(new V(-0.176, 0.846, 0.428))), 'fire')
    assert.equal(hit(table.localToWorld(new V(0.3, 0.62, 0.4))), 'games')
  }
  table.position.set(-3.996, 0, 2.243)
  table.rotation.y = 0
}
action(led)
render(2)
assert.ok(!led.on)
action(led)
render(2)
assert.ok(led.on)
for (const [i, source] of ['pages', 'nook'].entries()) {
  command('#life', game.avatars[i].name)
  assert.ok(ctx.interact(source))
  command('main', 'Im Sessel lesen')
  assert.ok(!dialog.open)
}
assert.deepEqual(save(), [[{ key: 'nook' }], [{ key: 'nook' }]])
const readers = new Set()
for (let n = 0; n < 300; n++) {
  ctx.step(0.1)
  const agenda = save()
  if (!agenda) break
  const i = agenda.findIndex(([q]) => q?.elapsed >= 3.45 && q.elapsed < 3.56)
  if (i < 0 || readers.has(i)) continue
  readers.add(i)
  assert.ok(book(i).visible && !book(1 - i).visible)
  for (const s of [-1, 1]) {
    const target = book(i).localToWorld(new V(s * 0.178, -0.065, -0.013))
    const forearm = people[i].getObjectByName('forearm-' + (s === 1 ? 'positive' : 'negative'))
    const palm = forearm.localToWorld(new V(0, -0.325, 0.012))
    assert.ok(palm.distanceTo(target) < 1e-5)
  }
  command('#life', 'Pause')
  save()
  const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--journey'], {
    encoding: 'utf8', timeout: 60000,
    input: JSON.stringify({ href: url.href, values: [...seen], pose: pose() }),
  })
  assert.equal(child.status, 0, child.error?.message || child.stderr)
  command('#life', 'Weiter')
}
assert.equal(readers.size, 2)
assert.equal(save(), undefined)
assert.equal(game.bond, 0)
console.log('Chair, lamp, sofa, turntable, shelf, four table rotations, two readers and paused restores OK')
