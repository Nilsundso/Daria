import * as T from 'three'
import { ball, group, moving } from '../model.js'
import { surface, sweep } from './sculpt.js'
import { hairstyle } from './dream-hair.js'

const { abs, sin, cos, sqrt, exp, PI } = Math
const bell = (x) => exp(-x * x)
const smooth = T.MathUtils.smoothstep
const tone = (c, k) => new T.Color(c).multiplyScalar(k)
// Horizontal sections from chin to crown: half width, front and back of the cranium.
// The centre of the sections moves forward under the jaw.
const skull = [
  [0.005, 0.514, 0.508],
  [0.344, 0.649, 0.115],
  [0.507, 0.675, -0.26],
  [0.574, 0.688, -0.55],
  [0.638, 0.691, -0.715],
  [0.694, 0.695, -0.81],
  [0.718, 0.696, -0.863],
  [0.709, 0.67, -0.889],
  [0.7, 0.698, -0.89],
  [0.72, 0.694, -0.855],
  [0.717, 0.654, -0.78],
  [0.667, 0.597, -0.69],
  [0.558, 0.481, -0.565],
  [0.395, 0.322, -0.412],
  [0.012, -0.018, -0.042],
]
function profile(y) {
  const end = skull.length - 1,
    // Round off the end of the jaw without spreading the temples.
    jaw = y < -0.84 ? -1 + Math.sqrt(Math.max(0, y + 1) * 0.16) : y,
    r = T.MathUtils.clamp(((jaw + 1) * end) / 2, 0, end)
  const n = Math.min(end - 1, Math.floor(r)),
    t = r - n
  const a = skull[Math.max(0, n - 1)],
    b = skull[n],
    c = skull[n + 1],
    d = skull[Math.min(n + 2, end)]
  return b.map(
    (val, i) =>
      val +
      0.5 *
        t *
        (c[i] -
          a[i] +
          t * (2 * a[i] - 5 * val + 4 * c[i] - d[i] + t * (-a[i] + 3 * val - 3 * c[i] + d[i]))),
  )
}
const eyeY = -0.058
function relief(x, y, nose) {
  const u = abs(x),
    n = x / nose
  const cheek = 0.053 * bell((u - 0.38) / 0.207) * bell((y + 0.285) / 0.196)
  const socket = -0.061 * bell((u - 0.324) / 0.188) * bell((y - eyeY) / 0.119)
  const brow = 0.036 * bell((u - 0.31) / 0.274) * bell((y - 0.069) / 0.085)
  const bridge = (0.097 + 0.031 * nose) * bell(n / 0.091) * bell((y + 0.225) / 0.284)
  const tip = 0.131 * nose * bell(n / 0.116) * bell((y + 0.4) / 0.093)
  const wing = 0.077 * bell((abs(n) - 0.115) / 0.062) * bell((y + 0.438) / 0.059)
  const lips = 0.035 * bell(x / 0.244) * bell((y + 0.605) / 0.1)
  const chin = 0.028 * bell(x / 0.236) * bell((y + 0.823) / 0.107)
  return cheek + socket + brow + bridge + tip + wing + lips + chin
}
function faceDepth(x, y, nose, section = profile(y)) {
  const [w, front, back] = section
  const z = sqrt(Math.max(0, 1 - (x / w) ** 2))
  return (
    (back + front) / 2 +
    (front - back) * 0.5 * (z + 0.28 * z * (1 - z)) +
    relief(x, y, nose) * smooth(z, 0, 0.4)
  )
}

