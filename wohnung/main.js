import * as T from 'three'
import { world, levels, local } from './welten/save.js'
import { startApp } from './app.js'
import { initMenu } from './welten/menu.js'
import { gamepad } from './welten/pad.js'
import { audioKit } from './welten/sound.js'
import { editor } from './welten/editor.js'
import { createTour } from './tour.js'
import { createShelf } from './regal/shelf.js'
import { OrbitControls } from './vendor/OrbitControls.js'
import { scene, batch, rooms, walls, state, ticks, pick, random, pi } from './model.js'
import { build, loadPhotos } from './house.js'
import { garden } from './garden.js'
import { $, setup, dialog, selectRoom, action, title, toast } from './interface.js'
const renderer = new T.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
})
const canvas = renderer.domElement
document.body.prepend(canvas)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
export const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 110)
export const orbit = new OrbitControls(camera, canvas)
orbit.enableDamping = true
orbit.dampingFactor = 0.15
orbit.maxPolarAngle = 1.38
orbit.minPolarAngle = 0.09
orbit.minZoom = 0.48
orbit.maxZoom = 12
orbit.screenSpacePanning = false
const V = T.Vector3,
  hemisphere = new T.HemisphereLight(0xfffaf0, 0xffd5bf, 1.58)
const sun = new T.DirectionalLight(0xffe6bc, 2.13)
sun.position.set(-11, 18, 8)
sun.castShadow = true
sun.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048)
Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 48 })
sun.shadow.normalBias = 0.021
sun.shadow.bias = -0.00022
const mode =
  world === 'block'
    ? (await import('./welten/coast.js')).createCoast()
    : world === 'traum'
    ? (await import('./welten/dream.js')).createDream()
    : {}
if (world !== 'block') {
  build(mode.design)
  garden()
}
mode.build?.()
scene.updateMatrixWorld(true)
batch(scene)
scene.add(hemisphere, sun)
export const shelf = createShelf(camera, orbit, canvas)
export const tour = createTour(orbit)
let goal,
  closeup,
  selected = -1,
  span,
  quality = local.quality
