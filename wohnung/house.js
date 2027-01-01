import * as T from 'three'
import { refrigerator } from './welten/fridge.js'
import { gameBay, led as shelfLight, walnutGrain } from './regal/furniture.js'
import {
  scene,
  rooms,
  box,
  ball,
  rod,
  cyl,
  ring,
  group,
  moving,
  shadow,
  glow,
  walls,
  lights,
  random,
  oak,
  honey,
  walnut,
  milk,
  ivory,
  sage,
  pine,
  rust,
  gold,
  ink,
  rose,
  pi,
  sin,
  cos,
  state,
} from './model.js'
import { floor, plant, lamp, rug, table, chair, cup, heart, picture, pattern } from './decor.js'

let design
const wood = floor('#bd916e'),
  tile = floor('#62616a', true)
const wallpaper = pattern('#3a3b6b', (c, n) => {
  for (let i = 0; i < 97; i++) {
    c.fillStyle = '#ffe1ca'
    c.fillRect(random() * n, random() * n, 3, 5)
  }
  c.beginPath()
  c.arc(317, 231, 96, 0, 2 * pi)
  c.fillStyle = '#efadc4'
  c.fill()
  for (let j = 0; j < 3; j++) {
    c.beginPath()
    c.moveTo(0, n)
    for (let i = 0; i <= n; i++) c.lineTo(i, 322 + j * 64 + sin(i / 78 + j * 2) * 52)
    c.lineTo(n, n)
    c.fillStyle = ['#a783c4', '#645ca2', '#29253d'][j]
    c.fill()
  }
})
const art = pattern('#ffdeb0', (c, n) => {
  c.fillStyle = '#ed8054'
  c.beginPath()
  c.arc(310, 169, 94, 0, 2 * pi)
  c.fill()
  for (let j = 0; j < 3; j++) {
    c.fillStyle = ['#a7ac83', '#618377', '#325658'][j]
    c.beginPath()
    c.moveTo(0, n)
    for (let i = 0; i <= n; i++) c.lineTo(i, 260 + j * 76 + sin(i / 90 + j * 2) * 49)
    c.lineTo(n, n)
    c.fill()
  }
})
const photoFrames = []
export function loadPhotos() {
  for (const { mat, file, aspect } of photoFrames.splice(0)) {
    new T.TextureLoader().load(
      file,
      (tex) => {
        const ratio = tex.image.width / tex.image.height
        tex.colorSpace = T.SRGBColorSpace
        tex.repeat.set(Math.min(1, aspect / ratio), Math.min(1, ratio / aspect))
        tex.offset.set((1 - tex.repeat.x) / 2, (1 - tex.repeat.y) / 2)
        mat.map = tex
        mat.needsUpdate = true
      },
      undefined,
      () => {
        /* Keep the illustrated landscape if offline. */
      },
    )
  }
}
function portrait(p, x, y, w, h, file) {
  const mat = art.clone()
  photoFrames.push({ mat, file, aspect: w / h })
  picture(group(p, 0, 0, 0, 0, 'album'), x, y, 0.16, w, h, mat)
}

const cream = 0xfff6e8,
  linen = 0xd6c6b7,
  ash = 0x464052,
  brass = 0xd4a263,
  mauve = 0xc99794