function face(head, p) {
  const skin = new T.Color(p.skin),
    tint = new T.Color(0xd55148),
    hair = new T.Color(p.hair)
  surface(
    head,
    76,
    58,
    (u, v) => {
      // Concentrate samples around the eyes, nostrils and mouth.
      const a = 2 * PI * u,
        y = v <= 0.72 ? (v / 0.72) * 1.21 - 1 : 0.21 + ((v - 0.72) * 0.79) / 0.28
      const section = profile(y),
        [w, front, back] = section
      const x = sin(a) * w,
        z =
          cos(a) > 0
            ? faceDepth(x, y, p.nose, section)
            : (front + back + (front - back) * cos(a)) / 2
      const cheek = bell((abs(x) - 0.412) / 0.19) * bell((y + 0.304) / 0.128)
      const socket = bell((abs(x) - 0.308) / 0.24) * bell((y - eyeY - 0.026) / 0.1)
      const shadow =
        0.17 * bell((y + 0.48) / 0.037) * bell(x / 0.14) +
        0.13 * bell((y + 0.703) / 0.046) * bell(x / 0.15)
      const f = smooth(cos(a), 0, 0.47)
      const c = skin
        .clone()
        .lerp(tint, (p.blush ? 0.31 : 0.073) * cheek * f)
        .multiplyScalar(1.015 - 0.108 * (1 - v) - f * (0.48 * socket + shadow))
      if (p.beard === 2) {
        const edge = -0.755 + abs(x) * 0.63 - 0.1 * bell((abs(x) - 0.25) / 0.15)
        c.lerp(hair, (1 - smooth(y, edge - 0.05, edge + 0.016)) * smooth(z, -0.38, 0.03) * 0.9)
      }
      return [x, y, z, c]
    },
    true,
  )
}
function eyes(head, p) {
  const blink = moving(group(head, 0, eyeY, 0))
  const depth = (x, y) => faceDepth(x, y, p.nose)
  const liner = tone(p.hair, 0.24).lerp(new T.Color(0x291e26), 0.64)
  for (const s of [-1, 1]) {
    // Almond-shaped eye aperture with the iris cropped by the eyelids.
    const x0 = 0.307,
      r = 0.164,
      h = p.eye
    function lid(t, v) {
      const x = x0 + t * r,
        bow = 1 - t * t
      const y = eyeY + 0.014 * t + bow * h * (-0.059 + 0.145 * v)
      const z = depth(x, y) + 0.012 + 0.036 * bow * (1 - (v - 0.5) ** 2 * 4)
      return [x, y, z]
    }
    const white = new T.Color(0xfffafa)
    surface(
      blink,
      24,
      8,
      (u, v) => {
        const [x, y, z] = lid(2 * u - 1, v)
        return [x * s, y - eyeY, z, white.clone().multiplyScalar(0.96 - 0.3 * v ** 4)]
      },
      false,
      s < 0,
    )
    const iris = new T.Color(p.eyes)
    const pupil = new T.Color(0x1d1720)
    // Render the iris and pupil in radial bands on the same curved aperture.
    surface(
      blink,
      24,
      10,
      (u, v) => {
        const a = u * 2 * PI,
          rr = 0.075 * v
        const dx = cos(a) * rr
        const x = x0 - 0.014 + dx,
          t = (x - x0) / r
        const base = eyeY + 0.014 * t
        const yy = eyeY + 0.009 + sin(a) * rr * h
        const k = T.MathUtils.clamp(((yy - base) / ((1 - t * t) * h) + 0.059) / 0.145, 0.01, 0.992)
        const [, y, z] = lid(t, k)
        const c = iris
          .clone()
          .multiplyScalar(1.28 - 0.46 * sin(a))
          .lerp(pupil, 1 - smooth(v, 0.44, 0.55) + 0.86 * smooth(v, 0.79, 0.99))
        return [s * x, y - eyeY, z + 0.004, c]
      },
      true,
      s > 0,
    )
    const [hx, hy, hz] = lid((-0.014 - 0.029 * s) / r, 0.74)
    ball(blink, s * hx, hy - eyeY, hz + 0.007, 0.014, 0.013 * h, 0.008, 0xffffff)
    for (const upper of [false, true]) {
      surface(
        blink,
        22,
        2,
        (u, v) => {
          const t = u * 2 - 1,
            [x, y, z] = lid(t, upper ? 1 : 0)
          const offset =
            (v - 0.35) * (upper ? 0.036 : 0.012) * (0.4 + 0.65 * u) * (1 - 0.36 * t * t)
          return [
            s * x,
            y - eyeY + offset,
            z + 0.003 + offset * (upper ? 0.5 : -0.6),
            upper ? liner : tone(p.skin, 0.51),
          ]
        },
        false,
        s < 0,
      )
    }
    surface(
      head,
      20,
      3,
      (u, v) => {
        const x = 0.117 + u * 0.415
        const y =
          0.079 +
          0.072 * sin(u * 2.85) +
          0.017 * u -
          0.049 * u ** 6 +
          (v - 0.5) * 0.069 * p.brow * (1 - u ** 2.5) * (0.57 + 0.43 * smooth(u, 0, 0.18))
        return [s * x, y, depth(x, y) + 0.011 + 0.01 * sin(PI * v), tone(p.hair, 0.72 + 0.18 * v)]
      },
      false,
      s < 0,
    )
  }
  return blink
}

