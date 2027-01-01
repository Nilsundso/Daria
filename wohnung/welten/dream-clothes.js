import * as T from 'three'
import { ball, ring } from '../model.js'
import { surface, sweep } from './sculpt.js'
const { sin, cos, PI, sqrt } = Math

// All cloth details use the same section at a given height, including the print.
// This keeps it on the chest as the user adjusts shoulder width and body build.
export function shirt(parent, suit, width) {
  const { top, cut, pendant } = suit
  const cloth = new T.Color(top),
    cream = new T.Color(0xffe6bc)
  const long = cut === 4
  const sw = width * 0.5
  const sections = [
    [-0.061, 0.173, 0.121],
    [-0.058, 0.221, 0.151],
    [-0.047, 0.224, 0.152],
    [-0.009, 0.221, 0.148],
    [0.001, 0.217, 0.138],
    [0.015, 0.217, 0.138],
    [0.03, 0.22, 0.142],
    [0.09, 0.203, 0.131],
    [0.143, 0.19, 0.127],
    [0.205, 0.18, 0.12],
    [0.26, 0.189, 0.128],
    [0.327, 0.2, 0.14],
    [0.399, sw + 0.011, 0.143],
    [0.453, sw + 0.016, 0.132],
    [0.495, sw + 0.014, 0.119],
    [0.522, sw + 0.009, 0.103],
    [0.545, sw * 0.802, 0.094],
    [0.566, 0.097, 0.083],
    [0.571, 0.093, 0.083],
    [0.575, 0.081, 0.072],
    [0.572, 0.052, 0.054],
  ]
  function section(i, k = 0) {
    return sections[i].map((x, j) =>
      T.MathUtils.lerp(x, sections[Math.min(i + 1, sections.length - 1)][j], k),
    )
  }
  function drape(a, [y, w, d]) {
    const fold = sin(9 * a + 3 * y) + 0.45 * sin(5 * a - 7 * y)
    const pull = sin(y * 51 + 4 * sin(a)) + 0.48 * cos(y * 84 - 6 * sin(a))
    const ripple = (fold * (long ? 0.006 : 0.0043) + 0.006 * pull * sin(a) ** 2)
      * Math.exp(-((y - 0.14) ** 2) / 0.021)
    const neck = Math.max(0, cos(a)) ** 2 * T.MathUtils.smoothstep(y, 0.512, 0.571)
    const x = (w + ripple) * sin(a)
    const z = (d + ripple) * cos(a) + 0.008 * sin(y * 5.6)
    return [x, y - neck * 0.031 + Math.min(0.004, ripple) * cos(a * 3), z + neck * 0.014]
  }
  const last = sections.length - 1
  surface(
    parent,
    48,
    last,
    (u, v) => {
      const a = 2 * PI * u,
        i = Math.round(v * last)
      const c = cloth.clone()
      const shade = [
        0.45, 0.62, 0.75, 0.73, 0.81, 0.94, 0.98, 0.85, 0.98, 0.97, 0.99, 1.04, 1.03, 1, 0.95,
        1.055, 1, 0.62, 0.69, 0.79, 0.51,
      ][i]
      c.multiplyScalar(shade * (1 + 0.026 * sin(14 * a + v * 7)))
      if (cut === 1 && [11, 13].includes(i)) c.lerp(cream, 0.73)
      return [...drape(a, sections[i]), c]
    },
    true,
  )
  function front(x, y, offset = 0) {
    const i = sections.findIndex((r) => r[0] >= y) - 1
    const r = section(i, (y - sections[i][0]) / (sections[i + 1][0] - sections[i][0]))
    const [, , z] = drape(Math.asin(x / r[1]), r)
    return [x, y, z + 0.004 + offset]
  }
  if (!long) {
    // Folded ribbing follows the dipped neckline front and back.
    surface(parent, 52, 4, (u, v) => {
      const a = 2 * PI * u
      const i = Math.round(4 * v)
      const [x, y, z] = drape(a, section(17, v))
      const hem = [0, 0.003, 0.004, -0.003, -0.019][i]
      const k = [0.57, 0.82, 0.74, 0.86, 0.49][i]
      const rise = [-0.008, -0.006, 0.005, 0.008, -0.008][i]
      return [x + hem * sin(a), y + rise, z + hem * cos(a), cloth.clone().multiplyScalar(k)]
    }, true)
  }
  if (cut === 0 && !suit.print) {
    // A setting sun between two hills.
    const sky = cream.clone().lerp(cloth, 0.18),
      hill = cloth.clone().multiplyScalar(0.47)
    const sun = new T.Color(0xffba57)
    // Split the print into curved bands rather than rasterising it on the torso.
    const bounds = (u) => {
      const t = 2 * u - 1,
        r = sqrt(Math.max(0, 1 - t * t)),
        center = 0.38
      return [
        t * 0.095,
        center - 0.083 * r,
        center + r * (-0.028 + 0.017 * cos(u * 6.5 + 0.8)),
        center + r * (-0.005 + 0.029 * sin(u * 6.2) + 0.012 * sin(u * 11)),
        center + 0.083 * r,
      ]
    }
    for (const [j, ink] of [hill, cloth.clone().lerp(cream, 0.36), sky].entries()) {
      surface(parent, 32, 5, (u, v) => {
        const b = bounds(u)
        return [...front(b[0], T.MathUtils.lerp(b[j + 1], b[j + 2], v)), ink]
      })
    }
    surface(parent, 18, 4, (u, v) => {
      const t = 2 * u - 1
      return [
        ...front(0.031 + 0.022 * t, 0.412 + 0.022 * (2 * v - 1) * sqrt(1 - t * t), 0.002),
        sun,
      ]
    })
  }
  if (cut === 0 && suit.print === 1) {
    const dusk = new T.Color(0x243650)
    const mint = new T.Color(0x7dbbb1)
    // Night sky, moon and two ridges. Each layer follows the fabric.
    const disc = (x, y, r, c, offset) => surface(parent, 28, 6, (u, v) => {
      const t = 2 * u - 1
      return [...front(x + t * r, y + r * (2 * v - 1) * sqrt(1 - t * t), offset), c]
    })
    disc(0, 0.38, 0.084, dusk, 0)
    disc(0.031, 0.417, 0.025, cream, 0.001)
    disc(0.04, 0.423, 0.021, dusk, 0.002)
    for (const [x, y] of [[-0.009, 0.436], [-0.044, 0.422], [0.06, 0.392]])
      disc(x, y, 0.004, cream, 0.002)
    for (let j = 0; j < 2; j++) {
      surface(parent, 40, 6, (u, v) => {
        const t = u * 2 - 1
        const base = 0.38 - 0.084 * sqrt(1 - t * t)
        const peak = (j ? 0.076 : 0.113) * (1 - Math.abs(t)) + (j ? 0.052 : -0.034) * sin(4 * t) * (1 - t * t)
        const ink = j ? cloth.clone().multiplyScalar(0.53) : mint.clone().lerp(cream, v ** 6)
        return [...front(0.084 * t, base + peak * v, 0.003 + j * 0.001), ink]
      })
    }
  }
  if (cut === 3 || long) {
    for (let i = 0; i < 4; i++)
      ball(parent, ...front(0, 0.154 + i * 0.095, 0.003), 0.011, 0.011, 0.006, 0xffe6ce)
  }
  if (long) {
    for (let j = 0; j < 4; j++) {
      const y = 0.125 + j * 0.098
      surface(
        parent,
        32,
        1,
        (u, v) => {
          const a = u * 2 * PI
          const base = sections[sections.findIndex((r) => r[0] >= y)]
          return [
            (base[1] + 0.015) * sin(a),
            y + v * 0.01,
            (base[2] + 0.016) * cos(a) + 0.006,
            cloth.clone().multiplyScalar(0.6),
          ]
        },
        true,
      )
    }
    for (let j = 0; j < 3; j++) {
      const cuff = ring(parent, 0, 0.54 + j * 0.035, 0, 0.127 - j * 0.007, 0.028, 0xdd9759)
      cuff.scale.z = 0.899
    }
    sweep(
      parent,
      [
        [-0.083, 0.565, 0.101],
        [-0.121, 0.47, 0.13],
        [-0.118, 0.32, 0.153],
      ],
      (t) => 0.037 + 0.007 * sin(t * PI),
      0xe2a05c,
      { depth: 0.46 },
    )
  }
  if (pendant) {
    for (const s of [-1, 1])
      sweep(
        parent,
        [[s * 0.079, 0.555, 0.077], front(s * 0.051, 0.49, 0.008), front(0, 0.404, 0.013)],
        () => 0.004,
        0xffc460,
      )
    ball(parent, ...front(0, 0.393, 0.021), 0.021, 0.028, 0.007, 0xffc460)
  }
}