const pane = new T.MeshStandardMaterial({
  color: 0xb4e3e3,
  transparent: true,
  opacity: 0.23,
  depthWrite: false,
})
const lit = glow(0xffde90)
function chunk(id, x1, z1, x2, z2, surface = wood) {
  const w = x2 - x1,
    d = z2 - z1,
    x = (x1 + x2) / 2,
    z = (z1 + z2) / 2
  const base = group(scene, x, 0, z, 0, id)
  box(base, 0, -0.39, 0, w + 0.09, 0.68, d + 0.09, walnut, 0.064)
  box(base, 0, -0.072, 0, w, 0.144, d, design?.floor?.(id) || surface)
  if (rooms[id].furniture) return rooms[id].furniture
  const g = moving(group(scene, 0, 0, 0, 0, id))
  rooms[id].furniture = g
  return g
}
// Wall segments are authored along the floor plan axes. Openings use absolute
// coordinates so neighbouring rooms share a single frame and swinging door.
function wall(axis, line, from, to, side, openings = [], color = cream, interior = false) {
  const vertical = axis === 'x',
    center = (from + to) / 2
  const x = vertical ? line : center,
    z = vertical ? center : line
  const base = group(scene, x, 0, z, vertical ? pi / 2 : 0)
  const g = moving(group(base))
  const low = interior ? moving(group(base)) : null
  walls.push({ g, low, x, z, axis, side, interior })
  const u = (n) => (n - center) * (vertical ? -1 : 1)
  const height = 3.12
  function panel(a, b) {
    if (b - a < 0.01) return
    const l = b - a,
      mid = u((a + b) / 2)
    box(base, mid, 0.102, 0, l, 0.205, 0.214, ivory, 0.025)
    if (low) {
      box(low, mid, 0.71, 0, l, 1.08, 0.169, color, 0.025)
      box(low, mid, 1.27, 0, l, 0.06, 0.19, milk, 0.015)
    }
    box(g, mid, 1.63, 0, l, 2.973, 0.168, color)
    box(g, mid, height, 0, l + 0.012, 0.088, 0.212, milk, 0.024)
  }
  let cursor = from
  for (const [at, w, type] of openings) {
    panel(cursor, at - w / 2)
    cursor = at + w / 2
    const m = u(at)
    if (type === 'door' || type === 'glass') {
      const key = { door: true, on: false, x: vertical ? line : at, z: vertical ? at : line }
      box(g, m, 2.84, 0, w, 0.56, 0.17, color)
      box(g, m, 2.543, 0, w + 0.1, 0.098, 0.195, ash)
      for (const s of [-1, 1]) box(g, m + s * (w / 2 - 0.025), 1.26, 0, 0.07, 2.53, 0.21, ash)
      const d = group(g, m - w / 2 + 0.065, 0, 0, 0, key),
        span = w - 0.13
      moving(d, (t, dt) => {
        const diff = (key.on ? -1.49 : 0) - d.rotation.y
        if (Math.abs(diff) < 0.001) return
        d.rotation.y += diff * Math.min(1, dt * 7)
        if (Math.abs(diff) < 0.018 || dt >= 1 / 7) state.shadows = true
      })
      box(d, span / 2, 1.25, 0, span, 2.46, 0.064, milk, 0.026)
      for (const s of [-1, 1]) {
        if (type === 'glass') box(d, span / 2, 1.29, 0.041 * s, span - 0.24, 2.04, 0.02, 0xc0d6d3)
        rod(d, [span - 0.105, 1.11, s * 0.091], [span - 0.302, 1.11, s * 0.091], 0.029, ash)
        ball(d, span - 0.105, 1.11, s * 0.062, 0.051, 0.056, 0.055, ash)
      }
    } else {
      const sill = type === 'patio' ? 0.04 : 0.898
      box(g, m, 2.953, 0, w, 0.326, 0.168, color)
      if (sill > 0.1) box(g, m, sill / 2, 0, w, sill, 0.168, color)
      for (const s of [-1, 1])
        box(g, m + s * (w / 2 - 0.042), (sill + 2.81) / 2, 0, 0.092, 2.81 - sill, 0.18, cream)
      for (const y of [sill, 2.78]) box(g, m, y, 0, w, 0.095, 0.24, milk)
      box(g, m, (sill + 2.78) / 2, 0, w - 0.1, 2.77 - sill, 0.029, pane)
      if (sill > 0.1) box(g, m, sill, 0, w + 0.12, 0.082, 0.415, ivory, 0.035)
      if (type === 'curtain') {
        rod(g, [m - w * 0.62, 2.97, 0.23], [m + w * 0.62, 2.97, 0.23], 0.027, brass)
        for (const s of [-1, 1]) {
          const cloth = group(g, m + s * w * 0.51, 2.95, 0.23)
          moving(cloth, (t) => (cloth.rotation.x = 0.021 * sin(t + s + at)))
          for (let i = -1; i < 2; i++)
            cyl(cloth, i * 0.112, -1.395, (i % 2) * 0.06, 0.102, 2.79, i ? ivory : cream, 0.067, 10)
        }
      }
    }
  }
  panel(cursor, to)
  design?.wall?.(g, axis, line, from, to, openings, interior)
  return g
}
function shell() {
  wall('z', -11, 0, 3.4, 1, [[1.06, 1.41, 'window']])
  wall('x', 3.4, -11, -10, -1)
  wall('z', -10, 3.4, 4, 1)
  wall('x', 4, -10, 0, -1, [[-1.42, 1.34, 'door']])
  wall('x', 0, -11, -6, 1)
  wall('z', -6, 0, 4, 0, [[0.943, 1.27, 'door']], cream, true)
  wall('z', -6, -6, 0, 1)
  wall('x', -6, -6, 0, 1, [
    [-3.47, 1.27, 'curtain'],
    [-1.67, 1.27, 'curtain'],
  ])
  wall('x', 0, -6, 0, 0, [[-4.12, 1.27, 'door']], cream, true)
  wall('x', 2.35, -6, -2.62, 0, [[-5.15, 1.09, 'door']], cream, true)
  wall('z', -2.62, 2.35, 4, 0, [], milk, true)
  const headWall = wall('z', 0, -6, 0, 0, [], mauve, true)
  portrait(group(headWall, -0.18, 0, 0, pi), 0, 2.284, 0.92, 0.78, '5.jpg')
  wall(
    'z',
    0,
    0,
    4,
    0,
    [
      [1.01, 1.24, 'glass'],
      [2.98, 1.21, 'door'],
    ],
    cream,
    true,
  )
  wall('z', 0, 4, 6.3, 1)
  wall('x', 2, 0, 2.7, 0, [], cream, true)
  wall('z', 2.7, 2, 6.3, 0, [], cream, true)
  wall('x', -6, 0, 7.8, 1)
  wall('x', 6.3, 0, 7.8, -1)
  wall('z', 7.8, -6, 2, -1, [
    [-4.02, 1.8, 'patio'],
    [-1.46, 1.82, 'patio'],
    [0.93, 1.78, 'patio'],
  ])
  wall('z', 7.8, 2, 6.3, -1, [[4.05, 1.88, 'window']])
}
function light(p, x, y, z, c, power, range = 4) {
  const l = new T.PointLight(c, power, range, 1.65)
  p.add(l)
  l.position.set(x, y, z)
  return l
}
function bouquet(p, x, y, z, s = 1) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  cyl(g, 0, 0.175, 0, 0.123, 0.35, 0x699893, 0.082)
  for (let i = 0; i < 8; i++) {
    const a = i * 2.39,
      b = 0.202 * sin(a),
      d = 0.202 * cos(a),
      h = 0.5 + random() * 0.23
    rod(g, [0, 0.25, 0], [b, h, d], 0.013, pine)
    ball(g, b * 0.77, h - 0.11, d * 0.77, 0.062, 0.105, 0.04, sage).rotation.z = a
    for (let j = 0; j < 4; j++)
      ball(
        g,
        b + 0.038 * sin(j * 1.57),
        h,
        d + 0.038 * cos(j * 1.57),
        0.048,
        0.072,
        0.054,
        [rose, milk, rust][i % 3],
      )
  }
}
function flame(p, x, y, z) {
  const g = group(p, x, y, z, 0, 'fire')
  cyl(g, 0, 0.109, 0, 0.15, 0.217, rust, 0.164)
  cyl(g, 0, 0.223, 0, 0.147, 0.016, ivory)
  const wick = ball(g, 0, 0.299, 0, 0.041, 0.087, 0.044, lit)
  const l = light(g, 0, 0.42, 0, 0xff9836, 1.17, 2.7)
  moving(wick, (t) => {
    wick.visible = state.fire
    wick.scale.y = 0.092 + 0.026 * sin(t * 9)
    l.intensity = state.fire ? 1.07 + 0.145 * sin(t * 9) : 0
  })
}
function foliage(p, x, z) {
  const g = group(p, x, 0, z, 0, design ? 'plant' : undefined)
  cyl(g, 0, 0.277, 0, 0.274, 0.556, milk, 0.336)
  cyl(g, 0, 0.553, 0, 0.308, 0.018, walnut)
  cyl(g, 0, 1.31, 0, 0.048, 1.82, oak)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.39,
      h = 0.91 + i * 0.171
    const leaf = group(g, 0, h, 0, a)
    rod(leaf, [0, -0.385, 0], [0.345, 0, 0], 0.021, pine)
    const b = group(leaf, 0.43, 0, 0)
    b.rotation.z = -0.42
    const c = [0x53874a, 0x95b951, 0x357455][i % 3]
    ball(b, 0.119, 0, 0, 0.262, 0.037, 0.119, c)
    for (let j = 0; j < 3; j++)
      for (const s of [-1, 1])
        ball(b, j * 0.117, -0.007, s * 0.1, 0.157 - j * 0.015, 0.039, 0.096, c).rotation.y =
          -s * 0.835
  }
}
function library(p) {
  const g = group(p, -5.85, 0, 5.51, pi / 2, 'boards')
  const walnutStain = walnutGrain()
  box(g, 0, 1.485, 0, 3.48, 2.97, 0.083, walnutStain)
  for (const x of [-1.72, -0.37, 0.91, 1.72]) box(g, x, 1.484, 0.224, 0.069, 2.96, 0.5, walnutStain)
  const strip = glow(0xffcb70)
  for (let j = 0; j <= 7; j++) {
    const y = 0.113 + j * 0.403
    box(g, 0, y, 0.217, 3.48, 0.065, 0.51, walnutStain, 0.014)
    if (!j) continue
    if (j !== 6) box(g, 0, y - 0.041, 0.424, 3.37, 0.015, 0.026, strip)
    for (let k = 0; k < 3; k++) {
      const start = [-1.64, -0.293, 0.976][k],
        n = [13, 12, 7][k]
      if ((j + 2 * k) % 6 === 0) {
        plant(g, start + 0.32, 0.227, 0.232, y - 0.37, rust)
        continue
      }
      if (j === 6 && k === 1) {
        gameBay(g, y)
        // Keep the procedural seed of all subsequent rooms unchanged.
        for (let i = 0; i < n; i++) random()
        continue
      }
      const colors = [0x324053, 0x863e4a, 0xbf7654, 0xe8cda7, 0xc8d7cb, 0x547272]
      for (let i = 0; i < n; i++) {
        const x = start + i * 0.095,
          h = 0.244 + 0.067 * random(),
          c = colors[(j * 5 + k * 2 + Math.floor(i / 5) + (i % 6 === 0 ? 2 : 0)) % 6]
        box(g, x, y - 0.369 + h / 2, 0.247, 0.086, h, 0.263, c)
        box(g, x, y - 0.318, 0.383, 0.075, 0.016, 0.012, j % 2 ? ivory : gold)
        if ((j + i) % 3 !== 1)
          box(g, x, y - 0.424 + h, 0.383, 0.059, 0.022, 0.012, j % 2 ? gold : ivory)
      }
    }
  }
  const led = light(g, 0.11, 1.88, 0.62, 0xffaa44, 2.05, 3)
  moving(led, () => {
    led.intensity = shelfLight.on ? 2.05 : 0
    strip.color.set(shelfLight.on ? 0xffcb70 : 0x71533d)
  })
  const seat = group(p, -4.59, 0, 6.26, -1.28, 'music')
  if (design?.readingChair) design.readingChair(seat, walnutStain)
  else classicChair(seat)
  foliage(p, -3.11, 7.37)
}
function classicChair(seat) {
  shadow(seat, 0, 0, 2.14, 1.7)
  for (const s of [-1, 1])
    for (const a of [-1, 1]) cyl(seat, s * 0.43, 0.173, a * 0.387, 0.043, 0.346, walnut, 0.069)
  const wool = 0x535363
  box(seat, 0, 0.47, 0, 1.2, 0.39, 1.14, wool, 0.14)
  box(seat, 0, 0.68, -0.08, 0.936, 0.224, 0.91, 0x666373, 0.11)
  box(seat, 0, 1.177, 0.456, 1.18, 1.65, 0.35, wool, 0.17).rotation.x = 0.101
  for (const s of [-1, 1]) {
    box(seat, s * 0.542, 0.915, 0, 0.232, 0.546, 1.16, wool, 0.114)
    ball(seat, s * 0.51, 1.609, 0.34, 0.154, 0.413, 0.225, wool)
  }
  ball(seat, 0, 1.1, 0.024, 0.386, 0.371, 0.163, rose)
  ball(seat, 0, 1.1, -0.14, 0.056, 0.056, 0.027, mauve)
}
function salon(p) {
  library(p)
  const media = group(p, -5.77, 0, 1.922, pi / 2, 'tv')
  const led = light(media, 0, 1.79, 0.188, 0x58baff, 2, 2.43)
  if (design?.mediaUnit) design.mediaUnit(media)
  else {
    box(media, 0, 0.588, 0.171, 3.335, 0.586, 0.62, walnut, 0.057)
    box(media, 0, 0.58, 0.48, 1.24, 0.381, 0.036, ink)
    box(media, 0, 1.819, 0.31, 2.53, 1.473, 0.11, ink, 0.048)
    for (const s of [-1, 1])
      rod(media, [s * 0.85, 0.886, 0.38], [s * 0.73, 1.128, 0.311], 0.034, ink)
    const speaker = group(media, 1.4, 0.899, 0.256, 0, 'spotify')
    box(speaker, 0, 0.159, 0, 0.411, 0.323, 0.32, ink, 0.052)
    box(speaker, 0, 0.16, 0.17, 0.363, 0.248, 0.021, oak)
    for (const s of [-1, 1]) ball(speaker, 0.092 * s, 0.163, 0.185, 0.077, 0.077, 0.023, ink)
  }
  const ps = group(media, 0, 0.59, 0.56, 0, 'ps5')
  box(ps, 0, 0, 0, 0.872, 0.158, 0.24, ink, 0.055)
  for (const s of [-1, 1]) box(ps, 0, s * 0.081, 0, 0.921, 0.048, 0.29, milk, 0.02)
  const screen = box(media, 0, 1.82, 0.375, 2.429, 1.372, 0.021, art)
  rooms[1].screen = screen
  moving(screen, () => {
    screen.visible = state.tv || screen.material !== art
    led.intensity = screen.visible ? 4.7 : 1.324
  })
  rug(p, -4, 2.24, 2.53, 3.68, '#839885', '#aeae83')
  const sofa = group(p, -2.389, 0, 2.296, pi / 2, design ? 'sofa' : 'tv')
  if (design) design.sofa(sofa)
  else {
    shadow(sofa, 0, 0, 4.78, 2.27, 0.05)
    box(sofa, 0, 0.36, 0, 3.91, 0.488, 1.405, linen, 0.168)
    box(sofa, 0, 0.818, 0.51, 3.92, 1.197, 0.351, linen, 0.152)
    for (let i = -1; i <= 1; i++) {
      box(sofa, i * 1.105, 0.651, -0.165, 1.099, 0.365, 1.132, 0xe9dacc, 0.166)
      box(sofa, i * 1.105, 1.162, 0.25, 1.103, 0.925, 0.389, 0xe3d3c4, 0.187).rotation.x = 0.178
    }
    for (const s of [-1, 1]) {
      box(sofa, 1.781 * s, 0.715, 0, 0.335, 0.866, 1.39, linen, 0.148)
      box(
        sofa,
        1.283 * s,
        1.111,
        -0.143,
        0.632,
        0.644,
        0.311,
        s === 1 ? sage : mauve,
        0.149,
      ).rotation.set(-0.19, s * 0.359, s * 0.31)
    }
  }
  const coffee = design?.coffeeTable
    ? group(p, -3.996, 0, 2.243)
    : table(p, -3.996, 2.243, 0.926, 1.789, 0.621, 0x473431)
  rooms[1].coffee = coffee
  coffee.userData.action = 'games'
  design?.movable(13, coffee)
  if (design?.coffeeTable) design.coffeeTable(coffee)
  else {
    box(coffee, 0, 0.27, 0, 0.789, 0.07, 1.612, walnut, 0.032)
    for (let i = 0; i < 3; i++)
      box(
        coffee,
        0.139,
        0.648 + i * 0.046,
        0.046,
        0.314,
        0.043,
        0.245,
        [rust, ivory, gold][i],
        0.02,
      ).rotation.y = 0.18 * i
  }
  flame(coffee, -0.176, 0.621, 0.428)
  cup(coffee, 0.133, design?.coffeeTable ? 0.63 : 0.627, -0.539)
  lamp(p, -1.249, 0.577, 0, true)
  const dining = table(p, 0.723, 5.847, 2.269, 1.11, 0.963, honey)
  dining.userData.action = 'date'
  rooms[1].chairs = []
  for (const a of [-1, 1])
    for (const s of [-1, 1]) {
      const seat = chair(dining, s * 0.536, a * 0.89, a === 1 ? 0 : pi, linen)
      if (s === -1) rooms[1].chairs.push(moving(seat))
    }
  bouquet(dining, 0, 0.963, 0, 0.84)
  const on = { on: true, design: { level: 1, tint: '#ffbc65' } }
  lights.push(on)
  const pendant = group(dining, 0, 0, 0, 0, on),
    shade = glow(0xffbf79)
  rooms[3].obstruction = pendant
  box(pendant, 0, 3.33, 0, 1.67, 0.054, 0.157, ash)
  for (const i of [-1, 0, 1]) {
    cyl(pendant, 0.627 * i, 2.919, 0, 0.015, 0.841, ink)
    cyl(pendant, 0.627 * i, 2.32, 0, 0.204, 0.512, shade, 0.175)
    ring(pendant, 0.627 * i, 2.065, 0, 0.196, 0.016, brass)
  }
  const l = light(pendant, 0, 2.09, 0, 0xffbc65, 3.33)
  moving(pendant, () => {
    l.intensity = on.on ? 3.33 * on.design.level : 0
    l.color.set(on.design.tint)
    shade.color.set(
      on.on && on.design.level
        ? on.design.tint === '#ffbc65'
          ? 0xffbe78
          : on.design.tint
        : 0xab8977,
    )
  })
  // Small record deck alongside the reading corner.
  const deck = group(p, -4.912, 0, 4.494, 0.09, 'music')
  if (design?.deck) return design.deck(deck)
  cyl(deck, 0, 0.411, 0, 0.385, 0.802, walnut)
  cyl(deck, 0, 0.844, 0, 0.508, 0.095, honey)
  const disk = group(deck, 0, 0.912, 0)
  cyl(disk, 0, 0, 0, 0.383, 0.04, ink)
  cyl(disk, 0, 0.026, 0, 0.121, 0.015, rust)
  ball(disk, 0.072, 0.039, 0, 0.028, 0.011, 0.028, milk)
  moving(disk, (t, dt) => {
    if (state.music) disk.rotation.y -= dt * 3.48
  })
  rod(deck, [0.367, 0.956, -0.157], [0.204, 0.956, 0.139], 0.023, brass)
}
function bedroom(p) {
  const bed = group(p, -3.18, 0, -1.799, pi, design ? 'bed' : 'anniversary')
  rooms[2].bed = bed
  shadow(bed, 0, 0, 4.323, 4.665)
  box(bed, 0, 0.4, 0, 2.964, 0.56, 3.193, linen, 0.132)
  box(bed, 0, 0.87, -1.527, 3.093, 1.546, 0.294, 0xe1cfba, 0.115)
  box(bed, 0, 0.755, 0, 2.946, 0.417, 3.063, cream, 0.184)
  for (const s of [-1, 1]) {
    box(bed, 0.705 * s, 1.033, -1, 1.367, 0.359, 0.846, milk, 0.172).rotation.x = 0.184
    const t = table(bed, s * 2.013, -1.09, 0.768, 0.704, 0.686, s === 1 ? honey : pine)
    lamp(t, 0.148 * s, 0, 0.7)
    portrait(group(bed, 0, 0, -1.426), 1.816 * s, 1.013, 0.42, 0.49, s === 1 ? '2.jpg' : '4.jpg')
  }
  box(bed, 0, 0.98, 0.438, 3.108, 0.409, 2.516, cream, 0.199)
  for (let i = -3; i <= 3; i++)
    ball(bed, i * 0.356, 1.128, 0.423, 0.437, 0.093 + random() * 0.046, 1.157, cream).rotation.y =
      0.063 * i
  box(bed, 0, 1.16, -0.579, 3.033, 0.237, 0.446, milk, 0.116)
  design?.bedding(bed)
  const album = group(bed, 0.573, 1.272, 0.41, 0.18, 'album')
  box(album, 0, 0.049, 0, 0.664, 0.103, 0.75, walnut, 0.035)
  box(album, 0, 0.108, 0, 0.57, 0.02, 0.624, ivory)
  heart(album, 0, 0.133, 0, 0.123, 'album').rotation.x = -pi / 2
  const note = group(bed, -0.431, 1.306, 0.33, -0.15, 'anniversary')
  box(note, 0, 0, 0, 0.51, 0.041, 0.354, milk, 0.019)
  heart(note, 0, 0.031, 0, 0.08, 'anniversary').rotation.x = -pi / 2
  // Keep both personal actions reachable while the two sleeping places
  // are in use. The album and letter share the strip between the blankets.
  moving(album)
  moving(note)
  rooms[2].tidyBed = (u, together) => {
    // At the original footboard, push the desk chair into the desk recess
    // while feet turn and clear the mattress. Leave it alone in other rooms.
    const front = 1.54
    const dx = bed.position.x + front * Math.sin(bed.rotation.y) + 4.097
    const dz = bed.position.z + front * Math.cos(bed.rotation.y) + 4.187
    const move = Math.hypot(dx, dz) < 1.72 ? u : 0
    deskChair.position.set(-4.097 - 0.304 * move, 0, -4.187 - 0.567 * move)
    const edge = together ? 1.16 * u : 0
    album.position.set(0.573 * (1 - u) + edge, 1.272 + 0.031 * u, 0.41 + (together ? -0.3 : 0.59) * u)
    album.rotation.y = 0.18 * (1 - u)
    note.position.set(-0.431 * (1 - u) - edge, 1.306 + 0.017 * u, 0.33 - 0.056 * u)
    note.rotation.y = -0.15 * (1 - u)
  }
  const fluffy = cyl(p, -1.08, 0.04, -1.4, 0.648, 0.069, ivory)
  fluffy.scale.z *= 1.33
  for (let j = 0; j < 2; j++) {
    const x = -1.342 - j * 1.193
    box(p, x, 1.448, -5.442, 1.189, 2.883, 0.912, ink, 0.047)
    box(p, x, 1.445, -4.973, 1.135, 1.493, 0.03, 0xacc4c2)
    for (const h of [0.709, 1.445, 2.184]) box(p, x, h, -4.954, 1.156, 0.027, 0.02, milk)
    box(p, x, 1.457, -4.944, 0.023, 2.853, 0.022, ivory)
  }
  const desk = table(p, -4.087, -5.318, 2.255, 1.057, 0.922, honey)
  desk.userData.action = 'pc'
  for (const s of [-1, 1]) {
    const m = group(desk, s * 0.529, 0, -0.209, -s * 0.137)
    cyl(m, 0, 1.202, 0, 0.045, 0.546, ink)
    box(m, 0, 1.485, 0, 1.042, 0.658, 0.089, ink, 0.043)
    box(m, 0, 1.488, 0.051, 0.966, 0.572, 0.016, wallpaper)
    const pad = group(desk, s * 0.724, 1.024, 0.213, 0, s === 1 ? 'switch2' : 'switch')
    pad.rotation.x = -0.733
    box(pad, 0, 0, 0, 0.482, 0.245, 0.072, ink, 0.035)
    box(pad, 0, 0, 0.041, 0.426, 0.207, 0.012, s === 1 ? wallpaper : art)
    for (const a of [-1, 1]) {
      box(
        pad,
        a * 0.269,
        0,
        0,
        0.101,
        0.243,
        0.068,
        s === 1 ? ink : a === 1 ? rust : 0x36bac7,
        0.031,
      )
      ball(pad, a * 0.271, 0.037, 0.04, 0.026, 0.026, 0.017, ivory)
    }
  }
  box(desk, 0, 0.96, 0.157, 0.723, 0.062, 0.28, ink, 0.029)
  for (let i = -4; i <= 4; i++) box(desk, i * 0.074, 0.995, 0.157, 0.056, 0.014, 0.194, ash)
  const deskChair = moving(chair(p, -4.097, -4.187, -0.1, ink, true))
  deskChair.name = 'Schreibtischstuhl'
  box(p, -5.618, 1.54, -5.451, 0.68, 3.08, 0.964, milk)
  for (const z of [-3.47, -1.67]) plant(p, -5.836, z, 0.31, 0.945)
  for (let i = 0; i < 15; i++)
    box(p, -5.865, 0.422, -2.564 + i * 0.093, 0.147, 0.762, 0.084, cream, 0.028)
}
function kitchen(p) {
  const fittings = design?.kitchen
  // Cabinets run around three sides, stopping at the open passage.
  function unit(x, z, w, a, builtIn = false) {
    const u = group(p, x, 0, z, a)
    if (fittings) return fittings.base(u, w, builtIn)
    box(u, 0, 1.032, 0, w + 0.006, 0.114, 0.947, honey, 0.027)
    if (builtIn) {
      box(u, 0, 0.082, 0, w, 0.098, 0.892, cream, 0.018)
      for (const s of [-1, 1])
        box(u, s * (w / 2 - 0.022), 0.54, 0, 0.044, 0.85, 0.892, cream, 0.013)
      return u
    }
    box(u, 0, 0.512, 0, w, 0.959, 0.892, cream, 0.044)
    box(u, 0, 0.561, 0.46, w - 0.042, 0.804, 0.048, milk, 0.019)
    box(u, w * 0.198, 0.862, 0.512, w * 0.368, 0.03, 0.041, ash)
    return u
  }
  const fridge = group(p, 2.74, 0, 3.339, 0, 'fridge')
  const appliance = refrigerator(fridge, !fittings, fittings ? 0x44615d : ash)
  rooms[0].fridge = appliance
  const { door } = appliance
  if (fittings) fittings.fridge(fridge, door)
  else {
    box(fridge, 0, 0.385, 0.531, 1.076, 0.701, 0.146, 0x69646a, 0.064)
    box(door, 0, 1.56, 0.531, 1.076, 1.592, 0.146, 0x69646a, 0.064)
    for (const y of [1.223, 1.767]) box(door, 0.445, y, 0.624, 0.052, 0.043, 0.078, ash, 0.014)
    box(door, 0.445, 1.495, 0.657, 0.052, 0.59, 0.052, ash, 0.02)
    box(fridge, 0, 2.663, 0, 0.972, 0.52, 0.755, ink, 0.05)
    box(fridge, -0.094, 2.653, 0.38, 0.675, 0.364, 0.022, 0x413b46)
    for (let i = 0; i < 18; i++) {
      const u = box(
        door,
        -0.378 + (i % 4) * 0.249,
        2.151 - Math.floor(i / 4) * 0.239,
        0.615,
        0.134 + random() * 0.071,
        0.103 + random() * 0.069,
        0.028,
        [gold, rust, pine, ivory, 0x86bdc3, rose][i % 6],
        0.014,
      )
      u.rotation.z = random() * 0.402 - 0.2
    }
    heart(door, 0.224, 1.184, 0.656, 0.134)
  }
  for (let i = 0; i < 3; i++) unit(3.616 + i * 0.705, 3.278, 0.704, 0)
  for (let i = 0; i < 4; i++) unit(5.713, 3.374 + 0.985 * i, 0.984, -pi / 2, i === 2)
  for (let i = 0; i < 4; i++) unit(2.624 + i * 0.894, 7.218, 0.893, pi)
  for (let i = 0; i < 3; i++) unit(2.529, 4.862 + 0.638 * i, 0.637, pi / 2)
  const oven = group(p, 5.697, 0, 5.349, -pi / 2, 'cooking')
  // A pull-out oven. Keep the controls fixed above the glazed front.
  box(oven, 0, 0.907, 0.497, 0.951, 0.172, 0.067, ink, 0.02)
  box(oven, 0, 0.491, -0.25, 0.913, 0.73, 0.053, ink, 0.012)
  for (const s of [-1, 1]) {
    box(oven, s * 0.44, 0.474, 0.108, 0.046, 0.68, 0.728, ink, 0.011)
    box(oven, 0, 0.474 + s * 0.322, 0.108, 0.88, 0.04, 0.728, ink, 0.009)
    for (let n = 0; n < 3; n++)
      box(oven, s * 0.406, 0.321 + n * 0.134, 0.099, 0.025, 0.017, 0.665, ash, 0.006)
  }
  const drawer = moving(group(oven))
  drawer.name = 'Backwagen'
  // The moving wire shelf meets the lower face of the tray at 49.4 cm.
  for (const s of [-1, 1]) {
    box(drawer, s * 0.391, 0.47, 0.141, 0.023, 0.029, 0.694, ash, 0.006)
    box(drawer, s * 0.364, 0.487, 0.216, 0.03, 0.014, 0.457, ash, 0.005)
    box(drawer, s * 0.395, 0.472, 0.467, 0.09, 0.047, 0.051, ash, 0.007)
  }
  for (let n = 0; n < 7; n++) {
    const z = 0.01 + 0.067 * n
    rod(drawer, [-0.39, 0.478, z], [0.39, 0.478, z], 0.008, ash)
  }
  for (const s of [-1, 1]) box(drawer, s * 0.438, 0.477, 0.497, 0.075, 0.697, 0.067, ink, 0.014)
  box(drawer, 0, 0.172, 0.497, 0.827, 0.089, 0.067, ink, 0.009)
  box(drawer, 0, 0.786, 0.497, 0.827, 0.069, 0.067, ink, 0.008)
  const ovenPane = moving(box(drawer, 0, 0.485, 0.537, 0.819, 0.54, 0.017, 0x403841))
  box(drawer, 0, 0.783, 0.566, 0.8, 0.046, 0.054, ash, 0.013)
  const coils = moving(group(oven))
  const amber = glow(0xff9a47)
  for (const s of [-1, 1])
    for (let n = 0; n < 4; n++) cyl(coils, 0.2 * s, 0.747, -0.119 + n * 0.135, 0.031, 0.018, amber)
  box(coils, 0, 0.883, 0.536, 0.18, 0.019, 0.008, amber)
  coils.visible = false
  const glass = new T.MeshStandardMaterial({
    color: 0x855840,
    roughness: 0.26,
    transparent: true,
    opacity: 0.27,
    depthWrite: false,
  })
  const shut = ovenPane.material
  rooms[0].oven = {
    drawer,
    coils,
    set(distance, active, heat) {
      if (!active && ovenPane.material === shut) return
      drawer.position.z = distance
      coils.visible = heat > 0
      ovenPane.material = active ? glass : shut
      glass.emissive.setHex(0xff7726).multiplyScalar(heat * 0.75)
      amber.color.setHex(0xffa148).multiplyScalar(0.45 + heat)
    },
  }
  for (const x of [-0.311, 0.311]) ball(oven, x, 0.896, 0.55, 0.067, 0.067, 0.039, honey)
  box(oven, 0, 1.094, 0, 0.935, 0.032, 0.729, ink)
  for (const a of [-1, 1])
    for (const s of [-1, 1]) ring(oven, 0.212 * a, 1.118, 0.164 * s, 0.14, 0.012, ash)
  if (fittings) fittings.upper(p)
  else {
    for (let i = 0; i < 2; i++) {
      box(p, 5.939, 2.36, 4.135 + i * 0.93, 0.579, 1.105, 0.923, milk, 0.046)
      box(p, 5.631, 2.131, 4.532 + i * 0.132, 0.047, 0.248, 0.041, ash)
    }
    for (let i = 0; i < 2; i++) box(p, 5.984, 1.777 + i * 0.644, 3.238, 0.483, 0.064, 0.779, oak)
    plant(p, 5.963, 3.143, 0.371, 1.809, rust)
  }
  const coffee = group(p, 4.472, 1.095, 3.177, 0, 'cooking')
  box(coffee, 0, 0.287, 0, 0.493, 0.58, 0.406, 0x30313e, 0.078)
  box(coffee, 0, 0.427, 0.214, 0.411, 0.215, 0.257, ash, 0.047)
  cup(coffee, 0, 0, 0.289)
  if (fittings) fittings.sink(p)
  else {
    box(p, 4.094, 1.114, 7.164, 1.11, 0.043, 0.663, ash, 0.021)
    box(p, 4.094, 1.14, 7.164, 0.986, 0.022, 0.527, 0x929f9d)
    rod(p, [4.49, 1.11, 7.536], [4.49, 1.68, 7.536], 0.032, ash)
    rod(p, [4.49, 1.68, 7.536], [4.26, 1.68, 7.35], 0.031, ash)
  }
  box(p, 5.038, 0.534, 6.724, 0.831, 0.879, 0.062, ash, 0.028)
  box(p, 2.107, 0.688, 6.118, 0.218, 1.356, 3.06, milk, 0.04)
  box(p, 2.107, 1.397, 6.118, 0.317, 0.082, 3.093, ivory, 0.034)
  bouquet(p, 2.107, 1.44, 6.451, 0.756)
  for (const z of [7.03, 7.33]) {
    cyl(p, 2.11, 1.603, z, 0.092, 0.31, ivory, 0.049)
    cyl(p, 2.11, 1.926, z, 0.07, 0.35, sage)
  }
  flame(p, 2.11, 1.441, 4.953)
}
function bathroom(p) {
  const g = group(p, 3.038, 0, -7.051, 0, 'bath')
  box(g, 0, 0.061, 0, 1.723, 0.118, 1.738, ash, 0.049)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) cyl(g, a * 0.853, 1.302, b * 0.855, 0.029, 2.596, 0x85898a)
  box(g, -0.856, 1.301, 0, 0.023, 2.59, 1.703, pane)
  box(g, 0, 1.301, -0.855, 1.7, 2.59, 0.023, pane)
  box(g, 0, 1.35, 0.846, 0.597, 2.69, 0.062, ash)
  rod(g, [0, 0.78, 0.79], [0, 2.362, 0.79], 0.033, ivory)
  rod(g, [0, 2.362, 0.79], [0, 2.362, 0], 0.033, ivory)
  cyl(g, 0, 2.309, 0, 0.264, 0.092, ash)
  for (let i = 0; i < 16; i++) {
    const drop = ball(g, 0.202 * sin(i), 1, 0.21 * cos(i), 0.023, 0.074, 0.023, 0x90d9ef)
    moving(drop, (t) => {
      drop.visible = state.bath
      drop.position.y = 2.24 - ((t * 3 + i * 0.374) % 2.11)
    })
  }
  const wc = group(p, 3.549, 0, -8.738, -pi / 2, design ? 'wc' : undefined)
  box(wc, 0, 0.799, 0, 0.771, 1.578, 0.352, ash, 0.048)
  box(wc, 0, 1.089, 0.191, 0.47, 0.222, 0.056, milk, 0.025)
  box(wc, 0, 0.458, 0.617, 0.705, 0.465, 0.966, cream, 0.2)
  box(wc, 0, 0.688, 0.633, 0.721, 0.147, 0.989, milk, 0.072)
  const sink = group(p, 0.282, 0, -9.202, pi / 2, design ? 'sink' : undefined)
  box(sink, 0, 0.998, 0.257, 1.461, 0.273, 0.754, cream, 0.13)
  box(sink, 0, 1.132, 0.296, 1.153, 0.019, 0.448, 0xafd0cb)
  cyl(sink, 0, 1.267, 0.046, 0.045, 0.285, ash)
  box(sink, 0, 2.033, 0, 1.982, 1.159, 0.062, 0xacced0, 0.03)
  box(sink, 0, 2.709, 0.161, 1.42, 0.129, 0.124, lit, 0.054)
  light(sink, 0, 2.45, 0.418, 0xffdb94, 2.25)
  for (let i = 0; i < 6; i++)
    cyl(sink, -0.94 + i * 0.107, 1.402, 0.153, 0.045, 0.252, [rust, rose, sage][i % 3])
  const chest = group(p, 2.827, 0, -10.433)
  box(chest, 0, 0.699, 0, 0.874, 1.37, 0.694, milk, 0.034)
  for (let i = 0; i < 4; i++) {
    box(chest, 0, 0.24 + i * 0.322, 0.353, 0.821, 0.292, 0.034, cream)
    ball(chest, 0, 0.24 + i * 0.322, 0.391, 0.038, 0.038, 0.038, ink)
  }
  plant(chest, 0, 0, 0.387, 1.394)
  for (let i = 0; i < 4; i++)
    box(p, 1.834, 0.077 + i * 0.126, -10.42, 0.688, 0.129, 0.549, i % 2 ? milk : sage, 0.062)
}
function hall(p) {
  const consoleTable = group(p, 2.053, 0, -3.63, -pi / 2)
  box(consoleTable, 0, 0.574, 0, 1.602, 1.129, 0.557, milk, 0.046)
  for (let i = 0; i < 4; i++)
    box(consoleTable, 0, 0.179 + i * 0.266, 0.29, 1.558, 0.241, 0.045, cream, 0.014)
  const chart = pattern('#aed3d7', (c, n) => {
    c.strokeStyle = '#e3edcc'
    c.lineWidth = 1
    for (let i = 0; i < n; i += 32) {
      c.strokeRect(i, 0, 1, n)
      c.strokeRect(0, i, n, 1)
    }
    const land = [
      [
        [22, 91],
        [115, 53],
        [159, 102],
        [76, 197],
        [131, 236],
        [80, 224],
        [51, 147],
      ],
      [
        [114, 228],
        [176, 254],
        [149, 353],
        [122, 423],
        [128, 330],
        [94, 269],
      ],
      [
        [203, 202],
        [259, 176],
        [302, 251],
        [257, 370],
        [225, 288],
        [198, 264],
      ],
      [
        [208, 154],
        [243, 92],
        [281, 99],
        [337, 63],
        [487, 111],
        [425, 154],
        [387, 256],
        [334, 191],
        [319, 268],
        [278, 169],
        [217, 191],
      ],
      [
        [412, 325],
        [465, 310],
        [478, 373],
        [408, 365],
      ],
    ]
    land.forEach((pts, i) => {
      c.fillStyle = ['#a2ac5e', '#d28a5c', '#dcb66c', '#89a961', '#cda476'][i]
      c.beginPath()
      for (const [x, y] of pts) c.lineTo(x, y)
      c.closePath()
      c.fill()
    })
    c.fillStyle = '#dd4c4a'
    c.font = '52px Georgia'
    c.fillText('♥', 226, 146)
  })
  const mapFrame = moving(group(consoleTable, 0, 0, 0, 0, 'date'))
  walls.push({ g: mapFrame, axis: 'x', x: 2.35, z: -3.63, side: -1 })
  picture(mapFrame, 0, 2.142, -0.139, 1.778, 1.346, chart)
  bouquet(consoleTable, 0.096, 1.141, 0.053, 0.945)
  const lantern = group(consoleTable, -0.507, 1.149, 0.033, 0, 'calendar')
  cyl(lantern, 0, 0.083, 0, 0.166, 0.166, ash)
  ball(lantern, 0, 0.285, 0, 0.137, 0.199, 0.137, lit)
  light(lantern, 0, 0.365, 0.122, 0xffac52, 1.364, 2.6)
  for (let i = 0; i < 3; i++) {
    cyl(consoleTable, 0.385 + i * 0.138, 1.387, 0, 0.031, 0.491, ivory)
    cyl(consoleTable, 0.385 + i * 0.138, 1.229, 0, 0.052, 0.18, ash)
  }
  const mirror = moving(group(p, 0.114, 1.481, -2.324))
  walls.push({ g: mirror, axis: 'x', x: 0, z: -2.324, side: 1 })
  box(mirror, 0, 0, 0, 0.063, 2.317, 1.228, 0xacc7c6, 0.023)
  const back = group(p, 3.126, 0, -2.511)
  for (let j = 0; j < 2; j++) box(back, 0, 0.143 + j * 0.285, 0.26, 1.438, 0.045, 0.528, ash)
  for (let i = -1; i < 2; i++) {
    for (const s of [-1, 1])
      ball(back, i * 0.379 + s * 0.081, 0.235, 0.284, 0.078, 0.073, 0.193, i ? ivory : ink)
    box(back, i * 0.39, 1.421, 0.228, 0.416, 1.212, 0.343, [ink, pine, walnut][i + 1], 0.13)
    ball(back, i * 0.39, 2.035, 0.13, 0.073, 0.066, 0.071, brass)
  }
  for (let i = 0; i < 4; i++) box(p, 3.568, 0.201 + i * 0.648, -4.25, 0.693, 0.069, 2.865, milk)
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 3; i++)
      box(
        p,
        3.554,
        0.5 + j * 0.648,
        -5.24 + i * 0.931,
        0.622,
        0.497,
        0.817,
        [sage, ivory, honey][(j + i) % 3],
        0.068,
      )
  const cal = moving(group(p, 3.857, 1.87, -0.419, -pi / 2, 'calendar'))
  walls.push({ g: cal, axis: 'x', x: 4, z: -0.419, side: -1 })
  cal.scale.setScalar(0.451)
  box(cal, 0, 0, 0, 1.37, 1.48, 0.078, walnut, 0.037)
  const paper = pattern('#fff5dc', (c, n) => {
    c.fillStyle = '#cb6652'
    c.fillRect(0, 0, n, 108)
    c.fillStyle = 'white'
    c.font = 'bold 56px Georgia'
    c.textAlign = 'center'
    c.fillText(new Date().toLocaleString('de', { month: 'long' }), 256, 74)
    c.fillStyle = '#354f46'
    c.font = 'bold 270px Georgia'
    c.fillText(new Date().getDate(), 256, 366)
    c.font = '52px Georgia'
    c.fillText('♥', 256, 462)
  })
  box(cal, 0, 0, 0.045, 1.29, 1.39, 0.02, paper)
  for (const s of [-1, 1]) ring(cal, s * 0.41, 0.704, 0.025, 0.095, 0.023, gold).rotation.y = pi / 2
}
function laundry(p) {
  const machine = group(p, 5.594, 0, 0.831, -pi / 2, 'secret')
  box(machine, 0, 0.674, 0, 1.086, 1.316, 1.112, milk, 0.079)
  cyl(machine, 0, 0.599, 0.57, 0.404, 0.098, ash).rotation.x = pi / 2
  ring(machine, 0, 0.599, 0.624, 0.37, 0.056, ivory).rotation.x = 0
  ball(machine, 0, 0.599, 0.627, 0.294, 0.294, 0.054, 0x577580)
  box(machine, 0, 1.137, 0.566, 0.478, 0.176, 0.022, ink)
  cyl(machine, 0, 1.568, 0, 0.412, 0.448, sage, 0.503, 12)
  for (let i = 0; i < 3; i++)
    ring(machine, 0, 1.77 + i * 0.062, 0, 0.51, 0.039, i === 1 ? rust : milk)
  const shelf = group(p, 4.163, 0, 2.239, pi)
  for (let i = 0; i < 4; i++) box(shelf, 0, 0.181 + i * 0.673, 0, 2.469, 0.056, 0.644, ink)
  for (const x of [-1.183, 1.183])
    for (const z of [-0.282, 0.282]) box(shelf, x, 1.168, z, 0.057, 2.318, 0.057, ink)
  for (let i = -1; i <= 1; i++) {
    box(shelf, i * 0.779, 0.458, 0, 0.717, 0.472, 0.567, oak, 0.049)
    box(shelf, i * 0.779, 1.115, 0, 0.717, 0.472, 0.567, 0x839593, 0.037)
  }
  for (let i = 0; i < 8; i++) {
    const x = -1.071 + i * 0.284
    cyl(shelf, x, 1.766, 0, 0.11, 0.41, [sage, rust, gold, pine][i % 4])
    cyl(shelf, x, 1.994, 0, 0.047, 0.142, cream)
  }
  const ladder = group(p, 5.874, 0, 1.778, pi / 2)
  ladder.rotation.x = 0.14
  for (const x of [-0.284, 0.284]) cyl(ladder, x, 1, 0, 0.038, 2, ash)
  for (let i = 0; i < 5; i++) box(ladder, 0, 0.286 + i * 0.358, 0, 0.555, 0.057, 0.128, ash)
}
function terrace() {
  const p = group(scene, 0, 0, 0, 0, 7)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 4; j++)
      box(
        p,
        -5.5 + i,
        -0.041,
        8.231 + 0.859 * j,
        0.992,
        0.125,
        0.849,
        (i + j) % 2 ? 0xb7ac9f : 0xc2b7ab,
        0.028,
      )
  for (const x of [-5.62, 1.621]) {
    box(p, x, 1.579, 10.761, 0.237, 3.18, 0.237, milk, 0.033)
    for (let i = 0; i < 15; i++)
      ball(
        p,
        x + 0.166 * sin(i),
        0.361 + i * 0.173,
        10.761 + 0.166 * cos(i),
        0.124,
        0.082,
        0.095,
        i % 3 ? sage : rose,
      )
  }
  const planter = group(p, -5.348, 0, 9.295, 0, 7)
  for (const s of [-1, 1])
    for (const a of [-1, 1]) box(planter, s * 0.412, 0.602, a * 0.972, 0.091, 1.192, 0.091, oak)
  for (let i = 0; i < 3; i++)
    box(planter, 0, 0.842 + i * 0.196, 0, 0.972, 0.19, 2.136, honey, 0.026)
  box(planter, 0, 1.338, 0, 0.863, 0.025, 2.017, walnut)
  for (let i = 0; i < 6; i++)
    plant(planter, i % 2 ? 0.185 : -0.174, -0.838 + i * 0.322, 0.432, 1.249, oak)
  const seat = group(p, 1.117, 0, 9.43, pi / 2, 7)
  chair(seat, 0, 0, 0, ivory)
  table(p, 1.05, 10.24, 0.717, 0.584, 0.638)
  cup(p, 1.05, 0.64, 10.223)
  for (const s of [-1, 1]) ball(p, -1.68 + s * 0.149, 0.09, 8.261, 0.12, 0.064, 0.239, 0x8eabc0)
  // A festoon of tiny lights between the terrace posts.
  for (let i = 0; i <= 22; i++) {
    const h = 3.102 - 0.464 * sin((i * pi) / 22),
      x = -5.62 + (7.241 * i) / 22
    if (i)
      rod(
        p,
        [x - 7.241 / 22, 3.102 - 0.464 * sin(((i - 1) * pi) / 22), 10.761],
        [x, h, 10.761],
        0.014,
        pine,
      )
    if (i % 2 === 1) ball(p, x, h - 0.049, 10.761, 0.065, 0.09, 0.065, lit)
  }
}
export function build(options) {
  design = options
  shell()
  const parts = [
    [1, -6, 0, 2, 7.8, wood, salon],
    [0, 2, 2.7, 6.3, 7.8, tile, kitchen],
    [2, -6, -6, 0, 0, wood, bedroom],
    [5, 0, -6, 4, 0, wood, hall],
    [6, 0, -10, 4, -6, tile, bathroom],
    [8, 2, 0, 6.3, 2.7, wood, laundry],
  ]
  for (const [id, x, z, x2, z2, surface, furnish] of parts)
    furnish(chunk(id, x, z, x2, z2, surface))
  chunk(6, 0, -11, 3.4, -10, tile)
  terrace()
}
