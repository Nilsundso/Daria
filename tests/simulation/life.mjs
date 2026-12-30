import assert from 'node:assert/strict'
process.argv[2] ??= 'traum'
const { ctx, command, render, game, local, dialog, $, all, id } = await import('./setup.mjs')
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
console.log(
  id,
  'Door swap, wait, individual cancellation, paused timer and shared cooking OK, min distance',
  min,
)
