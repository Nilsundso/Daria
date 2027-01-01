import * as T from 'three'
import {
  box,
  ball,
  cyl,
  rod,
  ring,
  shadow,
  group,
  canvas,
  scene,
  rooms,
  walls,
  milk,
  gold,
  pine,
  walnut,
  ivory,
  state,
  moving,
  glow,
} from '../model.js'
import { plant, cup, picture, pattern } from '../decor.js'
import { local } from './save.js'
import { quilt } from './quilt.js'
import { mediaUnit, turntable } from './dream-lounge.js'
import { readingChair, coffeeTable } from './reading.js'
import { dreamKitchen } from './dream-kitchen.js'
import { furnish } from './furnish.js'

const brass = 0xcb9957,
  inlay = 0xf2ce93,
  jade = 0x275f5d,
  linen = 0xe6bb83,
  cherry = 0xac513e
const tau = 2 * Math.PI
function parquet() {
  const map = canvas((c, n) => {
    c.fillStyle = '#755240'
    c.fillRect(0, 0, n, n)
    for (let i = 0; i < 24; i++) {
      const y = (i * n) / 24
      for (let j = -1; j < 5; j++) {
        const x = ((j + (i % 3) * 0.333) * n) / 4
        c.fillStyle = ['#cf9b6b', '#d8a576', '#dda978', '#dba375', '#e4b487'][
          Math.abs(3 * j + 7 * i) % 5
        ]
        c.fillRect(x + 0.8, y + 0.7, n / 4 - 1.6, n / 24 - 1.4)
        for (let l = 0; l < 24; l++) {
          c.beginPath()
          const k = l * 1.6
          for (let a = 1; a < 256; a += 5)
            c.lineTo(x + a, y + 2 + k + Math.sin(0.034 * a + i + l * 0.2) * 1.3)
          c.strokeStyle = l % 2 ? '#773e231b' : '#ffe6b72b'
          c.stroke()
        }
      }
    }
  }, 1024)
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.0018, roughness: 0.72 })
}
function fabric(color) {
  const map = canvas((c, n) => {
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, n, n)
    for (let i = 0; i < n; i += 3) {
      c.fillStyle = i % 2 ? '#633b291c' : '#2e344425'
      c.fillRect(i, 0, 1, n)
      c.fillRect(0, i, n, 1)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(2, 2)
  return new T.MeshStandardMaterial({ color, map, roughness: 0.92, bumpMap: map, bumpScale: 0.001 })
}
function porcelain() {
  return pattern('#f6e8cd', (c, n) => {
    for (let x = 0; x <= n; x += 64)
      for (let y = 0; y <= n; y += 64) {
        c.strokeStyle = '#bdab98'
        c.strokeRect(x, y, 64, 64)
        c.save()
        c.translate(x, y)
        c.rotate(Math.PI / 4)
        c.fillStyle = '#527b71'
        c.fillRect(-7, -7, 14, 14)
        c.restore()
        for (let k = 0; k < 4; k++) {
          c.beginPath()
          c.arc(x + 32, y + 32, 8, k * 1.57, k * 1.57 + 1.1)
          c.stroke()
        }
      }
  })
}
function medallion() {
  return pattern('#bd5743', (c, n) => {
    c.translate(n / 2, n / 2)
    for (let i = 0; i < 7; i++) {
      c.lineWidth = i % 2 ? 7 : 2
      c.strokeStyle = i % 2 ? '#edad64' : '#ffe5ac'
      c.strokeRect(-250 + i * 5, -250 + i * 5, 500 - 10 * i, 500 - 10 * i)
    }
    for (let x = -3; x <= 3; x++)
      for (let y = -3; y <= 3; y++) {
        c.save()
        c.translate(x * 58, y * 58)
        c.rotate(Math.PI / 4)
        c.fillStyle = (x + y) % 2 ? '#733746' : '#224855'
        c.fillRect(-17, -17, 34, 34)
        c.fillStyle = '#f9c473'
        c.fillRect(-8, -8, 16, 16)
        c.restore()
      }
    c.scale(1, 0.7)
    c.rotate(Math.PI / 4)
    for (const [j, color] of [
      '#ffda88',
      '#994451',
      '#204e54',
      '#eb9d54',
      '#fff1cd',
      '#a83c37',
    ].entries()) {
      const d = 108 - j * 16
      c.fillStyle = color
      c.fillRect(-d, -d, 2 * d, 2 * d)
    }
  })
}
export function createDream() {
  const boards = parquet(),
    tile = porcelain(),
    woven = fabric(jade),
    blanket = fabric(0xc15f47)
  const plaster = new T.MeshStandardMaterial({ color: 0x326060, roughness: 0.95 })
  plaster.userData.live = true
  function finishes() {
    boards.color.set([0xffffff, 0xbc967b, 0xffd7a4, 0xb6bacb][local.floor])
    plaster.color.set([0x326060, 0xa15743, 0x41456b, 0x698452][local.wallpaper])
    state.shadows = true
  }
  finishes()
  const fixtures = new Map()
  function movable(kind, g) {
    moving(g)
    fixtures.set(kind, {
      g,
      parent: g.parent,
      home: {
        kind,
        x: g.position.x,
        z: g.position.z,
        rot: Math.round(g.rotation.y / (Math.PI / 2)),
      },
    })
  }
  const kitchen = dreamKitchen()
  const design = {
    movable,
    kitchen,
    mediaUnit,
    coffeeTable,
    readingChair: (seat, grain) => readingChair(seat, fabric(0xd58a4c), grain),
    deck(g) {
      mode.attachPlayer = turntable(g)
    },
    floor: (id) => ([0, 6].includes(id) ? tile : boards),
    wall(g, axis, line, from, to, openings, inside) {
      if (openings.length || to - from < 1.6) return
      kitchen.wall(g, axis, line, from, to)
      const w = to - from
      const tint =
        (axis === 'x' && line === -6) || (axis === 'z' && line === -6) ? plaster : 0xe6c8a9
      for (const s of [-1, 1]) {
        box(g, 0, 1.58, s * 0.092, w, 3.01, 0.012, tint)
        for (const y of [0.23, 0.96, 2.98]) box(g, 0, y, s * 0.117, w, 0.047, 0.046, ivory)
        const n = Math.max(2, Math.round(w / 0.75))
        for (let i = 1; i < n; i++)
          box(g, -w / 2 + (i * w) / n, 0.59, s * 0.12, 0.028, 0.7, 0.036, ivory)
        if (inside) box(g, 0, 1.035, s * 0.109, w, 0.015, 0.037, brass)
      }
      if (axis === 'x' && line === -6 && from === 0) {
        for (let i = 0; i < 37; i++)
          box(
            g,
            0.24 + i * 0.091,
            1.628,
            0.134,
            0.043,
            2.83,
            0.065,
            i % 4 ? walnut : 0x9d6947,
            0.008,
          )
        box(g, 1.92, 1.78, 0.175, 2.77, 1.722, 0.065, glow(0xfac77b), 0.028)
        box(g, 1.92, 1.78, 0.218, 2.72, 1.658, 0.05, jade, 0.022)
      }
    },
    sofa(g) {
      movable(12, g)
      shadow(g, 0, 0, 4.84, 2.49, 0.044)
      box(g, 0, 0.248, 0, 3.8, 0.18, 1.235, walnut, 0.06)
      box(g, 0, 0.33, 0, 3.82, 0.028, 1.24, brass, 0.012)
      for (const s of [-1, 1])
        for (const a of [-1, 1]) cyl(g, s * 1.64, 0.088, 0.48 * a, 0.053, 0.18, brass, 0.079)
      box(g, 0, 0.424, 0, 3.88, 0.289, 1.37, woven, 0.115)
      for (let i = -1; i <= 1; i++) {
        box(g, i * 1.093, 0.695, -0.157, 1.08, 0.285, 1.076, woven, 0.14)
        box(g, i * 1.093, 1.145, 0.393, 1.095, 1.086, 0.362, woven, 0.177).rotation.x = 0.104
        for (let j = -2; j <= 2; j++)
          box(
            g,
            i * 1.093 + j * 0.191,
            1.21,
            0.56,
            0.18,
            0.98,
            0.21,
            woven,
            0.089,
          ).rotation.x = 0.09
        for (const j of [-0.26, 0.26])
          ball(g, i * 1.093 + j, 1.278, 0.202, 0.028, 0.028, 0.016, brass)
        box(g, i * 1.093, 0.716, -0.693, 1.017, 0.014, 0.013, 0x98b1a0)
      }
      for (const s of [-1, 1]) {
        box(g, s * 1.78, 0.773, 0, 0.344, 0.89, 1.39, woven, 0.158)
        const pillow = group(g, s * 1.21, 1.102, -0.019, s * 0.32)
        pillow.rotation.z = s * 0.197
        box(pillow, 0, 0, 0, 0.651, 0.646, 0.307, s > 0 ? blanket : linen, 0.153)
        box(pillow, 0, 0, -0.157, 0.279, 0.279, 0.019, ivory, 0.009).rotation.z = 0.785
        box(pillow, 0, 0, -0.17, 0.179, 0.179, 0.018, s > 0 ? cherry : jade).rotation.z = 0.785
      }
      for (let i = 0; i < 10; i++) {
        const x = -1.52 + i * 0.075
        box(g, x, 0.863, -0.306, 0.083, 0.061, 0.814, i % 4 ? blanket : ivory, 0.024)
        box(g, x, 0.601, -0.721, 0.082, 0.55, 0.068, i % 4 ? blanket : ivory, 0.026)
        for (const a of [-1, 1])
          rod(g, [x + a * 0.019, 0.33, -0.722], [x + a * 0.024, 0.245, -0.738], 0.008, ivory)
      }
    },
    bedding(g) {
      movable(14, g)
      rooms[2].quilts = [quilt(g, 1), quilt(g, -1)]
      for (let j = -6; j <= 6; j++) {
        box(g, j * 0.222, 1.25, 1.078, 0.237, 0.103, 0.89, j % 5 ? blanket : ivory, 0.048)
        box(g, j * 0.222, 0.94, 1.532, 0.231, 0.659, 0.073, j % 5 ? blanket : ivory, 0.039)
      }
      rooms[2].pillows = [1, -1].map((s) => {
        const pillow = moving(group(g, s * 0.678, 1.25, -0.927))
        box(pillow, 0, 0, 0, 0.823, 0.377, 0.495, woven, 0.166)
        pillow.rotation.x = 0.174
        return (u, key) => {
          const close = key === 'cuddle' ? u : 0
          const upright = key === 'bedRead' ? u : 0
          pillow.position.set(s * (0.678 - 0.34 * close), 1.25 + 0.226 * u, -0.927 + 0.24 * u + 0.166 * upright)
          pillow.rotation.x = 0.174 - 0.71 * u - 0.481 * upright
          pillow.scale.x = 1 - 0.19 * close
        }
      })
    },
  }
  function build() {
    const room = rooms[1].furniture
    // The pair by the aisle is cleared for real meals. Keep the woven
    // chargers in place and the cups on the far side of the serving path.
    const empty = (mode.emptySettings = moving(group(room)))
    empty.name = 'Leere Gedecke'
    box(room, -4, 0.06, 2.24, 2.57, 0.026, 3.7, medallion())
    for (const s of [-1, 1]) {
      const x = 0.723 + s * 0.54
      for (const z of [5.53, 6.15]) {
        const plates = s === -1 ? empty : room
        cyl(room, x, 0.989, z, 0.203, 0.052, jade)
        ring(room, x, 1.015, z, 0.188, 0.003, gold)
        cyl(plates, x, 1.025, z, 0.173, 0.02, milk)
        ring(plates, x, 1.036, z, 0.136, 0.009, gold)
        rod(room, [x + 0.235, 0.996, z - 0.107], [x + 0.235, 0.996, z + 0.12], 0.013, ivory)
        cup(room, x + (s === -1 ? 0.332 : -0.304), 0.963, z + (z < 5.8 ? -0.062 : 0.062))
      }
    }
    const food = moving(group(rooms[0].furniture, 5.69, 1.147, 5.37, 0, 'cooking'))
    mode.pot = food
    cyl(food, 0, 0.14, 0, 0.206, 0.28, cherry, 0.25)
    for (const s of [-1, 1]) box(food, s * 0.29, 0.201, 0, 0.14, 0.037, 0.083, walnut, 0.017)
    cyl(food, 0, 0.295, 0, 0.251, 0.049, ivory, 0.215)
    ball(food, 0, 0.353, 0, 0.056, 0.046, 0.054, walnut)
    for (let j = 0; j < 4; j++) {
      const puff = ball(
        food,
        0.088 * Math.sin(j),
        0.489,
        0.083 * Math.cos(j),
        0.04,
        0.074,
        0.04,
        new T.MeshBasicMaterial({
          transparent: true,
          opacity: 0.2,
          color: 0xfff0ce,
          depthWrite: false,
        }),
      )
      moving(puff, (t) => {
        const f = (t * 0.55 + j / 4) % 1
        puff.position.y = 0.35 + f * 0.79
        puff.material.opacity = 0.26 * (1 - f)
      })
    }
    for (let j = 0; j < 3; j++)
      plant(room, -1.03 - j * 0.397, 7.36, 0.41 + 0.16 * j, 0, j === 1 ? ivory : cherry)
    // Keep the pergola in a separate draw so its beams don't mask the
    // characters when the user looks across the terrace into the kitchen.
    const p = moving(group(scene, 0, 0, 0, 0, 7))
    p.name = 'Terrassendach'
    rooms[7].canopy = p
    for (const s of [-1, 1]) {
      const x = s > 0 ? 1.62 : -5.62
      box(p, x, 3.18, 9.24, 0.15, 0.17, 3.34, walnut, 0.034)
      for (let i = 0; i < 12; i++) {
        const a = i / 11
        rod(
          p,
          [x, 3.15, 7.81 + a * 2.85],
          [x + s * 0.21, 2.73 - 0.282 * Math.cos(i), 7.81 + a * 2.85],
          0.027,
          pine,
        )
        for (let j = 0; j < 4; j++)
          ball(
            p,
            x + s * 0.16,
            3.12 - j * 0.126,
            7.69 + a * 2.85,
            0.108,
            0.103,
            0.132,
            (i + j) % 3 ? pine : 0x78a645,
          )
      }
    }
    for (let j = 0; j < 12; j++)
      box(p, -5.64 + j * 0.657, 3.31, 9.37, 0.078, 0.099, 3.07, 0x9c6c47, 0.018)
    // Art on the wall facing the lounge.
    const art = pattern('#ffdeb1', (c, n) => {
      c.fillStyle = '#d06047'
      c.beginPath()
      c.arc(229, 212, 139, 0, tau)
      c.fill()
      for (let j = 0; j < 6; j++) {
        c.fillStyle = ['#fab561', '#ce7147', '#976265', '#456367', '#335256', '#243450'][j]
        c.beginPath()
        c.moveTo(0, n)
        for (let i = 0; i <= n; i++) c.lineTo(i, 270 + j * 37 + Math.cos(i / 63 + j) * 28)
        c.lineTo(n, n)
        c.fill()
      }
    })
    for (const { g, axis, z, x } of walls) {
      if (axis === 'z' && z === 0 && x === -3) picture(g, 0, 2.03, 0.187, 1.63, 1.39, art)
    }
  }
  const mode = {
    design,
    build,
    mount(ctx) {
      furnish(ctx, finishes, fixtures)
    },
  }
  return mode
}
