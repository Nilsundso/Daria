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
function profile(y, p) {
  const end = skull.length - 1
  // Arc-length changes rapidly around the chin. Ease back into the regular
  // sections with matching slope at y = -0.71.
  const u = Math.max(0, (1 + y) / 0.29)
  const jaw = u < 1 ? -1 + 0.29 * (u + 0.49 * sqrt(u) * (1 - u) ** 2) : y
  const r = T.MathUtils.clamp(((jaw + 1) * end) / 2, 0, end)
  const n = Math.min(end - 1, Math.floor(r)),
    t = r - n
  const a = skull[Math.max(0, n - 1)],
    b = skull[n],
    c = skull[n + 1],
    d = skull[Math.min(n + 2, end)]
  const shape = b.map(
    (val, i) =>
      val +
      0.5 *
        t *
        (c[i] -
          a[i] +
          t * (2 * a[i] - 5 * val + 4 * c[i] - d[i] + t * (-a[i] + 3 * val - 3 * c[i] + d[i]))),
  )
  const width = (p.jaw ?? 1) - 1
  shape[0] *= 1 + width * 0.67 * bell((y + 0.746) / 0.342)
    + ((p.cheek ?? 1) - 1) * 0.17 * bell((y + 0.32) / 0.18)
  shape[1] += width * 0.1 * bell((y + 0.81) / 0.15)
  return shape
}
const eyeY = -0.058
function relief(x, y, p) {
  const nose = p.nose
  const u = abs(x),
    n = x / nose
  const cheek = 0.068 * (p.cheek ?? 1) ** 1.65 * bell((u - 0.37) / 0.225) * bell((y + 0.292) / 0.17)
  const socket = -0.048 * bell((u - 0.324) / 0.188) * bell((y - eyeY) / 0.119)
  const brow = 0.036 * bell((u - 0.31) / 0.274) * bell((y - 0.069) / 0.085)
  const bridge = (0.097 + 0.031 * nose) * bell(n / 0.091) * bell((y + 0.225) / 0.284)
  const tip = 0.131 * nose * bell(n / 0.116) * bell((y + 0.4) / 0.093)
  const wing = 0.088 * bell((abs(n) - 0.115) / 0.062) * bell((y + 0.438) / 0.059)
  const lips = 0.041 * bell(x / 0.244) * bell((y + 0.605) / 0.1)
  const chin = 0.028 * bell(x / 0.236) * bell((y + 0.823) / 0.107)
  const groove = 0.014 * bell(x / 0.034) * bell((y + 0.527) / 0.061)
  return cheek + socket + brow + bridge + tip + wing + lips + chin - groove
}
function faceDepth(x, y, p, section = profile(y, p)) {
  const [w, front, back] = section
  const z = sqrt(Math.max(0, 1 - (x / w) ** 2))
  return (
    (back + front) / 2 +
    (front - back) * 0.5 * (z + 0.28 * z * (1 - z)) +
    relief(x, y, p) * smooth(z, 0, 0.4)
  )
}

function face(head, p) {
  const skin = new T.Color(p.skin),
    tint = new T.Color(0xd55148),
    hair = new T.Color(p.hair)
  surface(
    head,
    96,
    68,
    (u, v) => {
      // Concentrate samples around the eyes, nostrils and mouth.
      const a = 2 * PI * u,
        y = v <= 0.72 ? (v / 0.72) * 1.21 - 1 : 0.21 + ((v - 0.72) * 0.79) / 0.28
      const section = profile(y, p),
        [w, front, back] = section
      const x = sin(a) * w,
        z =
          cos(a) > 0
            ? faceDepth(x, y, p, section)
            : (front + back + (front - back) * cos(a)) / 2
      const cheek = bell((abs(x) - 0.412) / 0.19) * bell((y + 0.304) / 0.128)
      const socket = bell((abs(x) - 0.308) / 0.24) * bell((y - eyeY - 0.026) / 0.1)
      const shadow =
        0.24 * bell((y + 0.48) / 0.037) * bell(x / 0.14) +
        0.2 * bell((y + 0.703) / 0.046) * bell(x / 0.15)
      const f = smooth(cos(a), 0, 0.47)
      const c = skin
        .clone()
        .lerp(tint, (p.blush ? 0.36 : 0.105) * cheek * f)
        .multiplyScalar(1.015 - 0.108 * (1 - v) - f * (0.34 * socket + shadow))
      if (p.beard === 2) {
        const edge = -0.755 + abs(x) * 0.63 - 0.1 * bell((abs(x) - 0.25) / 0.15)
        c.lerp(hair, (1 - smooth(y, edge - 0.05, edge + 0.016)) * smooth(z, -0.38, 0.03) * 0.9)
      }
      return [x, y, z, c]
    },
    true,
  )
}
// The lid and lip strips each form one moving batch. Attach the displacement
// after merging so their vertex colours and the shared material stay intact.
function morph(group, offsets) {
  let mesh
  return (value) => {
    if (!mesh) {
      mesh = group.children.find((o) => o.isMesh)
      const g = mesh.geometry
      g.morphTargetsRelative = true
      g.morphAttributes.position = [new T.Float32BufferAttribute(offsets, 3)]
      mesh.updateMorphTargets()
      offsets.length = 0
    }
    mesh.morphTargetInfluences[0] = value
  }
}