export function neck(parent, skin) {
  const shape = [
    [0.492, 0.104, 0.092, 0, 0.61],
    [0.536, 0.082, 0.077, 0, 0.83],
    [0.551, 0.074, 0.066, -0.003, 1],
    [0.581, 0.061, 0.06, -0.006, 1],
    [0.618, 0.056, 0.057, -0.008, 0.91],
    [0.649, 0.055, 0.059, -0.009, 0.67],
    [0.686, 0.059, 0.061, -0.012, 0.53],
    [0.759, 0.074, 0.057, -0.018, 0.47],
  ]
  surface(parent, 32, shape.length - 1, (u, v) => {
    const [y, w, d, z, k] = shape[Math.round(v * (shape.length - 1))]
    const a = u * 2 * PI
    const tendon = Math.exp(-((cos(a) - (1 - 0.47 * v)) ** 2) / 0.023)
    return [w * sin(a), y, z + d * cos(a) + 0.002 * tendon, new T.Color(skin).multiplyScalar(k + 0.06 * tendon)]
  }, true)
}

// Curve the cap in towards the collar over the arm pivot. The cuff, folds
// and shoulder follow the same joint when reaching for an object.
export function sleeve(parent, suit, radius, s) {
  const cloth = new T.Color(suit.top)
  const long = suit.cut === 3 || suit.cut === 4
  const len = long ? 0.303 : suit.cut === 2 ? 0.077 : 0.147
  const cap = [
    [-len, radius + 0.006, 0.074, 0, 0.45],
    [-len, radius + 0.016, 0.082, 0, 0.63],
    [-len + 0.006, radius + 0.016, 0.082, 0, 0.92],
    [-len + 0.011, radius + 0.016, 0.082, 0, 0.65],
    [-len + 0.017, radius + 0.015, 0.081, 0, 0.82],
    [-len + 0.023, radius + 0.013, 0.081, 0, 1.08],
    [-len + 0.026, radius + 0.01, 0.078, 0, 0.75],
    [-len * 0.61, radius + 0.012, 0.08, 0, 0.94],
    [-len * 0.46, radius + 0.018, 0.085, 0, 1.04],
    [-0.026, radius + 0.021, 0.094, 0.003, 0.94],
    [0.007, radius + 0.025, 0.097, 0.009, 1],
    [0.035, radius + 0.018, 0.09, 0.016, 0.99],
    [0.054, 0.067, 0.076, 0.028, 1],
    [0.067, 0.052, 0.057, 0.039, 1],
    [0.075, 0.031, 0.035, 0.05, 0.96],
    [0.078, 0, 0, 0.058, 0.93],
  ]
  surface(parent, 28, cap.length - 1, (u, v) => {
    const i = Math.round(v * (cap.length - 1))
    const [y, w, d, center, k] = cap[i]
    const a = u * 2 * PI
    const fold = (sin(6 * a - 7 * v) + 0.63 * cos(4 * a + 8 * v)) * (1 - v)
    const shade = k + 0.081 * fold - 0.15 * Math.max(0, -s * sin(a)) * sin(v * PI)
    const color = cloth.clone().multiplyScalar(shade)
    if (i === 3 && suit.cut === 1) color.lerp(new T.Color(suit.shoe), 0.9)
    const f = fold * 0.0032
    return [(w + f) * sin(a) - s * center, y + 0.005 * sin(a) * s * (1 - v),
      (d + f) * cos(a), color]
  }, true)
}

