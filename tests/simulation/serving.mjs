import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
process.argv[2] ??= 'traum'
const {
  ctx,
  command,
  game,
  local,
  dialog,
  $,
  id,
  scene,
  seen,
  prefix,
  parse,
  render,
  T,
  url,
  state,
} = await import('./setup.mjs')
const wait = (check) => {
  for (let n = 0; n < 240 && !check(); n++) ctx.step(0.1)
  assert.ok(check(), $('#now').textContent)
}
const phase = () => $('#now').dataset.phase
const saved = () => {
  assert.ok(ctx.save())
  return parse(seen.get(prefix + 'auto')).worlds[id]
}
const positions = () =>
  [0, 1].map((i) =>
    scene
      .getObjectByName('Portion-' + i)
      .getWorldPosition(new T.Vector3())
      .toArray(),
  )
const mat = scene.getObjectByName('Leere Gedecke')
const tray = () => scene.getObjectByName('Essen für zwei')
const forms = () =>
  ['Backform-0', 'Backform-1', 'Formheber-0', 'Formheber-1'].map((name) =>
    scene.getObjectByName(name).getWorldPosition(new T.Vector3()).toArray(),
  )
const oven = () =>
  ['Backwagen', 'Backblech', 'Blechgriff-0', 'Blechgriff-1'].map((name) =>
    scene.getObjectByName(name).getWorldPosition(new T.Vector3()).toArray(),
  )
const plating = () =>
  [0, 1].flatMap((i) => {
    const station = scene.getObjectByName('Anrichten')
    const handle = station.getObjectByName('Portioniergriff-' + i)
    const names = [
      'Speise-' + i,
      'Küchenportion-' + i,
      ...(handle.visible
        ? ['Portioniergriff-' + i, 'Servierheber-' + i]
        : ['Anrichtegriff-' + i + '-0', 'Anrichtegriff-' + i + '-1']),
    ]
    return names.map((name) => {
      const obj = station.getObjectByName(name)
      assert.ok(obj.visible)
      return obj.getWorldPosition(new T.Vector3()).toArray()
    })
  })