function eyes(head, p) {
  const eyes = moving(group(head))
  const lids = moving(group(head))
  const brows = moving(group(head))
  const lift = []
  const deltas = []
  const depth = (x, y) => faceDepth(x, y, p)
  const liner = tone(p.hair, 0.2).lerp(new T.Color(0x291e26), 0.64)
  const shadow = new T.Color([0x784443, 0x893759, 0xb65a43, 0x54254f][p.makeup ?? 0])
  const h = p.eye,
    tilt = 0.009 + ((p.tilt ?? 1) - 1) * 0.126,
    x0 = 0.306,
    r = 0.166
  function arch(t, v) {
    return eyeY + tilt * t + (1 - t * t) * h * (-0.055 + 0.136 * v)
  }
  function cornea(t, y) {
    const aperture = (1 - t * t) * h
    const v = (y - eyeY - tilt * t + 0.055 * aperture) / Math.max(0.001, 0.136 * aperture)
    return depth(x0 + t * r, y) + 0.012 + 0.028 * (1 - t * t) * Math.max(0, 4 * v * (1 - v))
  }
  for (const s of [-1, 1]) {
    const white = new T.Color(0xfffaf7)
    surface(
      eyes,
      24,
      8,
      (u, v) => {
        const t = 2 * u - 1,
          y = arch(t, v)
        const light = 1 - 0.26 * t ** 4 - 0.36 * v ** 3
        return [s * (x0 + t * r), y, cornea(t, y), white.clone().multiplyScalar(light)]
      },
      false,
      s < 0,
    )
    const iris = new T.Color(p.eyes)
    const pupil = new T.Color(0x171421)
    const radius = 0.078 * sqrt(h)
    surface(
      eyes,
      36,
      13,
      (u, v) => {
        const a = u * 2 * PI
        const x = x0 - 0.01 + cos(a) * radius * v,
          t = (x - x0) / r
        const y = T.MathUtils.clamp(eyeY + 0.014 + sin(a) * radius * v, arch(t, 0), arch(t, 1))
        const fleck = (0.18 * cos(15 * a) + 0.12 * sin(11 * a)) * v
        const c = iris
          .clone()
          .multiplyScalar(1.48 - 0.88 * sin(a) + fleck)
          .lerp(pupil, 1 - smooth(v, 0.46, 0.55) + 0.92 * smooth(v, 0.8, 0.97))
        return [s * x, y, cornea(t, y) + 0.004, c]
      },
      true,
      s > 0,
    )
    for (const [dx, v, size] of [[-0.032, 0.737, 0.014], [0.026, 0.31, 0.006]]) {
      const t = (dx * s - 0.01) / r,
        y = arch(t, v)
      ball(eyes, s * (x0 + t * r), y, cornea(t, y) + 0.006, size, size, 0.005, 0xffffff)
    }

    // Upper and lower lids slide over a stationary iris. Both meet along the
    // same curved line, just below the pupil. The crease stays on the face.
    for (const upper of [false, true]) {
      const rows = upper ? 8 : 5
      surface(
        lids,
        28,
        rows,
        (u, v) => {
          const t = u * 2 - 1,
            x = x0 + t * r,
            q = upper ? v : 1 - v,
            bow = 1 - t * t,
            side = upper ? 1 : -1
          const edge = arch(t, upper ? 1 : 0)
          const line = eyeY + tilt * t - 0.022 * bow * h
          const width = (upper ? 0.017 + (p.makeup ? 0.012 : 0) : 0.008) * (0.37 + u) * (1 - 0.39 * t * t)
          const row = Math.round(q * rows)
          const k = Math.max(0, (row - 1) / (rows - 1))
          const offset = side * (row ? width + (upper ? 0.068 : 0.04) * bow * k : -0.007)
          const y = edge + offset
          const endY = y + (line - edge) * (1 - k)
          const z = depth(x, y) + 0.022 * (1 - k) + 0.003
          const endZ = depth(x, endY) + (0.023 + 0.04 * bow) * (1 - k * k) + 0.003
          deltas.push(0, endY - y, endZ - z)
          const c = tone(p.skin, 0.98)
          if (row <= 1) c.copy(upper ? liner : tone(p.skin, 0.54))
          else if (upper) c.lerp(shadow, (p.makeup ? 0.65 : 0.34) * (1 - k ** 3) * bow)
          if (upper && row === rows - 2) c.multiplyScalar(0.73)
          return [s * x, y, z, c]
        },
        false,
        s < 0,
      )
    }
    surface(
      brows,
      24,
      4,
      (u, v) => {
        const x = 0.117 + u * 0.416
        const y =
          0.096 + 0.065 * sin(u * 2.83) + 0.029 * u - 0.049 * u ** 6 +
          tilt * (u - 0.2) +
          (v - 0.5) * 0.072 * p.brow * (1 - u ** 3) * (0.57 + 0.43 * smooth(u, 0, 0.18))
        const c = tone(p.hair, 0.64 + 0.25 * v + 0.13 * sin(73 * u - 4 * v))
        const dy = 0.038 - 0.023 * u ** 3
        lift.push(0, dy, depth(x, y + dy) - depth(x, y))
        return [s * x, y, depth(x, y) + 0.008 + 0.009 * sin(PI * v), c]
      },
      false,
      s < 0,
    )
  }
  return { eyes, close: morph(lids, deltas), raise: morph(brows, lift) }
}