export function skirt(parent, suit) {
  const len = suit.cut === 2 ? 0.411 : 0.323
  const cloth = new T.Color(suit.pants)
  surface(parent, 80, 14, (u, v) => {
    const a = 2 * PI * u
    const flare = (1 - v) ** 1.28
    const fold = sin(14 * a + 0.8 * v) + 0.29 * sin(28 * a + 1.6 * v)
    const w = 0.216 + 0.094 * flare + fold * 0.018 * flare
    const shade = 0.94 + fold * 0.14 * flare - 0.16 * (1 - v)
    const c = cloth.clone().multiplyScalar(v > 0.88 || v === 0 ? 0.55 : shade)
    return [w * sin(a), 0.101 - len * (1 - v) + 0.005 * fold * flare, w * 0.684 * cos(a), c]
  }, true)
}

export function trainer(parent, shoe, trim) {
  const fabric = new T.Color(shoe)
  const accent = fabric.clone().lerp(new T.Color(trim), 0.68)
  const sole = fabric.clone().multiplyScalar(0.58)
  // The toe box is low and broad. Upper rings slope down into the lacing.
  const shape = [
    [-0.0745, 0, 0, 0.05, sole],
    [-0.0745, 0.072, 0.141, 0.05, sole],
    [-0.067, 0.077, 0.146, 0.05, sole],
    [-0.06, 0.078, 0.147, 0.05, accent],
    [-0.055, 0.078, 0.147, 0.05, fabric],
    [-0.04, 0.077, 0.146, 0.05, fabric],
    [-0.036, 0.073, 0.142, 0.05, sole],
    [-0.017, 0.072, 0.138, 0.05, fabric],
    [0.022, 0.07, 0.123, 0.036, fabric],
    [0.047, 0.067, 0.097, 0.015, accent],
    [0.065, 0.066, 0.08, 0, fabric],
    [0.072, 0.062, 0.074, 0, accent],
    [0.068, 0.045, 0.055, 0, sole],
  ]
  surface(parent, 32, shape.length - 1, (u, v) => {
    const i = Math.round(v * (shape.length - 1))
    const [y, w, d, z, c] = shape[i]
    const a = 2 * PI * u
    const toe = Math.max(0, cos(a))
    const slope = i <= 6 ? 0.01 * toe ** 6 : -0.018 * toe
    return [w * sin(a) * (1 + 0.25 * cos(a) ** 2), y + slope, z + d * cos(a), c]
  }, true)
  for (let i = 0; i < 3; i++) {
    const z = 0.074 + i * 0.023
    const y = 0.053 - i * 0.014
    sweep(parent, [[-0.04, y - 0.011, z], [0, y, z + 0.003], [0.04, y - 0.011, z]], () => 0.005, sole, { rows: 5 })
  }
}

