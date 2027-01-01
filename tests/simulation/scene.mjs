import assert from 'node:assert/strict'
import {
  seen,
  id,
  $,
  all,
  dialog,
  T,
  ctx,
  at,
  game,
  local,
  parse,
  prefix,
  calendarPath,
  action,
  scene,
  lights,
  render,
  click,
  command,
  key,
} from './setup.mjs'

assert.equal($('#tools button').title, 'Wetter')
assert.equal($('#loading').hidden, true)
assert.equal(all('nav button').length, 9)
assert.ok(ctx.save())
assert.equal(parse(seen.get(prefix + 'auto')).last, id)
command('#tools', 'Welten')
assert.equal(all('.landscapes img').length, 3)
assert.equal($('.landscapes small').textContent, 'Knetmodus (Klassik)')
assert.equal($('main section select option').textContent, 'Unser Zuhause – Knetmodus (Klassik)')
command('main', 'Spielstände')
command('main', 'Sichern')
assert.equal(parse(seen.get(prefix + '1')).last, id)
dialog.close()
ctx.editor()
assert.equal($('.studio-stage select option').textContent, 'Unser Zuhause – Knetmodus (Klassik)')
assert.equal(all('.sections button').length, 5)
command('.sections', 'Outfits')
assert.equal(all('.controls select').length, id === 'traum' ? 3 : 2)
if (id === 'traum') {
  const motif = all('.controls select')[2]
  assert.equal(motif.querySelectorAll('option').length, 3)
  motif.selectedIndex = 2
  motif.onchange()
  assert.equal(all('.controls select')[2].selectedIndex, 2)
}
command('.sections', 'Gesicht')
assert.equal(all('.controls input[type=range]').length, id === 'traum' ? 10 : 6)
if (id === 'traum') {
  const [mood, makeup] = all('.controls select')
  mood.selectedIndex = 3
  mood.onchange()
  makeup.selectedIndex = 1
  makeup.onchange()
}
command('.sections', 'Profil')
const name = $('.controls input[type=text]')
name.value = 'Testfigur'
name.oninput()
command('.confirm', 'Übernehmen')
assert.equal(game.avatars[game.active].name, 'Testfigur')
if (id === 'traum') {
  const p = game.avatars[game.active]
  assert.equal(p.clothes[p.outfit].print, 2)
  assert.equal(p.makeup, 1)
  assert.equal(p.expression, undefined)
}
if (id !== 'block') {
  assert.equal($('#life [aria-label="Testfigur"] span').textContent, 'Testfigur')
  assert.equal(all('#life canvas').length, 2)
}
assert.equal(parse(seen.get(prefix + 'auto')).avatars[0].name, 'Testfigur')
command('#tools', 'Menü')
assert.equal(all('.rooms section').length, 8)
for (const item of ['Date-Ideen', 'Kochideen']) {
  command('.rooms', item)
  assert.equal(all('.idea-grid button').length, 12)
  $('.idea-grid button').click()
  assert.equal(!!$('main .prepare'), item === 'Kochideen' && id !== 'block' && local.people)
  command('.title', 'Zurück zum Menü')
}
dialog.close()
for (const year of [2000, 2023, 2024, 2100]) {
  let count = 0
  for (let d = new Date(year, 0, 1); d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
    if (d.getDate() === 29 && d.getMonth() === 1) {
      assert.equal(calendarPath(d), null)
      continue
    }
    assert.equal(
      calendarPath(d),
      'kalender/' + (Math.floor(count / 100) + 1) + '_Kalender_' + ((count % 100) + 1) + '.jpg',
    )
    count++
  }
  assert.equal(count, 365)
}
action('music')
assert.equal(all('main button').length, 7)
const audio = $('audio')
audio.play = () => Promise.resolve()
command('main', '♫ Lied 5')
audio.currentTime = 92
ctx.save()
assert.deepEqual(parse(seen.get(prefix + 'auto')).bookmark, [4, 92])
audio.removeAttribute('src')
action('music')
command('main', 'Lied 5 fortsetzen · 1:32')
audio.duration = 190
audio.currentTime = 0
audio.onloadedmetadata()
assert.equal(audio.currentTime, 92)
dialog.close()
action('album')
assert.equal(all('.gallery img').length, 3)
dialog.close()
action('anniversary')
assert.ok($('#count'))
dialog.close()
action('tour')
render(2)
assert.ok(ctx.tour.active)
click('[data-exit]')
assert.ok(!ctx.tour.active)
action('shelf')
render(12)
assert.ok(ctx.shelf.active)
const { anchor } = await import('../../wohnung/regal/furniture.js')
const { games } = await import('../../wohnung/regal/collection.js')
const row = anchor.getObjectByName('Hüllen'),
  spines = anchor.getObjectByName('Rücken')
