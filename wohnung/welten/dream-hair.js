import * as T from 'three'
import { surface, sweep } from './sculpt.js'
const { sin, cos, PI } = Math

// Six haircuts share a fitted hairline. Each section is swept from the parting
// down the side of the skull, with its own colour falloff and tapered ends.
export function hairstyle(head, p, depth) {
  const style = p.style,
    hair = new T.Color(p.hair)
  const long = style === 1 || style === 2
  const shade = (k) => hair.clone().multiplyScalar(k)
  const lock = (points, width, tone = 1, depth = 0.84) => {
    sweep(
      head,
      points,
      (t) =>
        width *
        Math.min(1, 0.008 + t * 7) *
        (0.43 + 0.64 * sin(PI * (0.09 + 0.79 * t))) *
        (1 - 0.998 * t ** 5),
      shade(tone),
      { grain: 0.205, slices: 12, depth, rows: 16 },
    )
  }
  surface(
    head,
    48,
    16,
    (u, v) => {
      const a = 2 * PI * u,
        front = cos(a)
      const line = 1.46 - 0.507 * front + 0.17 * Math.max(0, 1 - front ** 2) * front
      const edge = line + 0.13 * Math.max(-front, 0) + 0.012 * sin(15 * a)
      const theta = (1 - v) * edge + 0.0001,
        r = sin(theta)
      const c = shade(0.69 + 0.37 * v + 0.091 * sin(24 * a + v * 1.72))
      return [0.798 * r * sin(a), -0.025 + 1.127 * cos(theta), -0.089 + 0.942 * r * front, c]
    },
    true,
  )
  const part = style === 0 ? -0.295 : style === 3 ? 0 : 0.117
  // Low layer of roots closes the parting between the tapered front locks.
  surface(head, 40, 6, (u, v) => {
    const x = 1.1 * (u - 0.5)
    const y = 0.551 - 0.55 * x * x + 0.154 * v + 0.007 * sin(39 * x)
    return [x, y, depth(x, y) + 0.011, shade(0.77 + 0.06 * cos(51 * x))]
  })
  for (const s of [-1, 1]) {
    // Sweep from the part in the direction of growth. Anchor the thin edge
    // directly to the forehead, then build volume in overlapping layers.
    const short = style === 0
    const length = short && s === 1 ? 0.14 : style === 2 ? 0.096 : 0
    for (let j = 0; j < 4; j++) {
      const flow = (t) => {
        const x = part + (0.655 * s - part) * sin(t * 1.41)
        const y = 0.56 + 0.031 * j - 0.371 * t ** 2.4 - length * sin(t * PI) +
          0.04 * sin(5.2 * t + 0.54 * j)
        const z = depth(x, y) + 0.035 + j * 0.047 + 0.034 * sin(t * PI)
        return [x, y, z]
      }
      const strand = Array.from({ length: 7 }, (_, i) => flow(i / 6))
      strand.push([s * (0.63 + j * 0.014), 0.012 + j * 0.027, 0.321 + j * 0.032])
      lock(strand, 0.057 + j * 0.01, [0.72, 1.11, 1.27, 1.01][j], 0.67)
      const wisp = [0.17, 0.42, 0.65, 0.78, 0.91].map((t) => {
        const [x, y, z] = flow(t)
        return [x, y - 0.028 - t ** 3 * (0.095 + 0.025 * j), z + 0.032]
      })
      lock(wisp, 0.014 + j * 0.002, 1.19 + j * 0.09)
    }
    for (let j = 0; j < 3; j++) {
      const fall = long ? 0.64 + 0.21 * j : 0.08 + 0.072 * j
      lock(
        [
          [s * 0.51, 0.54, 0.493],
          [s * (0.635 + 0.019 * j), 0.232, 0.38 + 0.06 * j],
          [s * (0.632 + 0.015 * j), 0.064 - fall * 0.45, 0.343 + 0.083 * j],
          [s * (0.647 - 0.025 * j), -fall, 0.291 + 0.144 * j],
        ],
        (long ? 0.075 : 0.043) - 0.013 * j,
        1.21 - 0.13 * j,
        0.77,
      )
    }
    for (let i = 0; i < 7; i++) {
      const t = i / 6,
        a = t * 1.42,
        d = sin(a),
        c = cos(a)
      const flow = style === 0 ? 0.23 : 0
      lock(
        [
          [part * c, 0.642 + 0.314 * d, 0.671 - 0.718 * t],
          [s * 0.354 * c + part * 0.41, 0.773 + 0.242 * d, 0.568 - 0.884 * t],
          [s * (0.65 - 0.13 * d), 0.52 + 0.22 * d, 0.419 - 1.11 * t],
          [s * (0.727 - 0.18 * d), 0.18 + 0.11 * d, 0.247 - 1.035 * t],
          [s * (0.686 - 0.226 * d), -0.192 + 0.17 * c - flow * (1 - t), 0.202 - 0.974 * t],
        ],
        (0.119 + 0.035 * d) * (long ? 1.19 : 1),
        0.98 + 0.14 * cos(i * 2.7),
        0.77,
      )
    }
    if (long) {
      const length = style === 1 ? 1.72 : 1.04
      for (let i = 0; i < 8; i++) {
        const a = i / 7,
          x = 0.754 * cos(a * 1.5),
          z = 0.296 - 1.032 * sin(a * 1.47)
        lock(
          [
            [s * x * 0.76, 0.62, z * 0.94],
            [s * x, 0.175, z],
            [s * (x + 0.046 * sin(i + 1)), -0.434, z + 0.11 * cos(4 * a)],
            [s * (x + 0.088), -0.63 * length, z + 0.22 * cos(4 * a)],
            [s * (x + 0.066 * cos(i)), -0.84 * length, z + 0.32 * cos(4 * a)],
            [
              s * (x - 0.09 + sin(i) * 0.055),
              -length + 0.128 * sin(i * 1.41),
              z + 0.38 * cos(4 * a),
            ],
          ],
          0.186 + 0.038 * a,
          1.01 + 0.2 * sin(i * 1.7),
          0.893,
        )
      }
    }
    if (style === 4) {
      const tie = [s * 0.686, -0.314, -0.365]
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3
        lock(
          [
            tie,
            [s * (0.85 + 0.121 * sin(a)), -0.625, -0.45 + 0.111 * cos(a)],
            [s * (0.859 + 0.131 * sin(a + 1)), -0.963, -0.34 + 0.121 * cos(a + 1)],
            [s * 0.875, -1.31 + 0.077 * sin(a), -0.27 + 0.046 * cos(a)],
          ],
          0.112,
          0.94 + 0.139 * sin(i),
        )
      }
      sweep(
        head,
        [
          [s * 0.675, -0.236, -0.39],
          [s * 0.719, -0.403, -0.394],
        ],
        () => 0.165,
        p.clothes[p.outfit].top,
      )
    }
  }
  if (style === 0) {
    for (let j = 0; j < 5; j++) {
      const k = j / 4
      lock(
        [
          [-0.398, 0.647 + 0.16 * k, 0.505],
          [-0.02, 0.702 + 0.211 * k, 0.735 - 0.204 * k],
          [0.418, 0.476 + 0.329 * k, 0.636 - 0.182 * k],
          [0.7, 0.171 + 0.332 * k, 0.3 - 0.054 * k],
        ],
        0.092 + 0.024 * k,
        1.14 + 0.12 * cos(j * 2.7),
      )
    }
  } else if (style === 3) {
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5
      lock(
        [
          [0, 0.738, -0.346],
          [sin(a) * 0.292, 1.037, -0.417 + 0.24 * cos(a)],
          [0.205 * sin(a + 1), 1.277, -0.38 + 0.175 * cos(a + 1)],
          [0, 1.294, -0.371],
        ],
        0.145,
        1 + 0.176 * sin(a * 2),
      )
    }
  } else if (style === 5) {
    for (let j = 0; j < 3; j++) {
      const n = 15 - 4 * j
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.33 * j) * 2 * PI) / n,
          r = 0.705 - 0.172 * j
        const y = 0.32 + 0.299 * j + 0.142 * cos(a) + 0.045 * sin(i)
        lock(
          Array.from({ length: 7 }, (_, k) => {
            const b = k * 1.07
            return [
              sin(a + b * 0.173) * r + 0.124 * cos(a) * sin(b),
              y + 0.199 * cos(b),
              -0.039 + (r + 0.11) * cos(a) + 0.14 * sin(a) * sin(b),
            ]
          }),
          0.136,
          1 + 0.19 * sin(4 * a + j),
        )
      }
    }
  }
}
