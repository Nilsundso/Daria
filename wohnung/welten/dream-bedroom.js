import * as T from 'three'
import { ball, box, canvas, cyl, group, ivory, milk, ring, rod, shadow, walnut } from '../model.js'
import { heart, lamp, pattern } from '../decor.js'
import { surface, sweep } from './sculpt.js'

const { PI, sin, cos, abs, exp } = Math
const brass = 0xc89252, gold = 0xf2c880, teal = 0x215454, dark = 0x183f44
const sides = [-1, 1]
const bell = (v) => exp(-v * v)

// This panel belongs to the wall, so it is cut away with it. Both botanical
// studies leave the original, selectable family photograph in the middle.
export function bedroomWall(wall) {
  const panel = group(wall, -0.18, 2.013, -0.106, PI)
  box(panel, 0, 0, 0, 5.57, 1.858, 0.015, 0x50817a)
  for (const s of sides) {
    for (const x of [1.73, 1.79, 2.59, 2.65])
      box(panel, x * s, 0, 0.012, 0.018, 1.851, 0.008, 0xe7be82)
    box(panel, 1.118 * s, 0.31, 0.027, 0.55, 0.65, 0.031, brass, 0.012)
    box(panel, 1.118 * s, 0.31, 0.045, 0.516, 0.612, 0.008, milk)
    const print = group(panel, 1.118 * s, 0.059, 0.051)
    ball(print, 0.072 * s, 0.384, 0, 0.124, 0.124, 0.005, s > 0 ? 0xd7805e : 0xe6b14f)
    rod(print, [-s * 0.09, 0, 0.006], [s * 0.07, 0.399, 0.006], 0.006, dark)
    for (let j = 0; j < 5; j++) {
      const dir = j % 2 ? s : -s
      ball(print, s * (-0.065 + j * 0.026) + dir * 0.058, 0.096 + j * 0.063,
        0.009, 0.033, 0.089, 0.009, j % 2 ? 0x759c80 : teal).rotation.z = -dir * 0.92
    }
  }
}

function headboard(bed) {
  box(bed, 0, 0.95, -1.567, 3.13, 1.772, 0.192, dark, 0.09)
  box(bed, 0, 1.32, -1.466, 3.055, 0.983, 0.045, brass, 0.022)
  const upholstery = new T.Color(0x397476)
  // Two intersecting rows of seams dip towards the covered buttons.
  surface(bed, 108, 36, (u, v) => {
    const a = u * 9, b = v * 3
    const seam = abs(sin(PI * (a + b)) * sin(PI * (a - b)))
    const tuft = bell(4 * sin(PI * (a + b))) * bell(4 * sin(PI * (a - b)))
    const edge = Math.min(1, u * 57, (1 - u) * 57, v * 18, (1 - v) * 18)
    const z = -1.434 + edge * (0.046 + 0.043 * Math.sqrt(seam) - 0.03 * tuft)
    return [(u - 0.5) * 2.986, 0.884 + v * 0.889, z,
      upholstery.clone().multiplyScalar(0.65 + 0.42 * Math.sqrt(seam) - 0.28 * tuft)]
  })
  for (let j = 1; j <= 5; j++) {
    for (let i = j % 2 ? 1 : 2; i < 18; i += 2)
      ball(bed, (i - 9) * 2.986 / 18, 0.884 + j * 0.889 / 6, -1.401, 0.023, 0.023, 0.023, gold)
  }
}

