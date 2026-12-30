import assert from 'node:assert/strict'
process.argv[2] ??= 'traum'
const { ctx, command, render, game, local, dialog, $, all, id, T, scene } = await import(
  './setup.mjs'
)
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
const points = ctx.people()
points[0].splice(0, 4, -1, 0, -4.2, 0)
points[1].splice(0, 4, 1, 0, -4.2, 0)
ctx.relocate()
const go = (x) => ctx.interact(1, { point: { x, y: 0, z: -4.2 } })
select('Daria')
go(1)
select('Nils')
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
select('Pause')
const progress = () => {
  queue()
  const value = $('.routine progress').value
  dialog.close()
  return value
}
const atPause = progress()
assert.ok(atPause > 0 && atPause < 1)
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
choose('cooking', 'Zusammen kochen')
wait(() => game.bond === 1)
assert.equal(phase(), 'idle')
const roots = [0, 1].map((i) => scene.children.find((o) => o.userData.action === 'person' + i))
function checkGrip() {
  const palms = roots.map((root, i) => {
    const fore = root.getObjectByName(i === 0 ? 'forearm-positive' : 'forearm-negative')
    return fore.localToWorld(
      id === 'traum' ? new T.Vector3(0, -0.325, 0.012) : new T.Vector3(0, -0.284, 0),
    )
  })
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
console.log(
  id,
  'Door swap, wait, cancellation, pause, cooking and both hand contacts OK, min distance',
  min,
)
