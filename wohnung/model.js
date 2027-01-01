import * as T from 'three'
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js'
import { mergeGeometries } from './vendor/BufferGeometryUtils.js'

export const scene = new T.Scene(),
  ticks = [],
  walls = [],
  lights = [],
  rooms = [
    ['Küche', 4.15, 5.25, 4.3, 5.1, 'date cooking'],
    ['Wohnzimmer', -2, 3.9, 8, 7.8, 'tv fire shelf games boards'],
    ['Schlafzimmer', -3, -3, 6, 6, 'anniversary album'],
    ['Leseecke', -4.33, 5.63, 3.55, 4, 'music spotify'],
    ['Schreibtisch', -4.06, -4.76, 3.6, 2.4, 'shelf games boards'],
    ['Flur', 2, -3, 4, 6, 'calendar tour'],
    ['Bad', 2, -8.5, 4, 5, 'bath'],
    ['Garten', 0, 11.65, 13.8, 8, 'cow hippo quiz'],
    ['Hauswirtschaft', 4.15, 1.35, 4.3, 2.7, 'secret'],
  ].map(([name, x, z, w, d, actions], id) => ({
    name,
    x,
    z,
    w,
    d,
    actions: actions.split(' '),
    id,
  }))
export const state = {
  shadows: false,
  fire: true,
  tv: false,
  music: false,
  bath: false,
  night: 0,
  season: 0,
  weather: 0,
}
export const oak = 0xb47c50,
  honey = 0xd7a36e,
  walnut = 0x673f30,
  milk = 0xfff4dc,
  ivory = 0xecd9bc,
  sage = 0x799880,
  pine = 0x32534a,
  rust = 0xce6750,
  gold = 0xe7ad53,
  ink = 0x292635,
  rose = 0xe89c8c,
  leaf = 0x50854c
