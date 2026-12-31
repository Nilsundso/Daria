import * as T from 'three'
import { armContact, stepPose, solveSteps } from './contacts.js'
import { seated } from './orders.js'
import { ball, box, cyl, group, ring, rod, moving, batch, shadow, material } from '../model.js'
const { sin, cos, PI } = Math
// Y, half width, depth and forward offset of each horizontal cross-section.
// Rings with a gentle oval profile keep sleeves, elbows and knees continuous.
function tailored(p, profiles, color) {
  const vertices = [],
    uv = [],
    indices = [],
    steps = 20
  for (const [j, [y, w, d, z = 0]] of profiles.entries()) {
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * 2 * PI
      vertices.push(w * sin(a), y, z + d * cos(a))
      uv.push(i / steps, j / (profiles.length - 1))
      if (j === 0) continue
      const u = (j - 1) * steps + i,
        v = (j - 1) * steps + ((i + 1) % steps)
      indices.push(u, v, u + steps, v, v + steps, u + steps)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const o = new T.Mesh(geo, material(color))
  p.add(o)
  return o
}
// All poses use the same local axes. Separate joint batches keep the elbows, knees
// and head mobile without duplicating character assets for each outfit.
export function avatar(person, style, marker = false) {
  const block = style === 'block',
    mini = style === 'zuhause',
    life = style === 'traum'
  const root = new T.Group()
  const joint = (p, x = 0, y = 0, z = 0) => moving(group(p, x, y, z))
  const body = joint(root),
    torso = joint(body)
  const { skin, hair, eyes } = person,
    suit = person.clothes[person.outfit]
  const { top, pants, shoe, cut } = suit
  const shade = (c, k) => new T.Color(c).multiplyScalar(k).getHex()
  const rim = shade(top, 0.68),
    blush = shade(skin, 0.77),
    sole = shade(shoe, 0.67)
  const round = (p, x, y, z, w, h, d, c) =>
    block ? box(p, x, y, z, w * 2, h * 2, d * 2, c) : ball(p, x, y, z, w, h, d, c)
  const soft = (p, x, y, z, w, h, d, c, r = 0.04) => box(p, x, y, z, w, h, d, c, block ? 0 : r)
  const leg = (life ? 0.838 : 0.73) * person.legs,
    upper = leg * 0.51,
    lower = leg - upper
  const ankle = block ? 0.1 : life ? 0.0745 : 0.0785
  const hip = leg + ankle,
    chest = person.build,
    width = (life ? 0.456 : 0.42) * person.shoulder
  const arms = [],
    legs = []
  const coat = cut === 4,
    dress = cut === 2 && suit.skirt
  body.position.y = hip
  torso.scale.x = chest
  root.scale.setScalar(person.height * (mini ? 0.82 : 1))
  const head = joint(torso, 0, life ? 0.836 : 0.865, 0.005)
  head.scale.set(((mini ? 1.32 : 1) * person.face) / chest, mini ? 1.28 : 1, mini ? 1.26 : 1)
  if (life) head.scale.multiplyScalar(0.9)
  round(head, 0, 0, 0, 0.234, 0.275, 0.219, skin)
  if (!block) round(head, 0, -0.093, 0.022, 0.209, 0.181, 0.192, skin)
  const eyeRow = joint(head, 0, -0.022, block ? 0.218 : 0.195)
  for (const s of [-1, 1]) {
    round(head, s * 0.225, -0.041, 0, 0.038, 0.058 * person.ears, 0.038, skin)
    if (life) round(head, s * 0.229, -0.04, 0.028, 0.024, 0.038 * person.ears, 0.013, blush)
    if (suit.pendant) round(head, s * 0.235, -0.095, 0.019, 0.016, 0.028, 0.016, 0xfac25d)
    const x = s * 0.091
    if (life) {
      // A shared blink pivot, with both eyes resting on the curved face.
      const orbit = group(eyeRow, x, 0, 0.005, s * 0.414)
      const h = person.eye
      round(orbit, 0, 0, -0.004, 0.055, 0.041 * h, 0.016, shade(skin, 0.84))
      round(orbit, 0, 0, 0.004, 0.046, 0.032 * h, 0.013, 0xfffcf4)
      round(orbit, -s * 0.005, 0.001, 0.012, 0.026, 0.029 * h, 0.008, eyes)
      round(orbit, -s * 0.005, 0.002, 0.017, 0.016, 0.019 * h, 0.005, 0x211c28)
      round(orbit, -s * 0.005 + 0.006, 0.011 * h, 0.022, 0.005, 0.006, 0.003, 0xffffff)
      for (let j = -4; j <= 4; j++) {
        const d = j / 4
        const lid = round(
          orbit,
          s * d * 0.04,
          (0.032 - 0.019 * d * d + 0.004 * d) * h,
          0.012 - 0.006 * d * d,
          0.011,
          0.0045,
          0.004,
          hair,
        )
        lid.rotation.z = s * (-d * 0.53 + 0.08)
      }
      const brow = group(head, x, 0.042, 0.195, s * 0.415)
      for (let j = 0; j < 3; j++) {
        const d = j - 1
        const stroke = round(
          brow,
          s * d * 0.025,
          0.004 * (1 - d * d),
          0,
          0.022,
          (0.008 - 0.0015 * d) * person.brow,
          0.006,
          hair,
        )
        stroke.rotation.z = -s * d * 0.29
      }
    } else {
      round(eyeRow, x, 0, 0.017, 0.041, 0.045 * person.eye, 0.017, 0xfffcf4)
      round(eyeRow, x, 0.001, 0.031, 0.027, 0.035 * person.eye, 0.011, eyes)
      round(eyeRow, x, 0.002, 0.04, 0.016, 0.024, 0.007, 0x211c28)
      round(eyeRow, x + 0.007, 0.014, 0.047, 0.007, 0.008, 0.003, 0xffffff)
      soft(
        head,
        x,
        0.048,
        block ? 0.228 : 0.207,
        0.079,
        0.014 * person.brow,
        0.017,
        hair,
        0.006,
      ).rotation.z = -s * 0.12
    }
    if (person.blush) {
      const cheek = round(
        head,
        s * 0.128,
        -0.078,
        block ? 0.224 : life ? 0.173 : 0.174,
        0.039,
        0.017,
        0.009,
        life ? new T.Color(skin).lerp(new T.Color(0xef7775), 0.44).getHex() : 0xe68c7f,
      )
      if (life) cheek.rotation.y = s * 0.62
    }
    if (person.freckles)
      for (let j = 0; j < 4; j++)
        round(
          head,
          s * (0.064 + j * 0.018),
          -0.075 + 0.007 * (j % 2),
          block ? 0.226 : 0.212 - j * 0.008,
          0.005,
          0.005,
          0.006,
          0x85402e,
        )
    if (person.glasses) {
      if (block) {
        for (const a of [-1, 1]) {
          soft(head, x, -0.016 + a * 0.061, 0.251, 0.151, 0.012, 0.014, 0x38283c)
          soft(head, x + a * 0.072, -0.016, 0.251, 0.012, 0.13, 0.014, 0x38283c)
        }
      } else ring(head, x, -0.015, 0.247, 0.067, 0.008, 0x38283c).rotation.x = 0
      soft(head, s * 0.209, -0.01, 0.133, 0.014, 0.014, 0.238, 0x38283c).rotation.y = -s * 0.37
    }
  }
  if (person.glasses) soft(head, 0, -0.01, 0.25, 0.056, 0.014, 0.012, 0x38283c)
  if (life) {
    round(head, 0, -0.047, 0.212, 0.018 * person.nose, 0.047, 0.015, skin).rotation.x = -0.19
    round(
      head,
      0,
      -0.074,
      0.224,
      0.025 * person.nose,
      0.019,
      0.022 * person.nose,
      shade(skin, 0.945),
    )
  } else round(head, 0, -0.076, 0.22, 0.025 * person.nose, 0.025, 0.023 * person.nose, blush)
  const smile = joint(head, 0, -0.136, block ? 0.225 : 0.206)
  for (const s of [-1, 1])
    soft(smile, s * 0.024, 0, 0, 0.054, 0.013 * person.lip, 0.014, 0x8e4243, 0.006).rotation.z =
      s * 0.235
  if (person.beard) {
    for (const s of [-1, 1]) round(head, s * 0.034, -0.112, 0.21, 0.044, 0.014, 0.013, hair)
    if (person.beard === 2) round(head, 0, -0.209, 0.096, 0.17, 0.082, 0.102, hair)
  }
  // Layer locks around a continuous swept cap. Silhouettes remain distinct at room scale.
  const h = person.style
  round(head, 0, 0.147, -0.023, 0.252, 0.173, 0.231, hair)
  round(head, 0, 0.05, -0.126, 0.236, 0.214, 0.137, hair)
  for (const s of [-1, 1]) {
    round(head, s * 0.217, 0.059, -0.015, 0.046, 0.138, 0.136, hair)
    if ([1, 2, 4].includes(h)) {
      round(head, s * 0.21, -0.117, -0.092, 0.078, h === 1 ? 0.26 : 0.17, 0.166, hair)
      if (!block)
        for (let j = 0; j < 4; j++)
          round(
            head,
            s * (0.21 + j * 0.012),
            -0.142,
            -0.014 + j * 0.03,
            0.039,
            0.23,
            0.08,
            shade(hair, 1 + j * 0.052),
          ).rotation.x = 0.19
    }
    if (h === 4) round(head, s * 0.245, 0.167, -0.114, 0.11, 0.115, 0.132, hair)
  }
  if (h === 3) round(head, 0, 0.302, -0.115, 0.144, 0.123, 0.143, hair)
  if (h === 5)
    for (let j = 0; j < 15; j++) {
      const a = (2 * PI * j) / 15
      round(
        head,
        sin(a) * 0.214,
        0.157 + sin(j * 3) * 0.035,
        cos(a) * 0.168,
        0.086,
        0.093,
        0.092,
        shade(hair, 1.08),
      )
    }
  for (let j = 0; j < 4; j++)
    round(
      head,
      -0.097 + j * 0.056,
      0.181 + j * 0.009,
      0.161 - j * 0.002,
      0.123,
      0.061,
      0.067,
      shade(hair, 1 + j * 0.07),
    ).rotation.z = block ? 0 : 0.46
  if (life) {
    // Directional strands, temples and sideburns follow the underlying cap.
    for (let j = 0; j < 11; j++) {
      const a = j / 10 - 0.45
      const lock = round(
        head,
        a * 0.396,
        0.209 - 0.19 * a * a,
        0.166 - 0.247 * a * a,
        0.061,
        0.092,
        0.057,
        shade(hair, 1.08 + 0.07 * (j % 3)),
      )
      lock.rotation.z = -0.49 + a * 0.52
    }
    for (const s of [-1, 1]) {
      round(head, s * 0.206, 0.071, 0.088, 0.035, 0.109, 0.046, hair).rotation.x = 0.26
      if ([1, 2, 4].includes(h)) {
        for (let l = 0; l < 4; l++) {
          const strand = round(
            head,
            s * (0.198 + l * 0.013),
            -0.115,
            0.076 - l * 0.017,
            0.043,
            0.15 + (h === 1 ? 0.108 : 0) + 0.025 * Math.cos(l),
            0.046,
            shade(hair, 1.12 + l * 0.074),
          )
          strand.rotation.z = 0.08 * s
          strand.rotation.x = -0.138
        }
      }
    }
  }
  round(torso, 0, 0.56, 0, 0.098, 0.141, 0.096, skin)
  if (block) soft(torso, 0, 0.296, 0, width, 0.55, 0.278, top)
  else if (life) {
    const sw = width * 0.51
    tailored(
      torso,
      [
        [-0.046, 0.029, 0.03],
        [-0.045, 0.21, 0.139],
        [0.03, 0.22, 0.142],
        [0.055, 0.231, 0.15],
        [0.107, 0.22, 0.139],
        [0.188, 0.197, 0.133],
        [0.291, 0.209, 0.141, 0.007],
        [0.402, sw + 0.01, 0.149, 0.01],
        [0.481, sw + 0.014, 0.132],
        [0.525, sw - 0.028, 0.112],
        [0.574, 0.109, 0.093],
        [0.582, 0.076, 0.073],
      ],
      top,
    )
    tailored(
      torso,
      [
        [-0.055, 0.224, 0.151],
        [-0.021, 0.224, 0.149],
        [0.001, 0.212, 0.14],
      ],
      rim,
    )
    for (const y of [0.022, 0.038])
      tailored(
        torso,
        [
          [y, 0.224, 0.147],
          [y + 0.005, 0.224, 0.147],
        ],
        shade(top, 1.26),
      )
    if (cut === 0) {
      const cream = 0xffdb9c
      for (const s of [-1, 1]) {
        const stitch = round(torso, 0.081 + s * 0.015, 0.435, 0.155, 0.014, 0.026, 0.008, cream)
        stitch.rotation.z = -s * 0.69
      }
      tailored(
        torso,
        [
          [0.349, 0.218, 0.153, 0.008],
          [0.369, 0.231, 0.157, 0.008],
        ],
        shade(top, 1.31),
      )
      tailored(
        torso,
        [
          [0.377, 0.234, 0.157, 0.008],
          [0.384, 0.234, 0.157, 0.008],
        ],
        shade(top, 1.31),
      )
    }
    tailored(
      torso,
      [
        [-0.092, 0.182, 0.123],
        [-0.054, 0.215, 0.143],
        [0.04, 0.192, 0.124],
      ],
      pants,
    )
  } else {
    // cyl already applies the garment's radius on both horizontal axes.
    cyl(torso, 0, 0.28, 0, 0.213, 0.48, top, width * 0.52, 18).scale.z *= 0.65
    round(torso, 0, 0.48, 0, width * 0.54, 0.117, 0.148, top)
    round(torso, 0, 0.078, 0, 0.216, 0.078, 0.147, top)
  }
  if (!life) soft(torso, 0, 0.058, 0, 0.415, 0.045, 0.268, rim, 0.02)
  if (coat) {
    soft(torso, 0, 0.532, 0, 0.496, 0.126, 0.371, 0xe1aa5d, 0.058)
    soft(torso, -0.112, 0.38, 0.16, 0.085, 0.287, 0.049, 0xd99041)
    for (let i = 0; i < 3; i++)
      soft(torso, 0, 0.182 + 0.102 * i, 0, width + 0.02, 0.029, 0.312, rim)
  } else {
    if (!block) ring(torso, 0, 0.565, 0, 0.119, 0.019, rim).scale.z = 0.81
    if (cut === 3)
      for (let i = 0; i < 3; i++)
        round(torso, 0, 0.196 + 0.124 * i, 0.143, 0.015, 0.015, 0.014, 0xffe6ce)
    if (cut === 1)
      for (let i = 0; i < 2; i++) soft(torso, 0, 0.343 + 0.075 * i, 0.14, 0.32, 0.034, 0.02, shoe)
    if (suit.pendant) {
      for (const s of [-1, 1])
        rod(torso, [s * 0.088, 0.57, 0.091], [0, 0.395, 0.158], 0.006, 0xffc460)
      round(torso, 0, 0.389, 0.166, 0.027, 0.033, 0.009, 0xffc460)
    }
  }
  if (suit.skirt) {
    if (block) soft(torso, 0, -0.086, 0, 0.52, 0.33, 0.324, pants)
    else cyl(torso, 0, -0.093, 0, 0.313, dress ? 0.4 : 0.32, pants, 0.197).scale.z *= 0.66
  }
  for (const s of [-1, 1]) {
    const a = joint(torso, s * (width * 0.5 + 0.02), 0.465, 0),
      fore = joint(a, 0, life ? -0.303 : -0.27, 0)
    const thick = 0.136 * person.muscle
    if (life) {
      const r = thick * 0.57,
        cuff = coat || cut === 3
      tailored(
        a,
        [
          [-0.329, 0.047, 0.05],
          [-0.291, 0.066, 0.071],
          [-0.233, r, 0.086],
          [-0.155, r + 0.003, 0.088],
          [-0.027, 0.073, 0.082],
          [0.011, 0.033, 0.031],
        ],
        cuff ? top : skin,
      )
      const len = cuff ? 0.304 : 0.133
      tailored(
        a,
        [
          [-len, r + 0.016, 0.093],
          [-len + 0.058, r + 0.024, 0.103],
          [-0.018, r + 0.027, 0.104],
          [0.041, 0.088, 0.088],
          [0.071, 0.053, 0.069],
          [0.082, 0.01, 0.01],
        ],
        top,
      )
      tailored(
        a,
        [
          [-len - 0.014, r + 0.018, 0.096],
          [-len + 0.014, r + 0.022, 0.101],
        ],
        rim,
      )
      tailored(
        fore,
        [
          [-0.287, 0.048, 0.045],
          [-0.199, 0.056, 0.055],
          [-0.097, 0.071, 0.073],
          [-0.029, 0.073, 0.074],
          [0.032, 0.053, 0.051],
          [0.051, 0.021, 0.022],
        ],
        cuff ? top : skin,
      )
      if (cuff)
        tailored(
          fore,
          [
            [-0.285, 0.053, 0.05],
            [-0.242, 0.058, 0.059],
          ],
          rim,
        )
      round(fore, 0, -0.325, 0.012, 0.052, 0.09, 0.063, skin)
      round(fore, -s * 0.032, -0.309, 0.065, 0.028, 0.049, 0.028, skin).rotation.x = -0.42
      for (let j = 0; j < 4; j++)
        round(
          fore,
          -s * 0.007,
          -0.368,
          -0.024 + j * 0.022,
          0.035,
          0.046 + 0.008 * Math.cos(j),
          0.017,
          skin,
        )
    } else {
      soft(a, 0, -0.127, 0, thick, 0.343, 0.153, coat ? top : skin, 0.066)
      soft(a, 0, -0.066, 0, thick + 0.041, coat ? 0.32 : 0.212, 0.193, top, 0.072)
      soft(fore, 0, -0.126, 0, 0.123, 0.29, 0.135, coat || cut === 3 ? top : skin, 0.057)
      round(fore, 0, -0.284, 0, 0.067, 0.087, 0.07, skin)
    }
    if (suit.pendant) soft(fore, 0, -0.204, 0, 0.138, 0.034, 0.14, 0xd9a343)
    fore.name = s === 1 ? 'forearm-positive' : 'forearm-negative'
    arms.push({ a, fore, s })
    const thigh = joint(body, s * 0.107 * chest, 0, 0),
      shin = joint(thigh, 0, -upper, 0),
      foot = joint(shin, 0, -lower, 0)
    foot.name = s === 1 ? 'ankle-positive' : 'ankle-negative'
    if (life) {
      const bare = cut === 1 || suit.skirt,
        denim = bare ? skin : pants
      const r = 0.103 * chest
      tailored(
        thigh,
        [
          [-upper - 0.036, r * 0.65, 0.071],
          [-upper + 0.022, r * 0.86, 0.096],
          [-upper + 0.173, r, 0.108],
          [-0.116, r * 1.05, 0.126],
          [-0.056, r, 0.116],
          [-0.023, 0.84 * r, 0.105],
          [0.037, 0.066, 0.099],
        ],
        denim,
      )
      if (cut === 1)
        tailored(
          thigh,
          [
            [-0.233, 0.114 * chest, 0.131],
            [-0.047, 0.118 * chest, 0.132],
            [0, 0.098 * chest, 0.111],
          ],
          pants,
        )
      tailored(
        shin,
        [
          [-lower + 0.017, r * 0.67, 0.065],
          [-lower + 0.07, r * 0.72, 0.077],
          [-lower + 0.178, r * 0.79, 0.09, -0.014],
          [-0.124, r * 0.89, 0.103, -0.012],
          [-0.02, r * 0.863, 0.092],
          [0.038, r * 0.82, 0.089],
          [0.068, r * 0.58, 0.067],
        ],
        denim,
      )
      tailored(
        shin,
        [
          [-lower + 0.039, r * 0.786, 0.079],
          [-lower + 0.084, r * 0.81, 0.086],
        ],
        bare ? shoe : shade(pants, 1.33),
      )
      soft(foot, 0, 0.009, 0.05, 0.172, 0.127, 0.292, shoe, 0.058)
      soft(foot, 0, -0.051, 0.05, 0.186, 0.047, 0.301, sole, 0.021)
      round(foot, 0, 0.008, 0.128, 0.089, 0.056, 0.081, shoe)
      for (let j = 0; j < 3; j++)
        soft(
          foot,
          0,
          0.076 - j * 0.004,
          0.067 + j * 0.026,
          0.109,
          0.011,
          0.014,
          shade(shoe, 0.54),
          0.005,
        )
    } else {
      soft(
        thigh,
        0,
        -upper * 0.43,
        0,
        0.199 * chest,
        upper * 1.23,
        0.222,
        cut === 1 || suit.skirt ? skin : pants,
        0.086,
      )
      if (cut === 1)
        soft(thigh, 0, -upper * 0.34, 0, 0.21 * chest, upper * 0.9, 0.239, pants, 0.042)
      soft(
        shin,
        0,
        -lower * 0.46,
        0,
        0.161 * chest,
        lower * 1.16,
        0.179,
        cut === 1 || suit.skirt ? skin : pants,
        0.069,
      )
      soft(foot, 0, 0.012, 0.044, 0.183, 0.137, 0.292, shoe, 0.059)
      soft(foot, 0, -0.054, 0.044, 0.19, 0.049, 0.299, sole, 0.019)
    }
    legs.push({ thigh, shin, foot, s })
  }
  // Props follow a wrist or the chest and share their owner's pose.
  const book = joint(torso, 0, 0.305, 0.276),
    pad = joint(torso, 0, 0.285, 0.289)
  const mug = joint(arms[1].fore, 0, -0.291, 0.124),
    brush = joint(arms[1].fore, 0, -0.305, 0.087)
  for (const s of [-1, 1]) {
    const page = group(book, s * 0.092, 0, 0, -s * 0.26)
    soft(page, 0, 0, 0, 0.198, 0.237, 0.035, 0x964033, 0.006)
    soft(page, 0, 0.004, -0.02, 0.191, 0.221, 0.02, 0xffe6bc, 0.005)
    soft(pad, s * 0.117, 0, 0, 0.137, 0.101, 0.112, 0x263344, 0.045)
    for (const j of [-1, 1])
      round(pad, s * 0.11 + j * 0.023, 0.051, 0, 0.016, 0.009, 0.016, j === 1 ? 0xea6856 : 0x97cfd5)
  }
  soft(pad, 0, 0.015, 0, 0.21, 0.075, 0.097, 0x526576)
  cyl(mug, 0, 0, 0, 0.058, 0.159, 0x439c95, 0.077)
  cyl(mug, 0, 0.081, 0, 0.069, 0.004, 0x6a4830)
  ring(mug, 0.077, 0, 0, 0.048, 0.011, 0x439c95).rotation.x = 0
  soft(brush, 0, 0, 0, 0.017, 0.217, 0.024, 0xef9944, 0.006)
  soft(brush, 0, 0.091, 0.012, 0.024, 0.055, 0.041, 0xfff9dd)
  book.rotation.x = -0.57
  const halo = joint(root)
  shadow(halo, 0, 0, 1.12, 0.86, 0.036)
  const active = joint(halo)
  if (marker) {
    ring(active, 0, 0.041, 0, 0.385, 0.017, 0xffcc66)
    ring(active, 0, 0.043, 0, 0.352, 0.008, 0xffffee)
  }
  root.updateMatrixWorld(true)
  batch(root)
  const hands = arms.map((arm) => armContact(torso, arm, life))
  const stride = Math.min(0.55 / root.scale.y, leg * 0.78)
  let phase = 0,
    motion = 0,
    walkingRoute = false
  function pose(t, dt, speed, act = 'idle', progress = 0, frame = null) {
    const moving = speed > 0.00001
    if (walkingRoute && !frame?.walking) motion = 0
    walkingRoute = !!frame?.walking
    phase = walkingRoute
      ? (frame.phase + 0.5) % 2
      : (phase + (dt * speed) / (stride * root.scale.y)) % 2
    const weight = dt > 0 ? Math.min(1, dt * 11) : 1
    motion = T.MathUtils.lerp(motion, moving ? 1 : 0, weight)
    const dance = act === 'dance',
      sit = seated(act)
    const sleep = act === 'sleep',
      wave = act === 'wave',
      reach = [
        'prepare',
        'bake',
        'cook',
        'portion',
        'water',
        'wash',
        'pet',
        'drink',
        'brush',
        'eat',
      ].includes(act)
    const blend = frame
      ? frame.weight
      : act === 'idle'
      ? 0
      : T.MathUtils.smoothstep(Math.min(progress, 1 - progress), 0, 0.19)
    const swing = cos(phase * PI) * motion * 0.52
    book.visible = act === 'read' && blend > 0.45
    pad.visible = act === 'play' && blend > 0.45
    mug.visible = act === 'drink' && blend > 0.45
    brush.visible = act === 'brush' && blend > 0.45
    halo.visible = !(sit || sleep) || blend < 0.1
    body.position.y = hip
    body.rotation.x = sleep ? -PI * 0.5 * blend : 0
    torso.rotation.y = dance ? sin(t * 5) * 0.49 * blend : -swing * 0.28
    torso.rotation.z = dance ? cos(t * 6) * 0.17 * blend : life ? 0.02 * sin(0.93 * t) : 0
    torso.rotation.x = ['water', 'pet'].includes(act) ? 0.43 * blend : 0
    head.rotation.y = 0.093 * sin(t * 1.44)
    head.rotation.x = 0.043 * sin(t * 2.35) + (sit ? 0.159 * blend : 0)
    torso.position.y = life ? 0.008 * sin(t * 2.35) : 0
    eyeRow.scale.y = sleep && blend > 0.65 ? 0.08 : Math.abs((t % 4) - 2) < 0.073 ? 0.09 : 1
    smile.scale.x = dance || wave || act === 'hold' || act === 'hug' ? 1 + 0.34 * blend : 1
    smile.scale.y = 1
    for (const { a, fore, s } of arms) {
      // Reset all axes, including twist left by the previous frame's IK.
      a.rotation.y = fore.rotation.y = 0
      a.rotation.z = s * (dance ? 1 + sin(t * 4 + s) * 0.67 : 0.097)
      a.rotation.x = reach ? -0.88 - 0.22 * sin(t * 5 + s) : sit ? -0.82 : s * swing
      fore.rotation.x = reach ? -1 + 0.42 * sin(t * 4) : sit ? -0.66 : -0.15 - motion * 0.23
      fore.rotation.z = 0
      if (wave && s === 1) {
        a.rotation.z = 2.19 + 0.078 * sin(t * 4)
        fore.rotation.z = 0.82 + 0.48 * sin(t * 8)
      }
      if (act === 'read' || act === 'play') {
        a.rotation.x = -0.53
        fore.rotation.x = -1.24
        fore.rotation.z = -s * 0.36
      }
      if (act === 'hug') {
        a.rotation.x = -0.63
        a.rotation.z = s * 0.18
        fore.rotation.x = -0.57
        fore.rotation.z = -s * 0.44
      }
      if (act === 'drink' || act === 'brush') {
        if (s === 1) {
          a.rotation.x = -0.539
          fore.rotation.x = -1.88 - 0.27 * sin(4 * t)
          fore.rotation.z = -0.52
        } else {
          a.rotation.x = -0.055
          fore.rotation.x = -0.164
        }
      }
      if (act === 'jump') {
        a.rotation.z = s * 1.17
        fore.rotation.x = -0.45
      }
      if (blend < 1) {
        const idleArm = s * swing + (life ? 0.056 * sin(t * 1.38 + s) : 0)
        a.rotation.x = T.MathUtils.lerp(idleArm, a.rotation.x, blend)
        a.rotation.z = T.MathUtils.lerp(s * 0.097, a.rotation.z, blend)
        fore.rotation.x = T.MathUtils.lerp(
          -0.15 - motion * 0.23 - (life ? 0.113 : 0),
          fore.rotation.x,
          blend,
        )
        fore.rotation.z *= blend
      }
    }
    if (frame) {
      torso.rotation.x += frame.lean
      head.rotation.x -= frame.lean * 0.4
      halo.visible = !!frame.walking
      if (frame.walking) body.position.y = frame.height / root.scale.y
      solveSteps(legs, root.scale.y, upper, lower, frame)
      return
    }
    if (!block) {
      stepPose(legs, body, upper, lower, phase, stride, motion, ankle)
    }
    if (sit) body.position.y -= upper * blend
    if (dance) body.position.y += 0.077 * Math.abs(sin(t * 5)) * blend
    for (const { thigh, shin, foot, s } of legs) {
      if (block) {
        thigh.rotation.x = -s * swing
        shin.rotation.x = Math.max(0, -sin(phase * PI) * s) * motion * 0.57
      }
      if (sit || dance) {
        const angle = sit ? -PI * 0.5 : -0.28 + 0.26 * sin(t * 5 + s)
        thigh.rotation.x = T.MathUtils.lerp(thigh.rotation.x, angle, blend)
        shin.rotation.x = T.MathUtils.lerp(shin.rotation.x, sit ? PI * 0.5 : 0.36, blend)
        foot.rotation.x *= 1 - blend
      }
      if (act === 'jump') {
        thigh.rotation.x = -0.57 + s * 0.27
        shin.rotation.x = 0.87 + s * 0.17
      }
    }
  }
  return {
    root,
    pose,
    active,
    head,
    torso,
    smile,
    halo,
    hands,
    dimensions: {
      scale: root.scale.y,
      width: 0.107 * chest * root.scale.y,
      upper: upper * root.scale.y,
      lower: lower * root.scale.y,
      ankle: ankle * root.scale.y,
    },
    support(key) {
      if (key === 'sleep') return (hip - 0.15) * root.scale.y
      return seated(key) ? (hip - upper - 0.096) * root.scale.y : 0
    },
    dispose() {
      root.removeFromParent()
      // Batches are owned by this rig. Materials and source primitives are shared.
      root.traverse((m) => {
        if (m.isMesh) m.geometry.dispose()
      })
    },
  }
}