// The pillow follows the existing read, sleep and cuddle poses. Both faces
// meet at a soft, raised welt instead of a hard rectangular edge.
export function cushion(pillow, side) {
  const body = new T.Color(side > 0 ? 0x337674 : 0x417e7c)
  const shape = (a, v) => {
    const soft = (x) => Math.sign(x) * abs(x) ** 0.56
    const r = sin(v * PI)
    const pinch = 1 - 0.066 * cos(4 * a) * r ** 4
    return [0.441 * soft(cos(a)) * r * pinch,
      -0.187 * cos(v * PI) * (1 - 0.18 * bell(r / 0.41)),
      0.26 * soft(sin(a)) * r * pinch]
  }
  surface(pillow, 48, 16, (u, v) => {
    const a = 2 * PI * u
    const [x, y, z] = shape(a, v)
    const tone = 0.98 + (0.08 * cos(11 * a) + 0.06 * sin(7 * a)) * bell((v - 0.5) / 0.16)
    return [x, y, z, body.clone().multiplyScalar(tone)]
  }, true, true)
  const piping = Array.from({ length: 49 }, (_, i) => shape(i * PI / 24, 0.5))
  sweep(pillow, piping, () => 0.011, gold, { rows: 48, slices: 5 })
}

function linen(bed, cotton) {
  box(bed, 0, 0.968, 0.392, 3.075, 0.41, 2.426, cotton, 0.185)
  const base = new T.Color(0xffedcd)
  surface(bed, 72, 42, (u, v) => {
    const x = (u - 0.5) * 3.074
    const z = -0.651 + v * 1.94
    const fall = Math.max(0, (abs(x) - 1.33) / 0.207) ** 2
    const fold = sin(27 * x + 0.9 * sin(8 * z))
    const seam = bell(6 * sin(6 * PI * u)) + bell(6 * sin(5 * PI * v))
    const tuck = 0.055 * T.MathUtils.smoothstep(z, 0.81, 1.15)
    const y = 1.237 - tuck - 0.145 * fall - 0.014 * seam + 0.008 * fold + 0.013 * cos(13 * x - z)
    return [x, y, z, base.clone().multiplyScalar(1 - 0.12 * seam + 0.018 * fold)]
  }, false, true)
  box(bed, 0, 1.154, -0.55, 3.04, 0.239, 0.445, cotton, 0.112)
  sweep(bed, [[-1.42, 1.252, -0.369], [0, 1.252, -0.369], [1.42, 1.252, -0.369]],
    () => 0.011, brass)
}

function throwBlanket(bed) {
  // A single continuous surface follows the bend at the foot of the bed.
  // Its top stays below the animated covers and the album when the bed is in use.
  const coral = new T.Color(0xb35240), pale = new T.Color(0xffdca4), edge = new T.Color(0x803635)
  const position = (u, v) => {
    const x = (u - 0.5) * 2.984
    const t = Math.max(0, Math.min(1, (v - 0.5) * 6)) * PI / 2
    const wave = 0.015 * sin(48 * u + 2.4 * v) + 0.008 * sin(93 * u - 3 * v)
    const radius = 0.211 + wave
    const y = 1.063 + radius * cos(t) - Math.max(0, v - 2 / 3) * 1.51
    const z = 0.808 + Math.min(v, 0.5) * 1.412 + radius * sin(t) + 0.009 * cos(38 * u)
    return [x, y, z]
  }
  surface(bed, 96, 42, (u, v) => {
    const rim = Math.round(Math.min(u, 1 - u) * 96)
    const stripe = [2, 5, 6, 8].includes(rim) || [2, 4, 37, 39].includes(Math.round(v * 42))
    const color = stripe ? pale : rim === 0 || rim === 9 ? edge : coral
    const weave = 0.93 + 0.06 * sin(u * 29 * PI + v) + 0.025 * cos(v * PI * 42)
    return [...position(u, v), color.clone().multiplyScalar(weave)]
  }, false, true)
  for (let i = 0; i < 36; i++) {
    const [x, y, z] = position((i + 0.5) / 36, 1)
    rod(bed, [x, y, z], [x + 0.016 * sin(i), y - 0.085 - 0.012 * cos(i), z + 0.006], 0.013, ivory)
  }
}