export function hand(fore, s, skin) {
  const palm = new T.Color(skin)
  const sizes = [
    [-0.366, 0.023, 0.046, 0.006],
    [-0.351, 0.032, 0.054, 0.009],
    [-0.32, 0.036, 0.053, 0.012],
    [-0.286, 0.035, 0.044, 0.008],
    [-0.261, 0.038, 0.041, 0],
  ]
  surface(
    fore,
    16,
    sizes.length - 1,
    (u, v) => {
      const [y, w, d, z] = sizes[Math.round(v * (sizes.length - 1))]
      return [w * sin(u * 2 * PI), y, z + d * cos(u * 2 * PI), palm]
    },
    true,
  )
  for (let i = 0; i < 4; i++) {
    const z = -0.032 + i * 0.025
    const reach = [0.403, 0.422, 0.434, 0.423][i]
    sweep(
      fore,
      [
        [0, -0.339, z * 0.82 + 0.009],
        [-s * 0.003, -0.383, z + 0.006],
        [-s * 0.015, -reach + 0.01, z + 0.008],
        [-s * 0.018, -reach, z + 0.009],
      ],
      (t) => 0.015 * (1 - 0.26 * t) * (1 - 0.96 * t ** 11),
      skin,
      { rows: 8 },
    )
  }
  sweep(
    fore,
    [
      [-s * 0.007, -0.293, 0.034],
      [-s * 0.025, -0.326, 0.059],
      [-s * 0.051, -0.362, 0.057],
      [-s * 0.055, -0.367, 0.052],
    ],
    (t) => 0.024 * (1 - 0.39 * t) * (1 - 0.96 * t ** 9),
    skin,
  )
}
