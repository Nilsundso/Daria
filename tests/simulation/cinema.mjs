import assert from 'node:assert/strict'
process.argv[2] ??= 'traum'
const { ctx, command, game, local, dialog, $, id, scene, seen, prefix, parse, render, action, T } =
  await import('./setup.mjs')
const { rooms, state, pick } = await import('../../wohnung/model.js')
const screen = rooms[1].screen,
  original = screen.material
const expandButton = $('#life [aria-label="Großbild"]')
const where = () => $('#now').dataset.phase
const wait = (check) => {
  for (let i = 0; i < 180 && !check(); i++) ctx.step(0.2)
  assert.ok(check(), $('#now').textContent)
}
const pixels = () => $('#cinema canvas').getContext('2d').canvas.toBuffer('image/png')
const saved = () => {
  assert.ok(ctx.save())
  return parse(seen.get(prefix + 'auto')).worlds[id]
}
const start = (source) => {
  if (source === 'day') command('#life', 'Tagesablauf')
  else assert.ok(ctx.interact(source))
  command('main', 'Kino zu zweit')
  wait(() => where() === 'active')
  assert.equal($('#now').textContent, 'Filmabend')
  assert.ok(!$('#cinema'))
  assert.ok(expandButton.hidden)
  ctx.step(2.44)
  assert.ok($('#cinema canvas'))
  assert.ok(!expandButton.hidden)
  const { agenda } = saved()
  assert.deepEqual(agenda[0], agenda[1])
  assert.equal(agenda[0][0].key, 'film')
  assert.ok(agenda[0][0].together)
  return agenda[0][0].elapsed
}
if (!local.people) {
  assert.equal(ctx.interact('tv'), false)
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
assert.equal(state.tv, false)
const elapsed = start('tv')
const mat = screen.material
assert.ok(screen.visible)
assert.notEqual(mat, original)
assert.equal(mat.name, 'Abend am See')
assert.equal(mat.map.image, $('#cinema canvas'))
let freed = 0
for (const asset of [mat, mat.map]) asset.addEventListener('dispose', () => freed++)
const p = screen.getWorldPosition(new T.Vector3())
const hit = new T.Raycaster(
  p.clone().add(new T.Vector3(1, 0, 0)),
  new T.Vector3(-1, 0, 0),
).intersectObject(screen)[0]
assert.equal(pick(hit), 'tv')
const roots = [0, 1].map((i) => scene.children.find((o) => o.userData.action === 'person' + i))
assert.ok(Math.abs(roots[0].position.distanceTo(roots[1].position) - 0.8) < 0.001)
const a = pixels()
command('#life', 'Großbild')
assert.ok($('#cinema').open)
ctx.step(14.55 - elapsed)
const b = pixels()
assert.ok(!a.equals(b))
command('#cinema', 'Pause')
assert.equal(game.speed, 0)
const paused = saved().agenda
const version = mat.map.version
render(10)
ctx.step(9)
assert.deepEqual(saved().agenda, paused)
assert.equal(mat.map.version, version)
assert.ok(b.equals(pixels()))
command('#cinema', 'Weiter')
assert.equal(game.speed, 1)
render(3)
assert.ok(mat.map.version > version)
command('#cinema', 'Zurück zum Sofa')
assert.ok(!$('#cinema').open)
command('#life', 'Großbild')
wait(() => where() === 'idle')
assert.ok(!$('#cinema') && expandButton.hidden)
assert.equal(freed, 2)
assert.equal(screen.material, original)
assert.equal(screen.visible, false)
assert.equal(game.bond, 1)
assert.ok(!saved().agenda)

// Preserve the old toggle and the film-idea and campfire choices.
action('tv')
command('main', 'Filmidee ziehen')
assert.ok($('main [aria-label="Lagerfeuer-Videos"]'))
dialog.close()
start('sofa')
command('#life', 'Tagesablauf')
command('.routine', '1. Filmabend abbrechen')
dialog.close()
assert.ok(!$('#cinema') && expandButton.hidden)
wait(() => where() === 'idle')
assert.equal(screen.material, original)
assert.ok(state.tv && screen.visible)
assert.equal(game.bond, 1)
start('day')
command('#camera', 'Figuren und Alltag')
command('main', 'Figuren ausblenden')
assert.ok(!$('#cinema') && expandButton.hidden && !saved().agenda)
assert.ok(state.tv && screen.visible)
assert.equal(game.bond, 1)
console.log(
  id,
  'Cinema, real canvas frames, enlarged playback, pause, finish, cancel, disposal and legacy film menu OK',
)
