// Optional integration test. Real project modules and geometry, simulated
// DOM, canvas drawing, no WebGL framebuffer or browser layout.
import { createRequire, registerHooks } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const { createCanvas } = createRequire(import.meta.url)('@napi-rs/canvas')
const { parseHTML, Event } = await import(process.env.DOM_MODULE || 'linkedom/worker')
const { document, window } = parseHTML(readFileSync('index.html', 'utf8'))
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
const id = process.argv[2] || 'zuhause'
const seen = new Map()
const url = new URL('http://localhost/?welt=' + id)
const listeners = new Map()
Object.assign(globalThis, {
  document,
  window,
  innerWidth: 1200,
  innerHeight: 760,
  devicePixelRatio: 1,
  matchMedia: () => ({ matches: true }),
  location: url,
  setInterval: () => {},
  addEventListener: (name, fn) => {
    const a = listeners.get(name) || []
    a.push(fn)
    listeners.set(name, a)
  },
  Image: class {
    constructor() {
      return document.createElement('img')
    }
  },
  Option: class {
    constructor(text) {
      const e = document.createElement('option')
      e.textContent = text
      return e
    }
  },
  ResizeObserver: class {
    observe() {}
    disconnect() {}
  },
  confirm: () => true,
})
Object.defineProperty(globalThis, 'localStorage', {
  value: { getItem: (k) => seen.get(k) ?? null, setItem: (k, v) => seen.set(k, v) },
})
const create = document.createElement.bind(document)
document.createElement = function (type) {
  const el = create(type)
  if (type === 'select') el.add = (o) => el.append(o)
  if (type === 'canvas')
    el.getContext = () => createCanvas(el.width || 1, el.height || 1).getContext('2d')
  return el
}
const dialog = $('dialog')
dialog.showModal = () => {
  dialog.open = true
  dialog.setAttribute('open', '')
}
dialog.close = () => {
  if (!dialog.open) return
  dialog.open = false
  dialog.removeAttribute('open')
  dialog.dispatchEvent(new Event('close'))
}
let frame,
  ms = 0
globalThis.Renderer = class {
  shadowMap = {}
  domElement = document.createElement('canvas')
  setPixelRatio() {}
  setSize() {}
  dispose() {}
  forceContextLoss() {}
  setAnimationLoop(f) {
    frame = f
  }
  render(scene, camera) {
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
  }
}
const three = pathToFileURL(process.cwd() + '/wohnung/vendor/three.module.min.js').href
const proxy =
  'data:text/javascript,' +
  encodeURIComponent('export * from "' + three + '";export const WebGLRenderer=globalThis.Renderer')
registerHooks({
  resolve(s, c, next) {
    return s === 'three' ? { url: proxy, shortCircuit: true } : next(s, c)
  },
})
const T = await import('three')
T.TextureLoader.prototype.load = function (path, done) {
  assert.ok(existsSync(path), path)
  const map = new T.Texture({ src: path })
  done?.(map)
  return map
}
const { ctx, at } = await import('../../wohnung/main.js')
const { game, local, parse, prefix } = await import('../../wohnung/welten/save.js')
const { calendarPath, action } = await import('../../wohnung/interface.js')
const { scene, lights } = await import('../../wohnung/model.js')
const render = (n = 1, dt = 100) => {
  for (let i = 0; i < n; i++) frame((ms += dt))
}
const click = (selector) => {
  const el = $(selector)
  assert.ok(el, selector)
  el.click()
}
const command = (scope, label) => click(scope + ' [aria-label="' + label + '"]')
const key = (code) =>
  (listeners.get('keydown') || []).forEach((fn) =>
    fn({
      code,
      key: code,
      target: document.body,
      preventDefault() {
        this.defaultPrevented = true
      },
    }),
  )
render(3)
assert.equal(document.body.dataset.world, id)
assert.equal($('#tools button').title, 'Wetter')
assert.equal($('#loading').hidden, true)
assert.equal(all('nav button').length, 9)
assert.ok(ctx.save())
assert.equal(parse(seen.get(prefix + 'auto')).last, id)
command('#tools', 'Welten')
assert.equal(all('.landscapes img').length, 3)
command('main', 'Spielstände')
command('main', 'Sichern')
assert.equal(parse(seen.get(prefix + '1')).last, id)
dialog.close()
ctx.editor()
assert.equal(all('.sections button').length, 5)
command('.sections', 'Outfits')
assert.equal(all('.controls select').length, 2)
command('.sections', 'Profil')
const name = $('.controls input[type=text]')
name.value = 'Testfigur'
name.oninput()
command('.confirm', 'Übernehmen')
assert.equal(game.avatars[game.active].name, 'Testfigur')
assert.equal(parse(seen.get(prefix + 'auto')).avatars[0].name, 'Testfigur')
command('#tools', 'Menü')
assert.equal(all('.rooms section').length, 8)
for (const item of ['Date-Ideen', 'Kochideen']) {
  command('.rooms', item)
  assert.equal(all('.idea-grid button').length, 12)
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
  const lamp = lights.find((o) => o.design)
  assert.ok(ctx.interact(lamp))
  const tint = $('main input[type=color]')
  tint.value = '#aa9922'
  tint.oninput()
  command('main', 'Übernehmen')
  assert.equal(local.lampDesign[lights.indexOf(lamp)].tint, '#aa9922')
  ctx.interact('cooking')
  command('main', 'Zusammen kochen')
  render(180)
  assert.equal(game.bond, 1)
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
  assert.equal(all('.cargo button').length, 23)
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