function lips(head, p) {
  const y0 = -0.617,
    z0 = faceDepth(0, y0, p) + 0.017
  const smile = moving(group(head, 0, y0, z0))
  const deltas = []
  const pigment = new T.Color([0xa33843, 0xb04260, 0xda4b37, 0x902547][p.makeup ?? 0])
  const vermilion = new T.Color(p.skin).lerp(pigment, p.makeup ? 0.88 : 0.54)
  for (const top of [true, false]) {
    surface(smile, 32, 7, (u, v) => {
      const t = 2 * u - 1,
        x = 0.213 * t * (p.mouth ?? 1),
        edge = 1 - t * t
      const seam = 0.026 * t * t + 0.004 * cos(PI * t * 2)
      const height = p.lip * (top ? 0.034 + 0.024 * bell((abs(t) - 0.31) / 0.19) : 0.068)
      const y = seam + edge * height * (top ? v : v - 1)
      const z = faceDepth(x, y0 + y, p) - z0 + 0.012 + 0.024 * edge * sin(PI * v)
      const dx = x * 0.108,
        dy = 0.051 * t * t - 0.003 * edge
      deltas.push(dx, dy, faceDepth(x + dx, y0 + y + dy, p) - faceDepth(x, y0 + y, p))
      const k = top ? 0.49 + 0.38 * v : 0.88 + 0.48 * sin(v * PI) - 0.52 * v ** 5
      return [x, y, z, vermilion.clone().multiplyScalar(k)]
    })
  }
  return { smile, curve: morph(smile, deltas) }
}
export function dreamFace(head, p, suit) {
  face(head, p)
  const gaze = eyes(head, p),
    mouth = lips(head, p)
  const depth = (x, y) => faceDepth(x, y, p)
  for (const s of [-1, 1]) {
    const ear = group(head, s * 0.702, -0.227, -0.038, s * 0.38)
    ear.scale.y = p.ears
    ball(ear, 0, 0, 0, 0.097, 0.171, 0.071, p.skin)
    ball(ear, 0, 0, 0.041, 0.067, 0.117, 0.037, tone(p.skin, 0.65).getHex())
    sweep(
      ear,
      [[s * 0.021, -0.084, 0.063], [s * 0.053, 0.015, 0.061], [s * 0.029, 0.101, 0.057], [-s * 0.033, 0.078, 0.061]],
      (t) => 0.018 * sin(t * PI) ** 0.5,
      p.skin,
    )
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
  hairstyle(head, p, depth)

  // Derive every weight from the current action and clock, including after a
  // jump in simulation time. The editor can preview a face without moving limbs.
  function express(t, act, weight) {
    const joy = ['dance', 'wave', 'hold', 'hug', 'cuddle'].includes(act) ? weight : 0
    const focus = ['read', 'cook', 'prepare', 'bake', 'portion', 'play'].includes(act) ? weight : 0
    const rest = act === 'sleep' ? weight : 0
    const tick = t % 4
    const blink = smooth(tick, 1.89, 1.985) * (1 - smooth(tick, 2.025, 2.17))
    const closed = Math.max(blink, smooth(rest, 0.42, 0.91), joy * 0.23 + focus * 0.18)
    gaze.close(closed)
    gaze.eyes.visible = closed < 0.97
    gaze.raise(joy - 0.64 * focus - 0.43 * rest)
    mouth.curve(joy - focus * 0.49 - rest * 0.62)
  }
  return { smile: mouth.smile, express }
}
