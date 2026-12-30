// Actual block placement and interaction handlers, with Three.js raycasting.
import assert from 'node:assert/strict'
process.argv[2] = 'block'
const {
  $,
  all,
  id,
  key,
  command,
  render,
  click,
  ctx,
  local,
  seen,
  prefix,
  parse,
  dialog,
  calendarPath,
  scene,
  T,
} = await import('./setup.mjs')
const { blocks } = await import('../../wohnung/welten/blocks.js')
assert.equal(id, 'block')
const saved = () => parse(seen.get(prefix + 'auto')).worlds.block
const tool = (label) => {
  command('#coast', label)
  key('KeyE')
  render(2)
}
const place = (n) => {
  key('KeyI')
  if (n === 26 || n === 35) {
    const search = $('.stock input')
    search.value = 'Schneeball'
    search.oninput()
    assert.equal($('.missing').hidden, false)
    search.value = n === 26 ? 'falltur' : 'spiele'
    search.oninput()
    assert.equal($('.missing').hidden, true)
    assert.equal(all('.cargo button').filter((b) => !b.hidden).length, 1)
  }
  command('.cargo', blocks[n][0])
  render(2)
  key('KeyE')
  render(3)
  assert.deepEqual(Object.values(saved().changes), [n], blocks[n][0])
}
const remove = () => {
  dialog.close()
  render(2)
  tool('Abbauen')
  assert.deepEqual(saved().changes, {})
}
command('#coast', 'Erkunden')
render(3)
for (const n of [1, 5]) {
  place(n)
  remove()
}
place(28)
tool('Benutzen')
command('main', 'Sand zu Glas schmelzen')
assert.equal(saved().bag[6], 1)
assert.equal(saved().bag[1], 0)
assert.equal(saved().bag[5], 0)
command('main', 'Kochideen')
assert.equal(all('.idea-grid button').length, 12)
remove()
place(27)
tool('Benutzen')
command('main', 'Einlagern · Glas')
assert.equal(saved().bag[6], 0)
assert.equal(saved().stash[6], 1)
remove()
place(27)
tool('Benutzen')
command('main', 'Nehmen · Glas')
assert.equal(saved().stash[6], 0)
assert.equal(saved().bag[6], 1)
remove()
place(30)
tool('Benutzen')
const label = 'Zum See <Wiese> & Steg'
$('main input').value = label
command('main', 'Übernehmen')
render(2)
assert.deepEqual(Object.values(saved().signs), [label])
assert.equal($('#targetName').textContent, label)
assert.equal($('#targetName').children.length, 0)
remove()
assert.deepEqual(saved().signs, {})
place(29)
const before = local.lamps
tool('Benutzen')
assert.equal(saved().lamps, !before)
tool('Benutzen')
assert.equal(saved().lamps, before)
remove()
for (const n of [31, 32, 33, 34, 36, 37]) {
  place(n)
  tool('Benutzen')
  assert.ok(dialog.open, blocks[n][0])
  if (n === 31) {
    const path = calendarPath(new Date())
    if (path) assert.equal($('main img').getAttribute('src'), path)
    else assert.match($('main').textContent, /29\. Februar/)
  }
  if (n === 32) assert.equal(all('.gallery img').length, 3)
  if (n === 33) assert.equal(all('main button').length, 7)
  if (n === 34) assert.ok($('main [aria-label="Lagerfeuer-Videos"]'))
  if (n === 36) assert.ok($('#count'))
  if (n === 37) assert.equal(all('.idea-grid button').length, 12)
  remove()
}
place(35)
tool('Benutzen')
render(12)
assert.ok(ctx.shelf.active)
assert.equal(all('.shelf-list button').length, 58)
click('[data-go=back]')
render(12)
assert.ok(!ctx.shelf.active)
if (!ctx.mode.walking) command('#coast', 'Erkunden')
remove()
place(26)
key('Escape')
render(3)
// Raycast against both physical orientations, not a synthetic target id.
const [x, y, z] = Object.keys(saved().changes)[0].split(',').map(Number)
for (const [height, expected] of [
  [0.92, 25],
  [0.5, 26],
]) {
  const ray = new T.Raycaster(
    new T.Vector3((x + 0.5) / 2, (y + height) / 2, (z + 1.01) / 2),
    new T.Vector3(0, 0, -1),
    0,
    0.51,
  )
  const hit = ray.intersectObjects(
    scene.children.filter((o) => o.userData.voxel),
    false,
  )[0]
  assert.ok(hit, 'Sichtbare Falltür')
  assert.ok(ctx.interact(null, hit))
  render(2)
  assert.deepEqual(Object.values(saved().changes), [expected])
}
console.log(
  'Falltür, Ofen, Truhe, Wegweiser, Licht und sieben persönliche Gegenstände in der Szene bestanden',
)
process.exit(0)
