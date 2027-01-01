import * as T from 'three'
import { ball, box, canvas, cyl, group, ring, rod, vessel } from '../model.js'
import { heart, plant } from '../decor.js'

const { PI, sin, cos } = Math
const juniper = 0x456b65,
  celadon = 0x72958a,
  edge = 0x80a397,
  shadow = 0x304c49
const porcelain = 0xf5ebd8,
  clay = 0xce633f,
  oak = 0xb57b4e,
  petrol = 0x243b46
function finish(color, roughness, metalness = 0) {
  const mat = new T.MeshStandardMaterial({ color, roughness, metalness })
  // Preserve roughness when the room is batched. One draw per finish, not per handle.
  mat.userData.live = true
  return mat
}
function worktop() {
  const map = canvas((c, n) => {
    c.fillStyle = '#efe6d5'
    c.fillRect(0, 0, n, n)
    for (let i = 0; i < 650; i++) {
      const x = n * ((i * 0.618034) % 1),
        y = n * (((i + 0.1) * 0.233139) % 1)
      c.fillStyle = ['#7b573424', '#fffcf3ac', '#cfaf9558'][i % 3]
      c.fillRect(x, y, 1 + (i % 4), 1 + (i % 2))
    }
    for (let j = 0; j < 4; j++) {
      c.beginPath()
      for (let x = 0; x <= n; x++)
        c.lineTo(x, j * 80 + 5 * sin(x * 0.05 + j) + 14 * cos(x * 0.021) + sin(0.44 * x))
      c.strokeStyle = '#b5957116'
      c.stroke()
    }
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.36, bumpMap: map, bumpScale: 0.001 })
}
function glaze() {
  const map = canvas((c, n) => {
    c.fillStyle = '#b9b8a7'
    c.fillRect(0, 0, n, n)
    for (let j = 0; j < 6; j++)
      for (let i = -1; i < 4; i++) {
        const x = ((i + 0.5 * (j % 2)) * n) / 4,
          y = (j * n) / 6,
          w = n / 4,
          h = n / 6
        const g = c.createLinearGradient(0, y, 0, y + h)
        g.addColorStop(0, '#fffdf1')
        g.addColorStop(0.09, '#f1efe2')
        g.addColorStop(0.86, ['#d5e0d7', '#e4e6d9', '#e2dfd0'][Math.abs(5 * j + i) % 3])
        g.addColorStop(1, '#c7cdbf')
        c.fillStyle = g
        c.fillRect(x + 1.4, y + 1.3, w - 2.8, h - 2.6)
        c.strokeStyle = '#ffffff88'
        c.strokeRect(x + 3, y + 3, w - 7, h - 8)
      }
  }, 512)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(3, 1)
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.0026, roughness: 0.34 })
}
function cards() {
  const map = canvas((c, n) => {
    c.fillStyle = '#fff4d8'
    c.fillRect(0, 0, n, n)
    c.fillStyle = '#b34c38'
    c.fillRect(0, 0, n, 59)
    c.fillStyle = 'white'
    c.font = 'bold 34px sans-serif'
    c.textAlign = 'center'
    c.fillText('AUGUST', 128, 43)
    c.fillStyle = '#354547'
    c.font = 'bold 143px serif'
    c.fillText('18', 128, 204)
    c.fillStyle = '#efa565'
    c.fillRect(59, 221, 138, 4)
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.89 })
}
function panel(p, x, y, z, w, h, color, light) {
  const side = 0.047
  box(p, x, y, z, w, h, 0.036, color, 0.009)
  box(p, x, y, z + 0.019, w - 2 * side + 0.008, h - 2 * side + 0.006, 0.009, juniper)
  for (const s of [-1, 1]) {
    box(p, x + (s * (w - side)) / 2, y, z + 0.026, side, h, 0.018, light, 0.005)
    box(p, x, y + (s * (h - side)) / 2, z + 0.026, w - 2 * side, side, 0.018, light, 0.005)
  }
}
function rack(p, x, y, z) {
  box(p, x, y, z, 1.805, 0.055, 0.372, oak, 0.016)
  for (const s of [-1, 1]) {
    const a = x + s * 0.67
    rod(p, [a, y - 0.183, z - 0.155], [a, y - 0.031, z + 0.112], 0.013, petrol)
    box(p, a, y - 0.107, z - 0.155, 0.04, 0.205, 0.036, petrol, 0.004)
  }
  for (let i = 0; i < 3; i++) {
    vessel(p, 0.079, 0.157, 0.128, 0.012, i === 1 ? clay : porcelain).position.set(
      x - 0.551,
      y + 0.031 + i * 0.066,
      z,
    )
    ring(p, x - 0.551, y + 0.158 + i * 0.066, z, 0.155, 0.006, oak)
  }
  for (let i = 0; i < 3; i++) {
    const h = 0.313 + 0.027 * (i % 2)
    box(
      p,
      x - 0.235 + 0.075 * i,
      y + 0.031 + h / 2,
      z,
      0.065,
      h,
      0.212,
      [juniper, clay, 0xe6a43b][i],
      0.006,
    )
    box(p, x - 0.235 + 0.075 * i, y + 0.083, z + 0.109, 0.052, 0.009, 0.006, porcelain)
  }
  plant(p, x + 0.51, z, 0.49, y + 0.031, juniper)
}
export function dreamKitchen() {
  const brass = finish(0xdeab66, 0.28, 0.46)
  const steel = finish(0x9ca9a6, 0.29, 0.45)
  const enamel = finish(0xd0dfcf, 0.38, 0.07)
  const stone = worktop(),
    tile = glaze(),
    date = cards()
  function pull(p, x, y, z, w, vertical = false) {
    const g = group(p, x, y, z)
    if (vertical) g.rotation.z = PI / 2
    for (const s of [-1, 1]) rod(g, [s * w * 0.415, 0, 0], [s * w * 0.415, 0, 0.048], 0.011, brass)
    rod(g, [-w / 2, 0, 0.047], [w / 2, 0, 0.047], 0.014, brass)
  }
  function base(p, w, builtIn) {
    // All recipes, the baking tray and the serving plates share this height.
    box(p, 0, 1.048, 0, w + 0.001, 0.082, 0.947, stone, 0.012)
    box(p, 0, 0.99, 0, w, 0.032, 0.909, shadow, 0.006)
    box(p, 0, 0.083, 0, w, 0.117, 0.764, shadow)
    if (builtIn) {
      for (const s of [-1, 1])
        box(p, s * (w / 2 - 0.022), 0.553, 0, 0.044, 0.86, 0.89, juniper, 0.007)
      return
    }
    box(p, 0, 0.556, 0, w, 0.837, 0.863, juniper, 0.008)
    box(p, 0, 0.867, 0.448, w - 0.018, 0.191, 0.067, edge, 0.008)
    pull(p, 0, 0.856, 0.48, 0.225)
    const n = w > 0.773 ? 2 : 1,
      span = w / n
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) * 0.5) * span,
        s = i ? -1 : 1
      panel(p, x, 0.449, 0.449, span - 0.016, 0.601, celadon, celadon)
      ball(p, x + s * (span * 0.5 - 0.076), 0.677, 0.497, 0.022, 0.022, 0.023, brass)
    }
  }
  function fridge(g) {
    box(g, 0, 0.076, 0, 1.023, 0.113, 0.92, shadow, 0.017)
    box(g, 0, 1.225, -0.021, 1.076, 2.214, 1.02, 0x44615d, 0.039)
    for (const [y, h] of [
      [0.444, 0.633],
      [1.566, 1.56],
    ]) {
      box(g, 0, y, 0.532, 1.089, h, 0.146, enamel, 0.049)
      box(g, 0, y + h / 2 - 0.029, 0.594, 0.981, 0.011, 0.013, porcelain, 0.004)
    }
    pull(g, -0.442, 1.49, 0.602, 0.578, true)
    pull(g, 0, 0.656, 0.602, 0.61)
    const note = group(g, -0.166, 1.958, 0.612)
    note.rotation.z = -0.106
    box(note, 0, 0, 0, 0.321, 0.322, 0.009, date)
    ball(note, 0, 0.144, 0.012, 0.034, 0.034, 0.02, petrol)
    // Keep the original secret and its picking ID on the fridge.
    heart(g, 0.224, 1.184, 0.656, 0.134)
    for (const [x, y, a, c] of [
      [0.242, 1.728, 0.22, 0xffcb5b],
      [-0.118, 1.378, -0.19, porcelain],
    ]) {
      const paper = group(g, x, y, 0.611)
      paper.rotation.z = a
      box(paper, 0, 0, 0, 0.262, 0.315, 0.01, c)
      for (let i = 0; i < 4; i++)
        box(
          paper,
          -0.022 * (i % 2),
          0.058 - 0.046 * i,
          0.007,
          0.172 - 0.044 * (i % 2),
          0.009,
          0.003,
          0xa27b58,
        )
      ball(paper, 0, 0.133, 0.011, 0.031, 0.031, 0.021, clay)
    }
    // A compact microwave with a recessed window and vent slots.
    box(g, 0, 2.607, -0.048, 0.99, 0.505, 0.757, petrol, 0.023)
    box(g, -0.098, 2.614, 0.338, 0.718, 0.399, 0.025, steel, 0.008)
    box(g, -0.098, 2.614, 0.352, 0.656, 0.329, 0.012, 0x32353b, 0.017)
    for (let j = 0; j < 6; j++)
      box(g, -0.098, 2.509 + j * 0.038, 0.362, 0.585, 0.008, 0.003, 0x4d5657)
    for (let i = 0; i < 2; i++) ball(g, 0.359, 2.53 + i * 0.177, 0.364, 0.051, 0.051, 0.027, brass)
  }
  function upper(p) {
    for (let i = 0; i < 2; i++) {
      const g = group(p, 5.97, 0, 3.717 + i * 0.751, -PI / 2)
      box(g, 0, 2.421, 0, 0.749, 1.037, 0.494, juniper, 0.009)
      panel(g, 0, 2.426, 0.258, 0.732, 0.985, celadon, edge)
      pull(g, i ? -0.273 : 0.273, 2.142, 0.293, 0.255, true)
      box(g, 0, 2.976, 0, 0.749, 0.079, 0.587, juniper, 0.012)
      box(g, 0, 1.882, 0, 0.743, 0.051, 0.528, oak, 0.007)
      box(g, 0, 1.853, 0.144, 0.674, 0.009, 0.041, porcelain)
    }
    const hood = group(p, 6.039, 0, 5.348, -PI / 2, 'cooking')
    box(hood, 0, 2.519, -0.033, 0.531, 0.964, 0.313, steel, 0.026)
    box(hood, 0, 2.127, 0.074, 1, 0.118, 0.483, petrol, 0.016)
    box(hood, 0, 2.157, 0.316, 0.976, 0.022, 0.012, brass)
    for (let i = 0; i < 3; i++)
      ball(hood, 0.21 + 0.064 * i, 2.106, 0.318, 0.017, 0.017, 0.008, porcelain)
    for (let i = 0; i < 3; i++) {
      const z = 4.026 + 0.257 * i
      const h = 0.264 + i * 0.052
      cyl(p, 6.002, 1.09 + h / 2, z, 0.109, h, [clay, porcelain, celadon][i], 0.101)
      cyl(p, 6.002, 1.099 + h, z, 0.105, 0.034, oak)
      ball(p, 6.002, 1.125 + h, z, 0.024, 0.021, 0.024, brass)
      box(p, 5.897, 1.118 + h / 2, z, 0.009, 0.069, 0.101, porcelain, 0.003)
    }
    const jar = group(p, 5.972, 1.09, 6.29)
    vessel(jar, 0.107, 0.116, 0.28, 0.016, clay)
    ring(jar, 0, 0.26, 0, 0.115, 0.008, porcelain)
    for (const s of [-1, 0, 1]) {
      const spoon = group(jar, 0, 0.061, 0.041 * s)
      spoon.rotation.x = 0.248 * s
      cyl(spoon, 0, 0.234, 0, 0.016, 0.42, oak)
      ball(spoon, 0, 0.469, 0, 0.03, 0.085, 0.047, oak)
    }
    plant(p, 5.938, 6.87, 0.56, 1.089, porcelain)
  }
  function sink(p) {
    const g = group(p, 4.094, 1.09, 7.164)
    box(g, 0, 0.013, 0, 1.142, 0.032, 0.702, steel, 0.012)
    for (const s of [-1, 1]) {
      const x = s * 0.252
      box(g, x, 0.033, 0, 0.486, 0.013, 0.556, 0x42545b, 0.006)
      box(g, x, 0.04, 0, 0.443, 0.008, 0.512, 0x728a8a, 0.004)
      cyl(g, x, 0.047, 0, 0.052, 0.009, steel)
      ring(g, x, 0.054, 0, 0.034, 0.007, shadow)
    }
    const tap = group(g, 0, 0, 0.334, -PI / 2)
    cyl(tap, 0, 0.19, 0, 0.034, 0.373, brass)
    for (let i = 0; i < 14; i++) {
      const at = (t) => [0.145 - 0.145 * cos(t), 0.37 + 0.145 * sin(t), 0]
      rod(tap, at((i * PI) / 14), at(((i + 1) * PI) / 14), 0.023, brass)
    }
    cyl(tap, 0.29, 0.348, 0, 0.028, 0.075, brass)
    rod(g, [0, 0.143, 0.334], [0.111, 0.199, 0.334], 0.017, brass)
    for (let i = 0; i < 7; i++)
      box(g, 0.613 + i * 0.048, 0.008, 0, 0.025, 0.014, 0.534, steel, 0.005)
  }
  function wall(g, axis, line, from, to) {
    // Attach the splashback to the cutaway wall. It must disappear with it.
    if (axis === 'z' && line === 2.7 && from === 2) {
      box(g, 0.608, 1.507, 0.141, 2.834, 0.871, 0.021, tile)
      rack(g, 0.139, 2.131, 0.326)
    }
    if (axis === 'x' && line === 6.3 && from === 0 && to === 7.8) {
      box(g, -1.198, 1.507, -0.141, 4.27, 0.871, 0.021, tile)
    }
  }
  return { base, fridge, upper, wall, sink }
}