function lips(head, p) {
  const y0 = -0.617,
    z0 = faceDepth(0, y0, p.nose) + 0.017
  const smile = moving(group(head, 0, y0, z0))
  const vermilion = new T.Color(p.skin).lerp(new T.Color(0xa73545), 0.51)
  for (const top of [true, false]) {
    surface(smile, 28, 5, (u, v) => {
      const t = 2 * u - 1,
        x = 0.227 * t,
        edge = 1 - t * t
      const seam = 0.047 * t * t + 0.004 * cos(PI * t * 2)
      const height = p.lip * (top ? 0.042 + 0.019 * bell((abs(t) - 0.29) / 0.19) : 0.064)
      const y = seam + edge * height * (top ? v : v - 1)
      const z = faceDepth(x, y0 + y, p.nose) - z0 + 0.013 + 0.019 * edge * sin(PI * v)
      const k = top ? 0.54 + 0.24 * v : 0.92 + 0.34 * sin(v * PI) - 0.45 * v ** 5
      return [x, y, z, vermilion.clone().multiplyScalar(k)]
    })
  }
  return smile
}
export function dreamFace(head, p, suit) {
  face(head, p)
  const eyeRow = eyes(head, p),
    smile = lips(head, p)
  const depth = (x, y) => faceDepth(x, y, p.nose)
  for (const s of [-1, 1]) {
    const ear = group(head, s * 0.702, -0.227, -0.038, s * 0.38)
    ear.scale.y = p.ears
    ball(ear, 0, 0, 0, 0.097, 0.171, 0.071, p.skin)
    ball(ear, 0, 0, 0.041, 0.067, 0.117, 0.037, tone(p.skin, 0.65).getHex())
    if (suit.pendant) ball(ear, s * 0.022, -0.154, 0.06, 0.037, 0.058, 0.035, 0xfbc360)
    const n = 0.09 * p.nose
    ball(
      head,
      s * n,
      -0.467,
      depth(n, -0.467),
      0.034 * p.nose,
      0.011,
      0.014,
      tone(p.skin, 0.38).getHex(),
    )
    if (p.freckles) {
      for (let j = 0; j < 12; j++) {
        const x = 0.153 + 0.031 * j + 0.009 * sin(j * 6 + s),
          y = -0.245 - 0.048 * cos(j * 2.41 + s) - 0.038 * sin(j)
        const r = 0.006 + (0.005 * (j % 3)) / 2
        ball(head, s * x, y, depth(x, y) + 0.001, r, r, r, tone(p.skin, 0.52).getHex())
      }
    }
    if (p.glasses) {
      const frame = 0x39263c
      const lens = Array.from({ length: 17 }, (_, j) => {
        const a = (PI * j) / 8
        return [
          s * (0.325 + 0.235 * cos(a)),
          -0.107 + 0.165 * sin(a) + 0.025 * cos(a),
          0.845 - 0.076 * cos(a),
        ]
      })
      sweep(head, lens, () => 0.016, frame, { rows: 32 })
      sweep(
        head,
        [
          [s * 0.558, -0.062, 0.763],
          [s * 0.707, -0.012, 0.47],
          [s * 0.735, -0.045, -0.062],
        ],
        () => 0.017,
        frame,
      )
    }
    if (p.beard) {
      sweep(
        head,
        [
          [s * 0.012, -0.535, depth(0.012, -0.535)],
          [s * 0.14, -0.534, depth(0.14, -0.534)],
          [s * 0.278, -0.633, depth(0.278, -0.633)],
        ],
        (t) => 0.046 * (1 - 0.88 * t * t),
        p.hair,
        { grain: 0.17 },
      )
    }
  }
  if (p.glasses)
    sweep(
      head,
      [
        [-0.093, -0.094, 0.918],
        [0, -0.074, 0.939],
        [0.093, -0.094, 0.918],
      ],
      () => 0.014,
      0x39263c,
    )
  hairstyle(head, p)
  return { eyeRow, smile }
}