const wide = () => innerWidth > 850
function destination(id) {
  if (closeup) {
    const { center, yaw, elevation, height, width } = closeup
    // Fit the action between the top controls and the bottom room menu,
    // and leave horizontal space for the camera tools in portrait mode.
    const visibleHeight = Math.max(
      height,
      (width * innerHeight) / innerWidth,
      innerHeight < 560 ? height * 1.48 : 0,
    )
    return {
      target: new V(...center),
      offset: new V().setFromSphericalCoords(40, pi / 2 - elevation, yaw),
      zoom: T.MathUtils.clamp(span / visibleHeight, orbit.minZoom, orbit.maxZoom),
    }
  }
  const r = rooms[id],
    portrait = innerWidth < innerHeight
  const target = r
    ? new V(r.x, 0.95, r.z)
    : portrait
    ? new V(-1, 0.27, 3.25)
    : new V(1.53, 0.27, 4.15)
  // Look into the library, the desk nook and the map wall from their open sides.
  const yaw =
    [-1.13, 1.15, 2.38, 1.64, 0.19, -1.06, 0.53, 0.27, -2.61][id] ?? (portrait ? 0.21 : 1.04)
  const elev = [0.84, 0.72, 0.95, 0.53, 0.68, 0.91, 0.94, 0.83, 0.88][id] ?? 1.07
  const width = [6.7, 9.85, 9.1, 5.7, 5.15, 7.45, 6.65, 15, 5.65][id]
  const height = r
    ? Math.max(
        [8.1, 10.7, 9.7, 6.6, 6.2, 8.5, 8.1, 12.6, 6.5][id],
        (width * innerHeight) / innerWidth,
      )
    : span
  if (r)
    target.add(
      new V(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(height * (portrait ? 0.058 : 0.035)),
    )
  return {
    target,
    offset: new V().setFromSphericalCoords(40, pi / 2 - elev, yaw),
    zoom: span / height,
  }
}
function focus(id, instant = false, composition = null) {
  if (id === 2 && world !== 'block') loadPhotos()
  if (!instant || composition) ctx.stopFollowing?.()
  closeup = composition
  mode.focus?.(id)
  if (rooms[selected]?.obstruction) rooms[selected].obstruction.visible = true
  if (rooms[id]?.obstruction) rooms[id].obstruction.visible = false
  state.shadows = true
  selected = id
  selectRoom(id, focus, composition?.record)
  document.body.classList.toggle('focused', id !== -1)
  goal = destination(id)
  if (instant) {
    orbit.target.copy(goal.target)
    camera.position.copy(goal.target).add(goal.offset)
    camera.zoom = goal.zoom
    camera.updateProjectionMatrix()
    goal = null
    orbit.update()
  }
}
function resolution() {
  renderer.setPixelRatio(
    quality === 1 ? 0.75 : Math.min(devicePixelRatio, [1.55, 0.75, 1, 1.75, 2.25][quality]),
  )
  renderer.setSize(innerWidth, innerHeight)
}
function resize() {
  const a = innerWidth / innerHeight
  span = a < 1 ? Math.max(33, 18.6 / a) : Math.max(innerHeight < 670 ? 29 : 26.6, 32.7 / a)
  Object.assign(camera, {
    top: span / 2,
    bottom: -span / 2,
    left: (-span * a) / 2,
    right: (span * a) / 2,
  })
  resolution()
  mode.resize?.()
  if (tour.active) {
    tour.resize()
    goal = destination(selected)
    camera.updateProjectionMatrix()
  } else if (shelf.active) shelf.resize(destination(selected))
  else if (mode.walking || mode.eye) camera.updateProjectionMatrix()
  else focus(selected, true, closeup)
}
const view = {
  time: 1,
  startTour() {
    mode.release?.()
    hover = start = null
    active.clear()
    tap = false
    tip.hidden = true
    tour.start()
  },
  openShelf() {
    mode.release?.()
    goal = hover = start = null
    tap = false
    active.clear()
    tip.hidden = true
    shelf.open()
  },
  focus,
  orient(yaw, polar) {
    closeup = null
    ctx.stopFollowing?.()
    goal = {
      target: orbit.target.clone(),
      offset: new V().setFromSphericalCoords(40, polar, yaw),
      zoom: camera.zoom,
    }
  },
  zoom(f) {
    closeup = null
    goal = null
    camera.zoom = T.MathUtils.clamp(camera.zoom * f, orbit.minZoom, orbit.maxZoom)
    camera.updateProjectionMatrix()
  },
  get quality() {
    return levels[local.quality]
  },
  setQuality(index) {
    local.quality = quality = index
    resolution()
  },
  toggleQuality() {
    this.setQuality((local.quality + 1) % levels.length)
  },
  season(i) {
    local.season = i
  },
}
const ctx = {
  camera,
  orbit,
  canvas,
  renderer,
  view,
  tour,
  shelf,
  mode,
  room: () => selected,
  hideHint: () => {
    $('#tip').hidden = true
  },
  free: () => {
    closeup = null
    goal = null
  },
  busy: () => dialog.open || shelf.active || tour.active,
  editor: () => editor(ctx),
  refresh: () => {},
}
ctx.sound = audioKit(ctx)
initMenu(ctx)
startApp(ctx)
setup(view)
const initialView = local.view
resize()
if (initialView) {
  const v = initialView
  focus(v[0], true)
  camera.position.fromArray(v, 1)
  orbit.target.fromArray(v, 4)
  camera.zoom = v[7]
  camera.updateProjectionMatrix()
  orbit.update()
} else if (world === 'traum') focus(1, true)
mode.mount?.(ctx)
if (world !== 'block') (await import('./welten/life.js')).initLife(ctx)
ctx.refresh()
export { ctx }
addEventListener('resize', resize)
orbit.addEventListener('start', () => {
  ctx.free()
  $('#tip').hidden = true
})
function aim(dt) {
  if (goal) {
    const k = 1 - Math.exp(-7 * dt)
    const delta = camera.position.clone().sub(orbit.target)
    orbit.target.lerp(goal.target, k)
    delta.lerp(goal.offset, k).setLength(40)
    camera.position.copy(orbit.target).add(delta)
    camera.zoom += (goal.zoom - camera.zoom) * k
    camera.updateProjectionMatrix()
    if (
      delta.distanceTo(goal.offset) < 0.02 &&
      orbit.target.distanceTo(goal.target) < 0.01 &&
      Math.abs(goal.zoom - camera.zoom) < 0.003
    )
      goal = null
  }
  if (!shelf.active) orbit.update()
  shelf.update(dt)
  const back = camera.position.clone().sub(orbit.target).normalize()
  const detail = camera.zoom > 1.3
  // OrbitControls also starts on a tap, clearing the camera preset. Use
  // the actual framing so the wardrobe stays out of the picture on return.
  const { workCorner: corner, bed } = rooms[2]
  if (corner) {
    const nearBed = selected === 2 && detail &&
      Math.hypot(orbit.target.x - bed.position.x, orbit.target.z - bed.position.z) < 0.7
    const visible = !nearBed || mode.eye || mode.editing || tour.active || back.z >= 0
    if (corner.visible !== visible) {
      corner.visible = visible
      state.shadows = true
    }
  }
  const canopy = rooms[7].canopy
  if (canopy) {
    const visible = mode.eye || !detail || orbit.target.z >= 7.8 || back.z <= 0
    if (canopy.visible !== visible) {
      canopy.visible = visible
      state.shadows = true
    }
  }
  // At close range, remove the rooms on the camera side of the dividing wall.
  for (const r of rooms) {
    if (!r.furniture) continue
    const dx = r.x - orbit.target.x,
      dz = r.z - orbit.target.z
    const nearer = dx * back.x + dz * back.z
    const show =
      mode.eye ||
      !detail ||
      nearer < 1.6 ||
      (Math.abs(dx) < r.w / 2 + 0.18 && Math.abs(dz) < r.d / 2 + 0.18)
    if (r.furniture.visible !== show) {
      r.furniture.visible = show
      state.shadows = true
    }
  }
  for (const { g, low, x, z, axis, side, interior } of walls) {
    const dir = axis === 'x' ? back.x : back.z
    const diff = axis === 'x' ? orbit.target.x - x : orbit.target.z - z
    const visible =
      mode.eye || local.walls === 1
        ? true
        : local.walls === 2 || local.walls === 3
        ? false
        : interior
        ? detail
          ? diff * dir > 0.015
          : dir * side > 0.04
        : dir * side > 0.015
    const lowered = !mode.eye && (local.walls === 2 || (!local.walls && !detail))
    if (low && low.visible !== lowered) {
      low.visible = lowered
      state.shadows = true
    }
    if (g.visible !== visible) {
      g.visible = visible
      state.shadows = true
    }
  }
  if (state.shadows) {
    renderer.shadowMap.needsUpdate = true
    state.shadows = false
  }
}
const pollGamepad = gamepad(ctx)
const ray = new T.Raycaster(),
  tip = $('#tip')
function examine(e) {
  ray.setFromCamera(
    new T.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2),
    mode.eye ? mode.camera : camera,
  )
  const candidates = []
  scene.traverseVisible((o) => {
    if (o.isMesh && o.material.depthWrite) candidates.push(o)
  })
  for (const hit of ray.intersectObjects(candidates, false)) {
    const id = mode.identify?.(hit) ?? pick(hit)
    if (id != null) return { id, hit }
    if (hit.point.y >= 0) {
      const r = rooms.find(
        (r) => Math.abs(hit.point.x - r.x) < r.w / 2 && Math.abs(hit.point.z - r.z) < r.d / 2,
      )
      if (r) return { id: r.id, hit }
      return { id: null, hit }
    }
  }
}
export function at(e) {
  return examine(e)?.id
}
let start,
  hover,
  tap,
  active = new Set()