const view = anchor.getObjectByName('Ausgewählte Hülle')
const matrix = () => [...row.instanceMatrix.array, ...spines.instanceMatrix.array]
const baseline = matrix()
assert.equal(row.count, 58)
assert.equal(spines.count, 58)
for (const [platform, count] of Object.entries({
  'wii-u': 10,
  wii: 13,
  switch: 30,
  'switch-2': 5,
  '': 58,
})) {
  click('[data-system="' + platform + '"]')
  assert.equal(all('.shelf-list button').length, count)
}
for (const g of games) {
  const step = () => ctx.shelf.update(0.1)
  all('.shelf-list button')[g.index].click()
  step()
  assert.ok(view.visible)
  assert.equal(row.instanceMatrix.array[g.index * 16], 0)
  for (const name of ['front', 'back']) {
    const part = view.getObjectByName(name)
    assert.equal(part.material.map.image.src, g.textures[name])
    assert.ok(part.visible)
  }
  click('[data-go=front]')
  step()
  const front = view.quaternion.clone(),
    initialZoom = ctx.camera.zoom
  click('[data-go=backside]')
  step()
  assert.ok(front.angleTo(view.quaternion) > 3.1)
  click('[data-go=spine]')
  step()
  assert.ok(Math.abs(front.angleTo(view.quaternion) - Math.PI / 2) < 0.01)
  click('[data-go=zoomIn]')
  step()
  assert.ok(ctx.camera.zoom > initialZoom)
  click('[data-go=back]')
  step()
  assert.ok(!view.visible)
  assert.deepEqual(matrix(), baseline)
}
const search = $('#shelf input')
search.value = 'kart'
search.oninput()
assert.ok(all('.shelf-list button').length >= 3)
click('.shelf-list button')
render(12)
assert.ok($('#shelf').classList.contains('viewing'))
click('[data-go=backside]')
render(4)
click('[data-go=back]')
render(12)
click('[data-go=back]')
render(12)
assert.ok(!ctx.shelf.active)
if (id === 'zuhause') {
  const xyz = {
    1: { tv: [-5.4, 1.82, 1.922], fire: [-4.172, 0.846, 2.671] },
    3: { music: [-4.912, 0.94, 4.494], shelf: [-5.4, 2.4, 5.51] },
    2: { album: [-3.753, 1.391, -2.209], anniversary: [-3.18, 1.22, -1.15] },
  }
  for (const [room, items] of Object.entries(xyz)) {
    ctx.view.focus(+room, true)
    render(3)
    for (const [expected, position] of Object.entries(items)) {
      const v = new T.Vector3(...position).project(ctx.camera)
      assert.equal(
        at({ clientX: ((1 + v.x) * innerWidth) / 2, clientY: ((1 - v.y) * innerHeight) / 2 }),
        expected,
      )
    }
  }
  assert.equal(local.people, false)
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
  assert.ok(local.people)
  render(3)
} else if (id === 'traum') {
  ctx.view.focus(1, true)
  render(2)
  for (const [expected, position] of [
    ['tv', [-5.393, 1.82, 1.922]],
    ['spotify', [-5.32, 1.11, 0.459]],
    ['ps5', [-5.097, 0.59, 1.922]],
    ['music', [-4.912, 0.94, 4.494]],
  ]) {
    const v = new T.Vector3(...position).project(ctx.camera)
    const actual = at({
      clientX: ((1 + v.x) * innerWidth) / 2,
      clientY: ((1 - v.y) * innerHeight) / 2,
    })
    assert.equal(actual, expected)
  }
  const lamp = lights.find((o) => o.design)
  assert.ok(ctx.interact(lamp))
  const tint = $('main input[type=color]')
  tint.value = '#aa9922'
  tint.oninput()
  command('main', 'Übernehmen')
  assert.equal(local.lampDesign[lights.indexOf(lamp)].tint, '#aa9922')
  ctx.interact('cooking')
  command('main', 'Zusammen kochen')
  for (let frame = 0; frame < 300 && !local.dinners; frame++) render()
  assert.equal(local.dinners, 1)
  assert.equal(game.bond, 0)
  for (let frame = 0; frame < 150 && !game.bond; frame++) render()
  assert.equal(game.bond, 1)
  assert.equal($('#now').dataset.phase, 'idle')
  assert.equal(local.dinners, 1)
  command('#camera', 'Einrichten')
  for (const [name, x, z, kind] of [
    ['Wohnsofa', -2.75, 9.25, 12],
    ['Doppelbett', -2.75, -2, 14],
    ['Couchtisch', -4, 2.25, 13],
  ]) {
    command('#builder', name)
    if (kind === 12) for (let i = 0; i < 3; i++) command('#builder', 'Drehen')
    const coord = new T.Vector3(x, 0, z).project(ctx.camera)
    ctx.interact(1, null, {
      clientX: ((1 + coord.x) * innerWidth) / 2,
      clientY: ((1 - coord.y) * innerHeight) / 2,
    })
    assert.equal(local.layout.at(-1)?.kind, kind)
    assert.equal(parse(seen.get(prefix + 'auto')).worlds.traum.layout.at(-1).x, x)
  }
  command('#builder', 'Ausgangszustand')
  assert.equal(local.layout.length, 0)
  command('#builder', 'Rückgängig')
  assert.equal(local.layout.length, 3)
  command('#builder', 'Wiederholen')
  assert.equal(local.layout.length, 0)
  command('#builder', 'Raumteiler')
  const entrance = new T.Vector3(1, 0, 0.5).project(ctx.camera)
  ctx.interact(1, null, {
    clientX: ((1 + entrance.x) * innerWidth) / 2,
    clientY: ((1 - entrance.y) * innerHeight) / 2,
  })
  assert.equal(local.furniture.length, 0)
  assert.match($('#builder [data-placement="blocked"]').textContent, /Wohnzimmer/)
  assert.equal(parse(seen.get(prefix + 'auto')).worlds.traum.furniture.length, 0)
  command('#builder', 'Abbrechen')
  command('#builder', 'Hocker')
  const v = new T.Vector3(0, 0, 2).project(ctx.camera)
  ctx.interact(1, null, {
    clientX: ((1 + v.x) * innerWidth) / 2,
    clientY: ((1 - v.y) * innerHeight) / 2,
  })
  assert.equal(local.furniture.length, 1)
  command('#builder', 'Rückgängig')
  assert.equal(local.furniture.length, 0)
  command('#builder', 'Wiederholen')
  assert.equal(local.furniture.length, 1)
  command('#builder', 'Fertig')
  ctx.interact('f0')
  command('main', 'Lesen')
  for (let n = 0; n < 150 && $('#now').textContent !== 'Lesen'; n++) render(1)
  assert.equal($('#now').textContent, 'Lesen')
  render(80)
} else {
  command('#coast', 'Erkunden')
  render(3)
  assert.ok(ctx.mode.walking)
  key('KeyF')
  assert.equal(local.flight, true)
  key('KeyV')
  render(2)
  key('KeyI')
  assert.equal(all('.cargo button').length, 35)
  command('.cargo', 'Schiefer')
  assert.equal(local.selected, 2)
  key('KeyV')
  render(2)
  key('KeyE')
  render(2)
  assert.ok(Object.keys(local.changes).length)
  command('#coast', 'Abbauen')
  key('KeyE')
  render(3)
  assert.equal(Object.keys(local.changes).length, 0)
  key('Escape')
  assert.ok(!ctx.mode.walking)
}
if (id !== 'block') {
  command('#camera', 'Kamerawinkel')
  command('main', 'Ich-Perspektive')
  render(4)
  assert.ok(ctx.mode.camera.isPerspectiveCamera && !ctx.orbit.enabled)
  assert.ok(ctx.mode.camera.position.y > 1)
  command('#camera', 'Kamerawinkel')
  assert.ok(!ctx.mode.camera && ctx.orbit.enabled)
  command('#camera', 'Kamerawinkel')
  command('main', 'Vogelperspektive')
  render(30)
  assert.ok(ctx.orbit.getPolarAngle() < 0.1)
}
const controller = {
  mapping: 'standard',
  axes: [0, 0, 0, 0],
  buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
}
Object.defineProperty(navigator, 'getGamepads', { value: () => [controller] })
const oldZoom = ctx.camera.zoom
controller.buttons[7].pressed = true
render(1)
assert.ok(ctx.camera.zoom > oldZoom)
controller.buttons[7].pressed = false
controller.buttons[9].pressed = true
render(1)
assert.equal(all('.landscapes img').length, 3)
assert.equal($('.landscapes small').textContent, 'Knetmodus (Klassik)')
assert.equal($('main section select option').textContent, 'Unser Zuhause – Knetmodus (Klassik)')
dialog.close()
let meshes = 0,
  tris = 0
scene.traverse((o) => {
  if (!o.isMesh) return
  meshes++
  tris += (o.geometry.index?.count || o.geometry.attributes.position.count) / 3
  o.geometry.computeBoundingSphere()
  assert.ok(Number.isFinite(o.geometry.boundingSphere.radius))
})
assert.ok(ctx.save())
console.log(id, { meshes, tris, save: seen.get(prefix + 'auto').length })
process.exit(0)
