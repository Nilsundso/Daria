import assert from 'node:assert/strict'
import { recipeBook } from '../../wohnung/ideas.js'
process.argv[2] ??= 'traum'
const { ctx, command, game, local, dialog, $, all, id, scene, seen, prefix, parse, T } =
  await import('./setup.mjs')
const { pick, rooms } = await import('../../wohnung/model.js')
const state = () => {
  assert.ok(ctx.save())
  return parse(seen.get(prefix + 'auto')).worlds[id]
}
const wait = (check) => {
  for (let n = 0; n < 200 && !check(); n++) ctx.step(0.16)
  assert.ok(check(), $('#now').textContent)
}
function select(recipe) {
  const { category, title } = recipeBook[recipe]
  assert.ok(ctx.interact('cooking'))
  command('main', 'Rezept auswählen')
  assert.equal(all('.idea-grid button').length, 12)
  all('.filters button')
    .find((b) => b.textContent === category)
    .click()
  assert.equal(all('.idea-grid button').length, 3)
  all('.idea-grid button')
    .find((b) => b.textContent.includes(title))
    .click()
  assert.equal($('article h3').textContent, title)
  assert.equal(all('article li').length, 3)
  command('main', 'Dieses Rezept zusammen kochen')
  assert.equal(dialog.open, false)
}
if (!local.people) {
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
function dine() {
  assert.ok(ctx.interact('supper'))
  command('main', 'Zusammen essen')
}
select('lemon')
wait(() => $('#now').dataset.phase === 'active')
ctx.step(2)
command('#life', 'Tagesablauf')
command('.routine', '1. Kochen · Zitronen-Spaghetti abbrechen')
dialog.close()
wait(() => $('#now').dataset.phase === 'idle')
assert.equal(game.bond, 0)
assert.equal(local.dinners, undefined)
assert.equal(local.dishes, undefined)

const entries = Object.entries(recipeBook)
const { drawer, coils } = rooms[0].oven
const snapshot = () => JSON.stringify([game.minutes, game.needs, game.bond, state().agenda])
const before = snapshot()
for (const dt of [-0.03, 0, NaN, Infinity]) {
  ctx.step(dt)
  assert.equal(snapshot(), before)
}
select('gnocchi')
wait(() => $('#now').dataset.phase === 'active')
ctx.step(2.23 - state().agenda[0][0].elapsed)
assert.equal(drawer.position.z, 0.39)
command('#life', 'Tagesablauf')
command('.routine', '1. Kochen · Gnocchi vom Blech abbrechen')
dialog.close()
ctx.step(0.01)
assert.equal(drawer.position.z, 0.39)
wait(() => $('#now').dataset.phase === 'idle')
assert.equal(drawer.position.z, 0)
assert.ok(!coils.visible && !local.dinners && !game.bond)
for (const [i, [key, { title }]] of entries.entries()) {
  select(key)
  const { agenda } = state()
  assert.ok(agenda.every((queue) => queue[0].recipe === key))
  wait(() => $('#now').textContent === 'Kochen · ' + title)
  ctx.step(2.1 - state().agenda[0][0].elapsed)
  for (const suffix of ['Zubereitung', 'Zutaten']) {
    const food = scene.getObjectByName(title + ' · ' + suffix)
    assert.ok(food?.children.some((o) => o.isMesh))
  }
  assert.ok(state().agenda.every((queue) => queue[0].elapsed >= 2))
  if (['gnocchi', 'flatbread', 'sweetPotato', 'crumble'].includes(key)) {
    const tray = scene.getObjectByName('Backblech')
    assert.ok(tray.visible && tray.parent === drawer)
    ctx.step(2.23 - state().agenda[0][0].elapsed)
    assert.equal(drawer.position.z, 0.39)
    assert.ok(!coils.visible)
    const first = tray.getWorldPosition(new T.Vector3())
    command('#life', 'Pause')
    ctx.step(2)
    assert.equal(drawer.position.z, 0.39)
    command('#life', 'Weiter')
    ctx.step(3.5 - state().agenda[0][0].elapsed)
    assert.equal(drawer.position.z, 0)
    assert.ok(coils.visible)
    assert.ok(Math.abs(tray.getWorldPosition(new T.Vector3()).distanceTo(first) - 0.39) < 1e-6)
    ctx.step(1.27)
    assert.equal(drawer.position.z, 0.39)
    assert.ok(!coils.visible)
  }
  if (key === 'pancakes') {
    const cake = scene.getObjectByName(title + ' · Zubereitung')
    assert.ok(scene.getObjectByName('Pfannenwender').visible)
    const start = cake.position.y
    ctx.step(3.57 - state().agenda[0][0].elapsed)
    assert.ok(Math.abs(cake.rotation.z + Math.PI / 2) < 0.00001)
    assert.ok(cake.position.y > start + 0.25)
    ctx.step(0.35)
    assert.ok(Math.abs(cake.position.y - start) < 0.00001)
    assert.equal(cake.rotation.z, -Math.PI)
  }
  wait(() => game.bond === i + 1)
  assert.ok(!coils.visible && drawer.position.z === 0)
  assert.equal(state().dishes[i], key)
  assert.equal(local.dinners, i + 1)
}
dine()
dine()
command('#life', 'Tagesablauf')
assert.ok($('.routine').textContent.includes('Knusprige Bohnen-Wraps'))
command('.routine', '1. Essen · Zitronen-Spaghetti abbrechen')
assert.ok($('.routine').textContent.includes('Zitronen-Spaghetti'))
dialog.close()
const models = new Set()
let released = 0
for (const [i, [key, { title }]] of entries.entries()) {
  if (i) dine()
  wait(() => $('#now').textContent === 'Essen · ' + title)
  assert.equal(state().dishes[0], key)
  const table = scene.getObjectByName('Essen für zwei')
  assert.ok(table.visible)
  const servings = table.getObjectsByProperty('name', title)
  assert.equal(servings.length, 2)
  table.updateWorldMatrix(true, true)
  for (const meal of servings) {
    const center = meal.parent.getWorldPosition(new T.Vector3())
    assert.equal(center.y, id === 'traum' ? 1.015 : 0.963)
    const ray = new T.Raycaster(center.add(new T.Vector3(0, 1, 0)), new T.Vector3(0, -1, 0))
    const [hit] = ray.intersectObject(table, true)
    assert.ok(hit)
    assert.equal(pick(hit), 'supper')
  }
  const dish = servings[0].children.find((o) => o.isMesh)
  const geometry = dish.geometry
  assert.ok(geometry.attributes.position.array.every(Number.isFinite))
  models.add([geometry.index.count, geometry.attributes.color.array.slice(0, 3)].join())
  geometry.addEventListener('dispose', () => released++)
  assert.equal(released, i)
  ctx.step(2.5)
  const utensil = [
    'lemon',
    'wraps',
    'peanut',
    'gnocchi',
    'flatbread',
    'sweetPotato',
    'pancakes',
  ].includes(key)
    ? 'Essgabel'
    : 'Esslöffel'
  for (const n of [0, 1]) assert.ok(table.getObjectByName(utensil + '-' + n)?.visible)
  wait(() => game.bond === entries.length + i + 1)
  assert.equal(local.dinners, entries.length - i - 1)
}
assert.equal(state().dishes, undefined)
assert.equal(models.size, 12)
assert.equal(released, 11)
assert.equal(state().agenda, undefined)
assert.ok(!scene.getObjectByName('Essen für zwei').visible)
console.log(
  id,
  '12 recipes, both stations, 24 servings, disposal, cancellation and FIFO serving OK',
)