const bedsideLamp = {
  source: 0.495,
  day: 0.64,
  boost: 2.82,
  draw(g, shade) {
    cyl(g, 0, 0.023, 0, 0.149, 0.041, brass, 0.137)
    cyl(g, 0, 0.053, 0, 0.128, 0.024, dark)
    cyl(g, 0, 0.32, 0, 0.023, 0.54, brass)
    ball(g, 0, 0.2, 0, 0.112, 0.153, 0.112, teal)
    for (const y of [0.087, 0.309]) ring(g, 0, y, 0, 0.077, 0.012, gold)
    shade.map = canvas((c, n) => {
      const grad = c.createLinearGradient(0, 0, 0, n)
      grad.addColorStop(0, '#d7bfac')
      grad.addColorStop(0.42, '#fffdf8')
      grad.addColorStop(1, '#f7d29a')
      c.fillStyle = grad
      c.fillRect(0, 0, n, n)
      for (let x = 0; x < n; x += 8) {
        c.fillStyle = '#7a443827'
        c.fillRect(x, 0, 3, n)
      }
    })
    cyl(g, 0, 0.61, 0, 0.256, 0.366, shade, 0.183, 32)
    ring(g, 0, 0.432, 0, 0.256, 0.011, brass)
    ring(g, 0, 0.794, 0, 0.183, 0.01, brass)
    ball(g, 0, 0.804, 0, 0.031, 0.022, 0.031, brass)
  },
}

function bedside(bed, side, portrait) {
  const g = group(bed, side * 2.013, 0, -1.09)
  shadow(g, 0, 0, 1.23, 1.11, 0.063)
  for (const x of sides)
    for (const z of sides)
      cyl(g, 0.318 * x, 0.122, 0.268 * z, 0.029, 0.233, brass, 0.046)
  box(g, 0, 0.42, 0, 0.746, 0.457, 0.659, walnut, 0.038)
  for (const y of [0.322, 0.526]) {
    box(g, 0, y, 0.329, 0.701, 0.189, 0.061, 0xe7bb8b, 0.024)
    cyl(g, 0, y, 0.376, 0.036, 0.039, brass).rotation.x = PI / 2
  }
  box(g, 0, 0.651, 0, 0.767, 0.029, 0.684, brass, 0.013)
  box(g, 0, 0.681, 0, 0.774, 0.055, 0.685, ivory, 0.018)
  shadow(g, 0.157 * side, 0.04, 0.505, 0.45, 0.711)
  lamp(g, 0.157 * side, 0.04, 0.71, false, bedsideLamp)
  portrait(group(bed, 0, 0, -1.52), 1.817 * side, 0.979, 0.397, 0.486, side > 0 ? '2.jpg' : '4.jpg')
  const book = group(g, -0.164 * side, 0.718, 0.119, side * 0.2, 'date')
  for (const [i, cover] of [teal, 0xb45a45].entries()) {
    const y = 0.027 + 0.056 * i
    box(book, 0, y, 0, 0.226, 0.053, 0.288, cover, 0.011)
    box(book, 0.013, y, 0.005, 0.206, 0.034, 0.286, milk)
  }
}