canvas.addEventListener('pointerdown', (e) => {
  tap = null
  active.add(e.pointerId)
  start = active.size === 1 && e.button === 0 ? e : null
})
canvas.addEventListener('pointermove', (e) => {
  if (start && Math.hypot(start.clientX - e.clientX, start.clientY - e.clientY) > 7) start = null
  if (!e.buttons && e.pointerType === 'mouse') hover = e
})
canvas.addEventListener('pointerleave', () => {
  tip.hidden = true
  hover = null
})
canvas.addEventListener('pointercancel', (e) => {
  active.delete(e.pointerId)
  start = null
  tap = null
})
canvas.addEventListener('pointerup', (e) => {
  active.delete(e.pointerId)
  if (start?.pointerId !== e.pointerId) return
  start = null
  tip.hidden = true
  // WebKit can round click coordinates down to whole pixels. Keep the
  // original release point for small neighbouring objects and their menu.
  tap = { clientX: e.clientX, clientY: e.clientY }
})
canvas.addEventListener('click', () => {
  const point = tap
  tap = null
  if (tour.active || shelf.active || !point) return
  const { id, hit } = mode.walking ? {} : examine(point) || {}
  if (ctx.interact?.(id, hit, point)) return
  if (id?.door) ctx.sound.play('door')
  if (id != null) typeof id === 'number' ? focus(id) : action(id)
})
addEventListener('keydown', (e) => {
  if (
    mode.walking ||
    mode.eye ||
    e.target.closest?.('input, textarea, select') ||
    e.defaultPrevented ||
    tour.active ||
    shelf.active ||
    dialog.open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey
  )
    return
  const v = camera.position.clone().sub(orbit.target),
    step = 0.56 / camera.zoom
  const move = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  }[e.key]
  if (move) {
    e.preventDefault()
    ctx.free()
    const d = new V(move[0], 0, move[1]).applyAxisAngle(new V(0, 1, 0), orbit.getAzimuthalAngle())
    camera.position.add(d)
    orbit.target.add(d)
  }
  if (['a', 'd'].includes(e.key)) {
    ctx.free()
    camera.position
      .copy(orbit.target)
      .add(v.applyAxisAngle(new V(0, 1, 0), e.key === 'a' ? -0.11 : 0.11))
  }
  if (e.key === '0' || e.key === 'Escape') focus(-1)
  if (['+', '=', '-'].includes(e.key)) view.zoom(e.key === '-' ? 0.87 : 1.15)
})
function points(n, size, color, stars) {
  const array = new Float32Array(3 * n)
  for (let i = 0; i < array.length; i += 3) {
    array[i] = (random() - 0.5) * (stars ? 91 : 24)
    array[i + 1] = stars ? -9 : random() * 9
    array[i + 2] = (random() - 0.5) * (stars ? 91 : 33)
    // Keep precipitation outside the roofless cutaway, allowing for wind.
    if (!stars && Math.abs(array[i]) < 7 && array[i + 2] > -11.1 && array[i + 2] < 7.9) {
      array[i + 2] = 7.92 + random() * 8
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(array, 3))
  const p = new T.Points(
    geo,
    new T.PointsMaterial({
      color,
      size,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
    }),
  )
  scene.add(p)
  return p
}
const stars = points(1024, 1.75, 0xffffdf, true),
  rain = points(916, 2, 0xa0bdd9)
const backgrounds = ['#f4cba9', '#c9e2d4', '#db9878', '#202947'].map((c) => new T.Color(c)),
  sky = backgrounds[1].clone()
const sunColors = [0xffbd8a, 0xffe9ca, 0xffad6a, 0xa3bcff].map((c) => new T.Color(c))
function weather(t, dt) {
  const h = new Date().getHours()
  const mode = view.time === 4 ? (h < 6 || h >= 21 ? 3 : h < 9 ? 0 : h >= 18 ? 2 : 1) : view.time
  const k = Math.min(1, dt * 3)
  state.night += ([0.22, 0, 0.49, 1][mode] - state.night) * k
  document.body.classList.toggle('focused', selected !== -1 || camera.zoom > 1.18)
  document.body.classList.toggle('dark', state.night > 0.7)
  sky.lerp(backgrounds[mode], k)
  document.body.style.backgroundColor = '#' + sky.getHexString()
  document.body.style.setProperty('--day', 1 - state.night)
  sun.color.lerp(sunColors[mode], k)
  sun.intensity +=
    (Math.max(0.16, 2.07 - state.night * 2 - (state.weather ? 0.95 : 0)) - sun.intensity) * k
  hemisphere.intensity = 1.59 - state.night * 1.14
  stars.visible = state.night > 0.58
  rain.visible = !!state.weather
  if (rain.visible) {
    const snow = state.weather === 2
    rain.material.size = snow ? 4 : 2
    rain.material.color.set(snow ? 0xffffff : 0x82accb)
    const a = rain.geometry.attributes.position
    for (let i = 0; i < a.count; i++) {
      let y = a.getY(i) - dt * (snow ? 1.08 : 7)
      if (y < 0) y += 9
      a.setY(i, y)
    }
    rain.position.x = Math.sin(t * 0.6) * 0.58
    a.needsUpdate = true
  }
}
let prev = 0,
  sample = 0,
  sum = 0,
  frames = 0
renderer.shadowMap.needsUpdate = true
renderer.setAnimationLoop((ms) => {
  if (!document.hidden) pollGamepad(Math.min(0.1, (ms - prev) / 1000))
  if (document.hidden || dialog.open) {
    prev = ms
    return
  }
  const dt = Math.min(0.25, (ms - prev) / 1000),
    t = ms * 0.001
  prev = ms
  if (tour.active) {
    tour.update(dt)
    if (state.shadows) renderer.shadowMap.needsUpdate = true
    state.shadows = false
  } else aim(dt)
  weather(t, dt)
  for (const tick of ticks) tick(t, dt)
  const normal = !tour.active && !shelf.active
  if (normal) {
    ctx.step?.(dt, t)
    mode.update?.(dt, t)
  }
  ctx.sound.update(t)
  renderer.render(scene, tour.active ? tour.camera : normal && mode.camera ? mode.camera : camera)

  if (hover && normal && !mode.walking) {
    const id = at(hover)
    canvas.style.cursor = id != null ? 'pointer' : 'grab'
    tip.hidden = id == null
    tip.textContent = id != null ? ctx.label?.(id) || title(id) : ''
    tip.style.left =
      Math.max(5, Math.min(innerWidth - tip.offsetWidth - 5, hover.clientX + 13)) + 'px'
    tip.style.top = Math.max(3, hover.clientY - 39) + 'px'
    hover = null
  }
  if (!frames) {
    $('#loading').hidden = true
    document.body.classList.add('arrived')
  }
  frames++
  // Ignore shader compilation, sample sustained frame times in automatic mode.
  if (quality === 0 && frames > 3) {
    sum += dt
    if (++sample >= 16) {
      if (sum > 0.77) {
        quality = 1
        resolution()
      }
      sum = 0
      sample = 0
    }
  }
})
canvas.addEventListener('webglcontextlost', () =>
  toast('Grafik unterbrochen. Bitte bei Bedarf neu laden.'),
)