const coordinatesFor = { bake: oven, prepare: forms, serve: positions, portion: plating }
if (process.argv[2] === '--journey') {
  assert.equal(game.speed, 0)
  assert.equal(game.bond, 0)
  if (state.task !== 'serve') {
    const label = { bake: 'Backen', prepare: 'Backblech belegen', portion: 'Anrichten' }[state.task]
    const coordinates = coordinatesFor[state.task]
    assert.equal(saved().agenda[0][0].key, state.task)
    assert.deepEqual(coordinates(), state.observed)
    render(5)
    assert.deepEqual(coordinates(), state.observed)
    command('#life', 'Weiter')
    command('#life', 'Tagesablauf')
    command('.routine', '1. ' + label + ' · Gnocchi vom Blech abbrechen')
    dialog.close()
    ctx.step(0.06)
    assert.equal(saved().agenda[1][0].stopping, true)
    wait(() => phase() === 'idle')
    assert.equal(saved().agenda, undefined)
    assert.ok(!game.bond && !local.dinners && !local.dishes)
    if (state.task === 'portion') assert.ok(!scene.getObjectByName('Anrichten'))
    else
      assert.ok(
        !scene.getObjectByName(state.task === 'bake' ? 'Backblech' : 'Blech auf dem Herd').visible,
      )
    assert.equal(scene.getObjectByName('Backwagen').position.z, 0)
    process.exit(0)
  }
  assert.equal(saved().agenda[0][0].key, 'serve')
  assert.deepEqual(positions(), state.observed)
  render(6)
  assert.deepEqual(positions(), state.observed)
  command('#life', 'Weiter')
  wait(() => phase() === 'idle')
  assert.equal(game.bond, 1)
  assert.equal(local.dinners, 1)
  assert.equal(saved().agenda, undefined)
  assert.notEqual(tray().parent, scene)
  const height = id === 'traum' ? 1.015 : 0.963
  assert.deepEqual(positions(), [
    [0.183, height, 5.53],
    [0.183, height, 6.15],
  ])
  process.exit(0)
}
if (!local.people) {
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
if (id === 'zuhause') {
  Object.assign(game.avatars[0], { height: 0.75, legs: 0.75, build: 1.04 })
  Object.assign(game.avatars[1], { height: 1.18, legs: 0.99 })
  ctx.refresh()
}
const reload = (task = 'serve') => {
  command('#life', 'Pause')
  const coordinates = coordinatesFor[task]
  const observed = coordinates()
  const before = saved()
  ctx.step(7)
  assert.deepEqual(coordinates(), observed)
  assert.deepEqual(saved(), before)
  assert.equal(before.agenda[0][0].key, task)
  assert.deepEqual(before.agenda[0], before.agenda[1])
  const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--journey'], {
    encoding: 'utf8',
    input: JSON.stringify({ href: url.href, values: [...seen], observed, task }),
    timeout: 60000,
  })
  assert.equal(child.status, 0, child.error?.message || child.stderr)
  command('#life', 'Weiter')
}
const start = () => {
  assert.ok(ctx.interact('cooking'))
  command('main', 'Rezept auswählen')
  const recipe = [...document.querySelectorAll('.idea-grid button')].find((x) =>
    x.textContent.includes('Gnocchi vom Blech'),
  )
  recipe.click()
  command('main', 'Dieses Rezept zusammen kochen')
  wait(() => $('#now').textContent === 'Backblech belegen · Gnocchi vom Blech')
  ctx.step(3.28 - saved().agenda[0][0].elapsed)
  assert.ok(forms()[1][1] > 1.28)
  assert.ok(!local.dinners && !game.bond)
  reload('prepare')
  wait(() => $('#now').textContent === 'Backen · Gnocchi vom Blech')
  ctx.step(4.72 - saved().agenda[0][0].elapsed)
  assert.equal(scene.getObjectByName('Backwagen').position.z, 0.64)
  assert.ok(scene.getObjectByName('Blechheber-0').visible)
  reload('bake')
  ctx.step(10.28 - saved().agenda[0][0].elapsed)
  assert.ok(scene.getObjectByName('Blechheber-0').visible)
  assert.ok(!local.dinners && !game.bond)
  reload('bake')
  wait(() => $('#now').textContent === 'Anrichten · Gnocchi vom Blech')
  for (const t of [2.46, 5.6]) {
    ctx.step(t - saved().agenda[0][0].elapsed)
    assert.ok(!local.dinners && !game.bond)
    reload('portion')
  }
  wait(() => local.dinners === 1)
  assert.equal(local.dishes[0], 'gnocchi')
  assert.equal(game.bond, 0)
  assert.equal(tray().parent, scene)
  if (mat) assert.equal(mat.visible, false)
}
const cancel = () => {
  command('#life', 'Tagesablauf')
  command('.routine', '1. Servieren · Gnocchi vom Blech abbrechen')
  dialog.close()
  assert.equal(local.dinners, 1)
  assert.equal(local.dishes[0], 'gnocchi')
  assert.equal(game.bond, 0)
  assert.equal(saved().agenda, undefined)
  assert.notEqual(tray().parent, scene)
  assert.equal(phase(), 'idle')
}
const roots = [0, 1].map((i) => scene.children.find((o) => o.userData.action === 'person' + i))
let samples = 0
function contacts() {
  const at = positions()
  assert.ok(Math.hypot(...at[1].map((x, i) => x - at[0][i])) > 0.39)
  for (let i = 0; i < 2; i++) {
    const dish = scene.getObjectByName('Portion-' + i)
    assert.ok(dish.visible)
    assert.ok(Math.abs(dish.getWorldQuaternion(new T.Quaternion()).x) < 1e-8)
    for (const [j, label] of ['negative', 'positive'].entries()) {
      const grip = scene.getObjectByName('Serviergriff-' + i + '-' + j)
      assert.ok(grip.visible)
      const palm = roots[i]
        .getObjectByName('forearm-' + label)
        .localToWorld(
          id === 'traum' ? new T.Vector3(0, -0.325, 0.012) : new T.Vector3(0, -0.284, 0),
        )
      assert.ok(palm.distanceTo(grip.getWorldPosition(new T.Vector3())) < 1e-6)
      samples++
    }
  }
}
if (mat) assert.ok(mat.visible)
start()
for (let n = 0; n < 48; n++) {
  ctx.step(0.05)
  contacts()
}
assert.equal(phase(), 'walk')
assert.ok(positions().every((p) => p[0] < 3.2))
reload()
while (phase() !== 'active' && samples < 900) {
  ctx.step(0.05)
  contacts()
}
assert.equal(phase(), 'active')
for (let n = 0; n < 34; n++) {
  ctx.step(0.05)
  contacts()
}
reload()
cancel()
const surface = id === 'traum' ? 1.015 : 0.963
assert.deepEqual(positions(), [
  [0.183, surface, 5.53],
  [0.183, surface, 6.15],
])
assert.ok(ctx.interact('supper'))
command('main', 'Zusammen essen')
wait(() => game.bond === 1)
assert.ok(!local.dinners && !tray().visible)
if (mat) assert.equal(mat.visible, true)
console.log(
  id,
  samples,
  'palm contacts, reload during preparation, oven loading and unloading, plating, lifting, on route and at the table, cancellation and consumption OK',
)
