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
    [-0.06, 0.168, 0.113],
    [-0.046, 0.214, 0.14],
    [-0.031, 0.22, 0.141],
    [-0.009, 0.219, 0.14],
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
    [0.522, sw + 0.013, 0.103],
    [0.545, sw * 0.795, 0.09],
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
    const ripple = fold * (long ? 0.006 : 0.0038) * Math.exp(-((y - 0.14) ** 2) / 0.024)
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
  if (cut === 0) {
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
