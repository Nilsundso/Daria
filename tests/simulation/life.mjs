import assert from 'node:assert/strict'
process.argv[2] ??= 'traum'
const { ctx, command, render, game, local, dialog, $, all, id, T, scene, at, prefix, seen, parse } =
  await import('./setup.mjs')
const { rooms } = await import('../../wohnung/model.js')
const select = (name) => command('#life', name)
const queue = () => select('Tagesablauf')
const choose = (obj, label) => {
  assert.ok(ctx.interact(obj))
  command('main', label)
}
const phase = () => $('#now').dataset.phase
function wait(fn) {
  for (let n = 0; n < 240 && !fn(); n++) render()
  assert.ok(fn(), $('#now').textContent)
}
if (id === 'zuhause') {
  assert.equal(local.people, false)
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
assert.ok(local.people)
assert.equal(all('#life canvas').length, 2)
assert.ok(all('#life canvas').every((c) => c.width === 112 && c.height === 112))
const points = ctx.people()
const roots = [0, 1].map((i) => scene.children.find((o) => o.userData.action === 'person' + i))
const palm = (root, side) =>
  root
    .getObjectByName('forearm-' + side)
    .localToWorld(id === 'traum' ? new T.Vector3(0, -0.325, 0.012) : new T.Vector3(0, -0.284, 0))
function utensils(kind, lengths) {
  for (let n = 0; n < 20; n++) {
    render(1, 50)
    roots.forEach((root, i) => {
      const spoon = scene.getObjectByName(kind + '-' + i)
      assert.ok(spoon?.visible, kind)
      const grip = spoon.localToWorld(new T.Vector3(0, lengths[i], 0))
      assert.ok(grip.distanceTo(palm(root, 'positive')) < 1e-5)
    })
  }
}
points[0].splice(0, 4, -1, 0, -4.2, 0)
points[1].splice(0, 4, 1, 0, -4.2, 0)
ctx.relocate()
const go = (x) => ctx.interact(1, { point: { x, y: 0, z: -4.2 } })
select('Daria')
go(1)
select('Nils')
assert.equal($('#life [aria-label="Nils"]').getAttribute('aria-pressed'), 'true')
assert.equal($('#life [aria-label="Daria"]').getAttribute('aria-pressed'), 'false')
go(-1)
let min = Infinity
for (let n = 0; n < 45; n++) {
  render()
  min = Math.min(min, Math.hypot(points[0][0] - points[1][0], points[0][2] - points[1][2]))
}
assert.ok(min >= 0.56, min)
assert.deepEqual(
  points.map((p) => [p[0], p[2]]),
  [
    [1, -4.2],
    [-1, -4.2],
  ],
)
queue()
command('main', 'Winken')
choose('cooking', 'Zusammen kochen')
choose('music', 'Zusammen tanzen')
select('Daria')
render(2)
assert.equal(phase(), 'wait')
assert.match($('#now').textContent, /Wartet auf Nils/)
queue()
assert.equal(all('.routine li').length, 2)
command('.routine', '2. Tanzen abbrechen')
assert.equal(all('.routine li').length, 1)
dialog.close()
select('Nils')
queue()
assert.equal(all('.routine li').length, 2)
dialog.close()
select('Daria')
wait(() => phase() === 'active')
assert.equal($('#now').textContent, 'Kochen')
render(18)
utensils('Kochlöffel', [0.383, 0.312])
select('Pause')
const progress = () => {
  queue()
  const value = $('.routine progress').value
  dialog.close()
  return value
}
const atPause = progress()
assert.ok(atPause > 0 && atPause < 1)
assert.equal($('#now').style.getPropertyValue('--completion'), Math.floor(atPause * 100) + '%')
render(80)
select('Nils')
assert.equal(progress(), atPause)
select('Weiter')
queue()
command('.routine', '1. Kochen abbrechen')
assert.ok($('.routine button').disabled)
dialog.close()
render()
assert.equal(phase(), 'stop')
select('Daria')
assert.equal(phase(), 'stop')
render(20)
assert.equal(phase(), 'idle')
assert.equal(game.bond, 0)
assert.equal(local.dinners, undefined)
assert.equal(scene.getObjectByName('Suppentopf').visible, false)
assert.equal(scene.getObjectByName('Salatschüssel').visible, false)
assert.equal(scene.getObjectByName('Essen für zwei'), undefined)
choose('cooking', 'Zusammen kochen')
wait(() => $('#now').textContent === 'Anrichten')
const advanceSoup = (to) => {
  assert.ok(ctx.save())
  ctx.step(to - parse(seen.get(prefix + 'auto')).worlds[id].agenda[0][0].elapsed)
}
const top = scene.getObjectByName('Topfinhalt')
const startLevel = top.position.y
advanceSoup(1.86)
assert.ok(top.position.y < startLevel - 0.1)
for (const i of [0, 1]) {
  assert.ok(scene.getObjectByName('Kelleninhalt-' + i).visible)
  assert.ok(!scene.getObjectByName('Speise-' + i).visible)
}
advanceSoup(3.32)
const level = (i) => scene.getObjectByName('Speise-' + i).position.y
assert.ok(level(0) > level(1) && level(1) > 0.022)
for (const i of [0, 1]) {
  const stream = scene.getObjectByName('Gießstrahl-' + i)
  const soup = scene.getObjectByName('Speise-' + i).getWorldPosition(new T.Vector3())
  assert.ok(stream.visible && stream.scale.y > 0.2)
  assert.ok(stream.getWorldPosition(new T.Vector3()).distanceTo(soup) < 0.02)
}
assert.ok(!local.dinners && !game.bond)
advanceSoup(4.23)
for (const i of [0, 1]) {
  assert.ok(!scene.getObjectByName('Gießstrahl-' + i).visible)
  assert.ok(Math.abs(level(i) - 0.106) < 1e-8)
}
wait(() => game.bond === 1)
assert.equal(phase(), 'idle')
assert.equal(local.dinners, 1)
ctx.view.focus(1, true)
render(3)
const dishes = scene.getObjectByName('Essen für zwei')
assert.ok(dishes.visible)
const hits = [5.53, 6.15].map((z) => {
  const v = new T.Vector3(0.183, 1.128, z).project(ctx.camera)
  return at({ clientX: ((1 + v.x) * innerWidth) / 2, clientY: ((1 - v.y) * innerHeight) / 2 })
})
assert.ok(hits.includes('supper'), JSON.stringify(hits))
function checkGrip() {
  const palms = roots.map((root, i) => palm(root, i === 0 ? 'positive' : 'negative'))
  const gap = palms[0].distanceTo(palms[1])
  assert.ok(Math.abs(gap - 0.072 * Math.min(...roots.map((root) => root.scale.y))) < 0.003, gap)
}
choose('music', 'Händchen halten')
wait(() => phase() === 'active')
assert.equal($('#now').textContent, 'Händchen halten')
render(24)
checkGrip()
wait(() => game.bond === 2)
queue()
assert.ok(!all('main [aria-label="Kuscheln"]').length)
command('main', 'Zusammen kuscheln')
wait(() => phase() === 'active')
render(25)
checkGrip()
assert.ok(roots.every((root) => Math.cos(root.rotation.y + Math.PI / 2) > 0.999))
select('Nils')
queue()
command('.routine', '1. Kuscheln abbrechen')
dialog.close()
render(20)
assert.equal(phase(), 'idle')
assert.equal(game.bond, 2)
roots.forEach((root, i) =>
  assert.ok(root.position.distanceTo(new T.Vector3().fromArray(points[i])) < 1e-6),
)
game.needs.forEach((n) => (n[0] = 10))
choose('supper', 'Zusammen essen')
wait(() => phase() === 'active')
const chairDistance = () => rooms[1].chairs.map((c) => Math.abs(c.position.z))
render(8)
assert.deepEqual(chairDistance(), [1.29, 1.29])
render(12)
assert.deepEqual(chairDistance(), [0.89, 0.89])
utensils('Esslöffel', [0.187, 0.187])
assert.ok(ctx.save())
const saved = parse(seen.get(prefix + 'auto')).worlds[id]
assert.equal(saved.dinners, 1)
assert.equal(saved.agenda[1][0].key, 'dine')
queue()
assert.ok(!$('main [aria-label="Zusammen essen"]'))
command('.routine', '1. Essen abbrechen')
dialog.close()
render(8)
assert.deepEqual(chairDistance(), [1.29, 1.29])
render(12)
assert.deepEqual(chairDistance(), [0.89, 0.89])
assert.equal(local.dinners, 1)
assert.equal(game.bond, 2)
assert.ok(game.needs.every((n) => n[0] <= 10))
choose('cooking', 'Zusammen essen')
wait(() => game.bond === 3)
assert.equal(local.dinners, 0)
assert.equal(dishes.visible, false)
assert.ok(game.needs.every((n) => n[0] > 56))
queue()
assert.ok(!$('main [aria-label="Zusammen essen"]'))
dialog.close()
console.log(
  id,
  'Doors, queues, gestures, cooking, spoons, picking, dinner and cancellation OK, min distance',
  min,
)
