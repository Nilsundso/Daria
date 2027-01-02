// Optional integration test. Real project modules and geometry, simulated
// DOM, canvas drawing, no WebGL framebuffer or browser layout.
import { workerData } from 'node:worker_threads'
import { createRequire, registerHooks } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const { createCanvas } = createRequire(import.meta.url)('@napi-rs/canvas')
const { parseHTML, Event } = await import(process.env.DOM_MODULE || 'linkedom/worker')
const { document, window } = parseHTML(readFileSync('index.html', 'utf8'))
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
const state =
  process.argv[2] === '--journey' ? JSON.parse(readFileSync(0, 'utf8')) : workerData?.page
const seen = new Map(state?.values)
const url = new URL(state?.href || 'http://localhost/?welt=' + (process.argv[2] || 'zuhause'))
let navigate
const destination = new Promise((resolve) => {
  navigate = resolve
})
url.replace = navigate
const listeners = new Map()
const pendingFrames = new Map()
let frameId = 0
Object.assign(globalThis, {
  document,
  window,
  innerWidth: 1200,
  innerHeight: 760,
  devicePixelRatio: 1,
  matchMedia: () => ({ matches: true }),
  location: url,
  setInterval: () => {},
  requestAnimationFrame: (fn) => {
    pendingFrames.set(++frameId, fn)
    return frameId
  },
  cancelAnimationFrame: (id) => pendingFrames.delete(id),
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
  if (type === 'canvas') {
    let surface
    el.getContext = () => {
      const w = Number(el.width) || 1,
        h = Number(el.height) || 1
      if (surface?.width !== w || surface?.height !== h) surface = createCanvas(w, h)
      return surface.getContext('2d')
    }
  }
  if (type === 'dialog') attachDialog(el)
  return el
}
const dialog = $('dialog')
function attachDialog(el) {
  el.showModal = () => {
    el.open = true
    el.setAttribute('open', '')
  }
  el.close = () => {
    if (!el.open) return
    el.open = false
    el.removeAttribute('open')
    el.dispatchEvent(new Event('close'))
  }
}
attachDialog(dialog)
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
const { game, local, parse, prefix, world: id } = await import('../../wohnung/welten/save.js')
const { calendarPath, action } = await import('../../wohnung/interface.js')
const { scene, lights } = await import('../../wohnung/model.js')
const render = (n = 1, dt = 100) => {
  for (let i = 0; i < n; i++) {
    ms += dt
    for (const [id, callback] of [...pendingFrames]) {
      if (pendingFrames.delete(id)) callback(ms)
    }
    frame(ms)
  }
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
export {
  state,
  seen,
  url,
  listeners,
  destination,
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
}
