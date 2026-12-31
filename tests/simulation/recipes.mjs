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
wait(() => $('#now').textContent === 'Backen · Gnocchi vom Blech')
ctx.step(2.23 - state().agenda[0][0].elapsed)
assert.equal(drawer.position.z, 0.39)
command('#life', 'Tagesablauf')
command('.routine', '1. Backen · Gnocchi vom Blech abbrechen')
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
  const baked = ['gnocchi', 'flatbread', 'sweetPotato', 'crumble'].includes(key)
  assert.ok(agenda.every(([q]) => q.key === (baked ? 'prepare' : 'cook')))
  let release = 0
  if (baked) {
    wait(() => $('#now').textContent === 'Backblech belegen · ' + title)
    const advance = (to) => ctx.step(to - state().agenda[0][0].elapsed)
    advance(0.86)
    const positions = () =>
      [0, 1].map((i) => scene.getObjectByName('Backform-' + i).getWorldPosition(new T.Vector3()))
    const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8)
    const work = scene.getObjectByName('Blech auf dem Herd')
    assert.ok(work.visible && !coils.visible && drawer.position.z === 0)
    work.traverse((o) => {
      if (o.isMesh) o.geometry.addEventListener('dispose', () => release++)
    })
    for (const p of positions()) near(p.y, 1.135)
    advance(1.75)
    const [left, right] = positions()
    assert.ok(left.y > 1.3)
    near(right.y, 1.135)
    advance(3.22)
    const [first, second] = positions()
    near(first.y, 1.1725)
    assert.ok(second.y > 1.3)
    advance(4.26)
    for (const [j, p] of positions().entries()) {
      near(p.y, 1.1725)
      near(p.x, 5.528)
      near(p.z, 5.349 + (j ? -1 : 1) * 0.171)
    }
    assert.equal(game.bond, i)
    assert.equal(local.dinners || 0, i)
  }
  wait(() => $('#now').textContent === (baked ? 'Backen · ' : 'Kochen · ') + title)
  ctx.step(2.1 - state().agenda[0][0].elapsed)
  for (const suffix of ['Zubereitung', 'Zutaten']) {
    const food = scene.getObjectByName(title + ' · ' + suffix)
    assert.ok(food?.children.some((o) => o.isMesh))
  }
  assert.ok(state().agenda.every((queue) => queue[0].elapsed >= 2))
  if (baked) {
    assert.ok(release > 0)
    assert.ok(!scene.getObjectByName('Backform-0'))
    const tray = scene.getObjectByName('Backblech')
    assert.ok(tray.visible && tray.parent === drawer)
    assert.ok(state().agenda.every(([q]) => q.unload === true))
    const { color, position } = scene
      .getObjectByName(title + ' · Zubereitung')
      .getObjectByProperty('isMesh', true).geometry.attributes
    const fresh = color.array.slice()
    // Measure the assembled tray and both portions, excluding the moving
    // lifting handles. The controls protrude beyond the cabinet front.
    const bounds = () => {
      tray.updateWorldMatrix(true, true)
      const box = new T.Box3()
      for (const part of tray.children) {
        if (part.isMesh || part.name === title + ' · Zubereitung') box.expandByObject(part, true)
      }
      assert.ok(!box.isEmpty())
      return box
    }
    ctx.step(2.23 - state().agenda[0][0].elapsed)
    assert.equal(drawer.position.z, 0.39)
    assert.ok(!coils.visible)
    const first = tray.getWorldPosition(new T.Vector3())
    assert.ok(first.distanceTo(new T.Vector3(5.528, 1.15, 5.349)) < 1e-6)
    assert.ok(bounds().min.y > 1.129)
    command('#life', 'Pause')
    ctx.step(2)
    assert.equal(drawer.position.z, 0.39)
    command('#life', 'Weiter')
    ctx.step(4.23 - state().agenda[0][0].elapsed)
    assert.ok(Math.abs(drawer.position.z - 0.64) < 1e-6)
    assert.ok(tray.getWorldPosition(new T.Vector3()).y > 1.25)
    assert.ok(!coils.visible)
    ctx.step(4.79 - state().agenda[0][0].elapsed)
    const lowering = bounds()
    assert.ok(lowering.min.x > 5.697 - 0.64 - 0.4635)
    assert.ok(lowering.max.x < 5.697 - 0.55 - 0.067)
    ctx.step(6.23 - state().agenda[0][0].elapsed)
    const loaded = tray.getWorldPosition(new T.Vector3())
    assert.ok(loaded.distanceTo(new T.Vector3(5.097, 0.512, 5.349)) < 1e-6)
    ctx.step(7.5 - state().agenda[0][0].elapsed)
    assert.equal(drawer.position.z, 0)
    assert.ok(coils.visible)
    const hot = bounds()
    assert.ok(Math.abs(hot.min.y - 0.494) < 1e-5)
    assert.ok(hot.max.y < 0.738)
    assert.ok(hot.min.z > 5.349 - 0.417 && hot.max.z < 5.349 + 0.417)
    assert.ok(Math.abs(tray.getWorldPosition(new T.Vector3()).distanceTo(loaded) - 0.39) < 1e-6)
    ctx.step(1.27)
    assert.equal(drawer.position.z, 0.39)
    assert.ok(!coils.visible)
    const bakedColors = color.array.slice()
    assert.ok(bakedColors.some((v, i) => v < fresh[i] - 0.055))
    for (let vertex = 0; vertex < position.count; vertex++) {
      if (position.getY(vertex) > (key === 'crumble' ? 0.097 : 0.0375)) continue
      for (let j = vertex * 3; j < vertex * 3 + 3; j++) assert.equal(bakedColors[j], fresh[j])
    }
    ctx.step(10.21 - state().agenda[0][0].elapsed)
    const comingBack = bounds()
    assert.ok(comingBack.min.distanceTo(lowering.min) < 1e-6)
    assert.ok(comingBack.max.distanceTo(lowering.max) < 1e-6)
    ctx.step(13.13 - state().agenda[0][0].elapsed)
    assert.ok(tray.getWorldPosition(new T.Vector3()).distanceTo(first) < 1e-6)
    assert.deepEqual(color.array, bakedColors)
    assert.equal(local.dinners || 0, i)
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
  wait(() => $('#now').textContent === 'Anrichten · ' + title)
  const station = scene.getObjectByName('Anrichten')
  assert.ok(station?.visible && !coils.visible)
  const get = (name) => station.getObjectByName(name)
  const location = (name) => get(name).getWorldPosition(new T.Vector3())
  let discarded = 0
  station.traverse((o) => {
    if (o.isMesh) o.geometry.addEventListener('dispose', () => discarded++)
  })
  const liquid = ['raspberry', 'dal', 'leek'].includes(key)
  const advance = (to) => ctx.step(to - state().agenda[0][0].elapsed)
  advance(2.46)
  for (const j of [0, 1]) {
    const tool = get((liquid ? 'Schöpfkelle-' : 'Servierheber-') + j)
    assert.ok(tool.visible)
    if (liquid) assert.ok(!get('Speise-' + j).visible)
    else {
      const plate = key === 'crumble' ? 'Küchenportion-' : 'Speise-'
      const food = location(plate + j)
      const blade = tool.getWorldPosition(new T.Vector3())
      assert.ok(food.y > 1.3 && food.distanceTo(blade) < 1e-6)
    }
  }
  advance(3.32)
  if (liquid)
    for (const j of [0, 1]) {
      const stream = get('Gießstrahl-' + j)
      assert.ok(stream.visible && stream.scale.y > 0.17)
      assert.ok(location('Gießstrahl-' + j).distanceTo(location('Speise-' + j)) < 0.02)
    }
  advance(4.36)
  for (const j of [0, 1]) {
    const plate = location('Küchenportion-' + j)
    const food = location('Speise-' + j)
    assert.ok(get('Speise-' + j).visible)
    assert.ok(Math.hypot(plate.x - food.x, plate.z - food.z) < 1e-6 && food.y > plate.y)
    assert.ok(Math.abs(plate.y - 1.089) < 1e-6)
  }
  advance(5.43)
  for (const j of [0, 1]) assert.ok(location('Küchenportion-' + j).y > 1.18)
  assert.equal(local.dinners || 0, i)
  assert.equal(game.bond, i)
  assert.equal(discarded, 0)
  wait(() => game.bond === i + 1)
  assert.ok(discarded > 0 && !station.parent)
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