export function bedFrame(bed, portrait, fabric) {
  // The footprint, writing desk, camera anchor and mattress height are shared
  // with the existing placement, animation and pathfinding code.
  const cotton = fabric(0xffefd7)
  const rug = pattern('#dfb885', (c, n) => {
    for (const [index, color] of ['#f7ddab', '#ab694b', '#fcdda7', '#427674', '#f8dbaf'].entries()) {
      c.strokeStyle = color
      c.lineWidth = index === 3 ? 9 : 4
      const x = 7 + 7 * index
      c.strokeRect(x, x, n - 2 * x, n - 2 * x)
    }
    for (let i = 0; i < 10; i++) {
      for (const x of [62, n - 62]) {
        c.save()
        c.translate(x, 59 + 44 * i)
        c.rotate(PI / 4)
        c.fillStyle = i % 2 ? '#f3d9aa' : '#bc8456'
        c.fillRect(-10, -10, 20, 20)
        c.restore()
      }
    }
  })
  box(bed, 0, 0.024, 0.08, 4.532, 0.034, 3.421, rug, 0.016)
  shadow(bed, 0, 0, 4.768, 4.412, 0.043)
  box(bed, 0, 0.281, 0, 2.773, 0.522, 3.065, walnut, 0.072)
  box(bed, 0, 0.268, 0, 3.044, 0.049, 3.231, brass, 0.023)
  box(bed, 0, 0.47, 0, 3.05, 0.375, 3.236, teal, 0.066)
  box(bed, 0, 0.746, 0, 2.954, 0.394, 3.07, ivory, 0.148)
  headboard(bed)
  for (const s of sides) {
    box(bed, 0.705 * s, 1.04, -1, 1.352, 0.351, 0.819, cotton, 0.174).rotation.x = 0.184
    bedside(bed, s, portrait)
  }
  linen(bed, cotton)
  throwBlanket(bed)
}

// The book and envelope keep their own parent actions while the bed is
// occupied. Shadow planes have no depth writes and cannot intercept a tap.
export function keepsakes(album, note) {
  shadow(album, 0.015, 0.012, 1.014, 1.173, -0.013)
  const binding = pattern('#225153', (c, n) => {
    c.strokeStyle = '#eabc77'
    c.lineWidth = 6
    c.strokeRect(17, 15, n - 34, n - 30)
    c.lineWidth = 2
    c.strokeRect(30, 29, n - 60, n - 58)
    c.fillStyle = '#ffe5ae'
    c.textAlign = 'center'
    c.font = 'bold 101px serif'
    c.fillText('Fotos', n / 2, 392)
    for (const x of [75, n - 75]) {
      c.beginPath()
      c.arc(x, 162, 12, 0, PI * 2)
      c.fill()
    }
  })
  box(album, 0, 0, 0, 0.704, 0.046, 0.756, teal, 0.019)
  box(album, 0.012, 0.053, 0, 0.662, 0.073, 0.711, milk, 0.012)
  box(album, 0, 0.103, 0, 0.71, 0.039, 0.762, teal, 0.016)
  box(album, 0.023, 0.124, 0, 0.608, 0.009, 0.706, binding)
  box(album, -0.322, 0.058, 0, 0.075, 0.152, 0.762, dark, 0.033)
  for (const z of [-0.304, -0.268, 0.268, 0.304])
    box(album, -0.322, 0.06, z, 0.077, 0.156, 0.017, gold, 0.008)
  heart(album, 0.024, 0.148, -0.116, 0.102, 'album').rotation.x = -PI / 2
  box(album, 0.194, 0.052, 0.398, 0.07, 0.018, 0.159, 0xb33f32)
  shadow(note, 0, 0.013, 0.942, 0.764, -0.042)
  box(note, 0, -0.031, 0, 0.641, 0.038, 0.446, 0xd89562, 0.014)
  const envelope = pattern('#fff0cb', (c, n) => {
    c.strokeStyle = '#bf7446'
    c.lineWidth = 6
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(n / 2, 256)
    c.lineTo(n, 0)
    c.moveTo(0, n)
    c.lineTo(133, 186)
    c.moveTo(n, n)
    c.lineTo(n - 133, 186)
    c.stroke()
    c.font = 'bold 92px sans-serif'
    c.textAlign = 'center'
    c.fillStyle = '#7b3b32'
    c.fillText('18. AUG', n / 2, 435)
  })
  box(note, 0, -0.009, 0, 0.62, 0.017, 0.432, envelope)
  cyl(note, 0, 0.008, -0.032, 0.098, 0.019, brass)
  heart(note, 0, 0.032, -0.034, 0.072, 'anniversary').rotation.x = -PI / 2
}