export const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos
let seed = 18
export function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export function group(p = scene, x = 0, y = 0, z = 0, angle = 0, action) {
  const g = new T.Group()
  p.add(g)
  g.position.set(x, y, z)
  g.rotation.y = angle
  g.userData.action = action
  return g
}
export function moving(g, tick) {
  g.userData.dynamic = true
  if (tick) ticks.push(tick)
  return g
}
export function canvas(draw, size = 256) {
  const el = document.createElement('canvas')
  el.width = el.height = size
  draw(el.getContext('2d'), size)
  const tex = new T.CanvasTexture(el)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
const geos = new Map(),
  mats = new Map()
function geometry(key, make) {
  if (!geos.has(key)) geos.set(key, make())
  return geos.get(key)
}
export function material(c) {
  if (c.isMaterial) return c
  if (!mats.has(c)) mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.82 }))
  return mats.get(c)
}
export function glow(c) {
  return new T.MeshBasicMaterial({ color: c })
}
function mesh(p, geo, c, x, y, z) {
  const m = new T.Mesh(geo, material(c))
  p.add(m)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = !m.material.transparent && !m.material.isMeshBasicMaterial
  return m
}
export function box(p, x, y, z, w, h, d, c, r = 0) {
  if (r)
    return mesh(
      p,
      geometry([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, r > 0.11 ? 2 : 1, r)),
      c,
      x,
      y,
      z,
    )
  const m = mesh(
    p,
    geometry('cube', () => new T.BoxGeometry()),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
export function ball(p, x, y, z, w, h, d, c) {
  const m = mesh(
    p,
    Math.max(w, h, d) < 0.25
      ? geometry('bud', () => new T.SphereGeometry(1, 8, 5))
      : geometry('ball', () => new T.SphereGeometry(1, 16, 10)),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
export function cyl(p, x, y, z, r, h, c, top = r, n = 24) {
  const m = mesh(
    p,
    geometry('c' + [top / r, n], () => new T.CylinderGeometry(top / r, 1, 1, n)),
    c,
    x,
    y,
    z,
  )
  m.scale.set(r, h, r)
  return m
}
// A closed cross-section with a hollow centre allows the level inside
// a bowl, pot or ladle to rise without intersecting a solid top cap.
export function vessel(p, bottom, top, height, wall, color, segments = 32) {
  const key = 'cup' + [bottom, top, height, wall, segments]
  return mesh(
    p,
    geometry(
      key,
      () =>
        new T.LatheGeometry(
          [
            [0, 0],
            [bottom - wall, 0],
            [bottom, wall],
            [top, height - wall * 0.4],
            [top - wall * 0.4, height],
            [top - wall, height - wall * 0.4],
            [bottom - wall, wall * 1.6],
            [0, wall * 1.6],
          ].map(([x, y]) => new T.Vector2(x, y)),
          segments,
        ),
    ),
    color,
    0,
    0,
    0,
  )
}
export function ring(p, x, y, z, r, t, c) {
  const m = mesh(
    p,
    geometry('t' + [r, t], () => new T.TorusGeometry(r, t, 6, 36)),
    c,
    x,
    y,
    z,
  )
  m.rotation.x = pi / 2
  return m
}
export function rod(p, a, b, r, c) {
  const v = new T.Vector3(...a),
    d = new T.Vector3(...b).sub(v)
  v.addScaledVector(d, 0.5)
  const m = cyl(p, ...v.toArray(), r, d.length(), c, r, 10)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
  return m
}
const shade = new T.MeshBasicMaterial({
  transparent: true,
  depthWrite: false,
  map: canvas((ctx, n) => {
    const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
    g.addColorStop(0, '#321f16aa')
    g.addColorStop(0.58, '#361c134a')
    g.addColorStop(1, '#371d1300')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, n, n)
  }, 64),
})
export function shadow(p, x, z, w, d, y = 0.012) {
  const m = mesh(
    p,
    geometry('plane', () => new T.PlaneGeometry()),
    shade,
    x,
    y,
    z,
  )
  m.rotation.x = -pi / 2
  m.scale.set(w, d, 1)
  return m
}
// Bake stationary geometry into a few draws. Preserve ID ranges for picking.
export function batch(root) {
  const bins = new Map(),
    inverse = root.matrixWorld.clone().invert()
  function collect(o, id) {
    id = o.userData.action ?? id
    if (o !== root && o.userData.dynamic) {
      if (o.isGroup) batch(o)
      if (o.userData.soft) o.traverse((c) => (c.castShadow = false))
      return
    }
    if (o.isMesh) {
      const mat = o.material,
        painted = !mat.transparent && !mat.map && !mat.isMeshBasicMaterial && !mat.userData.live
      const key = painted ? 'solid' : mat
      if (!bins.has(key)) bins.set(key, { parts: [], ids: [], end: 0 })
      const b = bins.get(key)
      const g = o.geometry.clone()
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld))
      const count = g.attributes.position.count
      if (painted) {
        // Authored vertex colours carry gradients through the shared solid draw call.
        if (!g.hasAttribute('color')) {
          const colors = new Float32Array(count * 3)
          for (let i = 0; i < colors.length; i += 3) mat.color.toArray(colors, i)
          g.setAttribute('color', new T.BufferAttribute(colors, 3))
        }
      }
      b.parts.push(g)
      b.end += g.index.count / 3
      b.ids.push([b.end, id])
      o.removeFromParent()
    } else for (const ch of [...o.children]) collect(ch, id)
  }
  collect(root)
  for (const [key, b] of bins) {
    const m = mesh(root, mergeGeometries(b.parts), key === 'solid' ? paint : key, 0, 0, 0)
    m.userData.ids = b.ids
  }
}
const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })
export function pick(hit) {
  let o = hit.object,
    id = o.userData.ids?.find(([end]) => hit.faceIndex < end)?.[1]
  while (o && id == null) {
    id = o.userData.action
    o = o.parent
  }
  return id
}
