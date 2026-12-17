import * as T from 'three'
import {
  scene,
  box,
  ball,
  rod,
  cyl,
  ring,
  group,
  moving,
  shadow,
  glow,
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
  leaf,
  pi,
  sin,
  cos,
  state,
  material,
  ticks,
} from './model.js'
import { heart, pattern } from './decor.js'

export const seasons = ['Frühling', 'Sommer', 'Herbst', 'Winter']
const grass = pattern('#90b768', (c, n) => {
  for (let i = 0; i < 5500; i++) {
    c.fillStyle = i % 2 ? '#ffeb9a3a' : '#506a3033'
    c.fillRect(random() * n, random() * n, 2 + random() * 5, 3)
  }
})
const foliage = [0x86b245, 0x598a44, 0x387448].map((color) => {
  const m = new T.MeshStandardMaterial({ color })
  m.userData.live = true
  return m
})
let holiday
const now = new Date(),
  date = (now.getMonth() + 1) * 100 + now.getDate()
state.season = Math.floor(((now.getMonth() + 10) % 12) / 3)
export function season(i) {
  state.season = i
  if (holiday)
    holiday.visible = date === 818 || date === 214 || i === Math.floor(((now.getMonth() + 10) % 12) / 3)
  grass.color.set([0xffffc5, 0xf3ffde, 0xffcb77, 0xffffff][i])
  grass.map = i === 3 ? null : grass.userData.map
  grass.needsUpdate = true
  foliage.forEach((m, k) =>
    m.color.set(
      [
        [0xaccc60, 0x739c48, 0x458456],
        [0x86b245, 0x598a44, 0x387448],
        [0xe29d36, 0xc45c31, 0x944336],
        [0xf0f6fa, 0x77a596, 0x366857],
      ][i][k],
    ),
  )
}
function animal(p, x, z, hippo, scale, phase) {
  const color = hippo ? 0x9388a3 : milk,
    snout = hippo ? 0xb59db0 : 0xf2aca0
  const g = group(p, x, 0, z, 0, hippo ? 'hippo' : 'cow')
  g.scale.setScalar(scale)
  g.userData.soft = true
  shadow(g, 0, 0, 3.14, 1.81)
  const body = group(g, 0, 0.76, 0)
  ball(body, 0, 0, 0, 0.795, 0.5, 0.5, color)
  const head = group(body, 0.62, 0.18, 0)
  ball(head, 0.21, 0, 0, 0.42, 0.424, 0.425, color)
  ball(head, 0.545, -0.14, 0, 0.316, 0.242, hippo ? 0.485 : 0.36, snout)
  for (const s of [-1, 1]) {
    ball(head, 0.781, -0.061, s * 0.165, 0.048, 0.045, 0.042, walnut)
    ball(head, 0.111, 0.251, s * 0.365, 0.084, 0.162, 0.126, color).rotation.x = 0.74 * s
    ball(head, 0.164, 0.27, s * 0.389, 0.044, 0.116, 0.085, rose).rotation.x = 0.74 * s
    if (hippo) {
      ball(head, 0.349, 0.221, s * 0.24, 0.151, 0.147, 0.13, color)
      ball(head, 0.637, -0.33, s * 0.241, 0.053, 0.085, 0.064, milk)
    } else {
      cyl(head, 0.082, 0.384, s * 0.211, 0.068, 0.216, ivory, 0.012).rotation.x = 0.43 * s
      ball(body, -0.314, 0.094, 0.405 * s, 0.27, 0.273, 0.098, ink)
      ball(body, 0.226, -0.096, 0.45 * s, 0.153, 0.177, 0.061, ink)
      ball(head, 0.38, 0.111, -0.245, 0.164, 0.199, 0.166, ink)
    }
    const y = hippo ? 0.246 : 0.095
    ball(head, 0.481, y, s * 0.244, 0.064, 0.076, 0.061, ink)
    ball(head, 0.532, y + 0.021, s * 0.266, 0.021, 0.022, 0.021, milk)
  }
  if (!hippo) {
    ball(body, -0.071, 0.411, 0.043, 0.32, 0.115, 0.301, ink)
    cyl(body, 0.583, 0.11, 0, 0.361, 0.134, rust).rotation.z = 1.28
    ball(body, 0.613, -0.245, 0.012, 0.09, 0.11, 0.088, gold)
    rod(body, [-0.69, 0.105, 0], [-0.929, -0.348, 0], 0.035, ivory)
    ball(body, -0.93, -0.358, 0, 0.079, 0.119, 0.068, ink)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const leg = group(body, 0.46 * a, -0.178, 0.268 * b)
        cyl(leg, 0, -0.262, 0, 0.102, 0.496, color, 0.154, 12)
        ball(leg, 0, -0.506, 0, 0.126, 0.089, 0.111, ink)
        moving(
          leg,
          (t) => (leg.rotation.z = a * b * 0.33 * sin(5 * t + phase) * Math.abs(cos(t * 0.42 + phase))),
        )
      }
  }
  moving(head, (t) => {
    head.rotation.z = hippo ? 0.087 * sin(t + phase) : -0.48 + 0.55 * cos(0.84 * t + 2 * phase)
    head.rotation.y = -0.146 + 0.13 * sin(t + phase)
  })
  moving(g, (t) => {
    const a = t * (hippo ? 0.39 : 0.42) + phase
    g.position.x = x + (hippo ? 0.97 : 1.04) * sin(a)
    g.position.z = z + (hippo ? 0.53 : 0.434) * cos(a)
    g.rotation.y = Math.atan2(sin(a) * 0.41, cos(a))
    body.position.y = hippo ? 0.223 + 0.074 * sin(t * 2 + phase) : 0.783 + 0.041 * sin(t * 5 + phase)
  })
}
function tree(p, x, z, s) {
  const g = moving(group(p, x, 0, z))
  g.scale.setScalar(s)
  shadow(g, 0, 0, 3.8, 3.8)
  cyl(g, 0, 1.08, 0, 0.22, 2.16, walnut, 0.125, 10)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      r = i === 6 ? 0 : 0.73,
      h = i === 6 ? 3.29 : 2.26 + random() * 0.64
    rod(g, [0, 1.13, 0], [r * sin(a), h, r * cos(a)], 0.098, oak)
    ball(g, r * sin(a), h, r * cos(a), 0.875, 0.997, 0.816, foliage[i % 3])
  }
  for (let i = 0; i < 15; i++)
    ball(
      g,
      1.51 * sin(i * 2.4),
      2.18 + random(),
      1.51 * cos(i * 2.4),
      0.088,
      0.096,
      0.088,
      i % 2 ? rose : gold,
    )
}
function flowers(p, x, z) {
  const g = group(p, x, 0, z)
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4
    ball(g, 0.21 * sin(a), 0.166, 0.21 * cos(a), 0.241, 0.224, 0.233, foliage[i % 3])
  }
  for (let i = 0; i < 7; i++) {
    const u = 0.328 * sin(i * 2.4),
      v = 0.328 * cos(i * 2.4)
    ball(g, u, 0.352 + random() * 0.08, v, 0.096, 0.099, 0.098, [milk, rose, gold, rust][i % 4])
  }
}
export function garden() {
  const p = moving(group(scene, 0, 0, 0, 0, 7))
  p.position.z = 6.96
  p.scale.set(0.69, 0.78, 0.915)
  grass.userData.live = true
  grass.userData.map = grass.map
  season(state.season)
  box(p, 0, -0.677, 5.24, 20, 0.75, 8.76, 0x92674c, 0.35)
  box(p, 0, -0.265, 5.24, 20.07, 0.5, 8.81, grass, 0.233)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const z = 4 + i * 0.377
      box(p, s * 9.65, 0.443, z, 0.119, 0.94, 0.18, milk, 0.045)
    }
    for (const y of [0.21, 0.66]) box(p, s * 9.67, y, 6.51, 0.1, 0.098, 5.25, honey)
    for (let i = 0; i < 6; i++) flowers(p, s * (8.92 + 0.19 * sin(i)), 4.36 + i * 0.836)
    for (let i = 0; i < 6; i++) flowers(p, s * (1.68 + i * 1.229), 8.987 + 0.2 * sin(i))
    // Low hedge with a gap for the stepping stones.
    for (let i = 0; i < 16; i++) {
      const x = s * (1.53 + i * 0.514)
      ball(p, x, 0.178, 9.24, 0.426, 0.3 + 0.103 * cos(i), 0.317, foliage[i % 3])
    }
    for (let i = 0; i < 9; i++) {
      const z = 4 + i * 0.58
      ball(p, s * 9.39, 0.334, z, 0.437, 0.542 + 0.109 * sin(i), 0.492, foliage[2 - (i % 3)])
    }
    tree(p, 8.52 * s, 5.27, 1.14)
    tree(p, s * 8.84, 2.21, 0.76)
    for (let i = 0; i < 4; i++) flowers(p, s * 9.49, 1.49 + i * 0.76)
  }
  for (let i = 0; i < 8; i++) {
    const m = cyl(
      p,
      0.381 * sin(i * 0.88),
      0.013,
      4.4 + i * 0.651,
      0.489,
      0.071,
      i % 2 ? ivory : 0xe6c698,
      0.472,
      8,
    )
    m.scale.x *= 1.46
    m.scale.z *= 0.614
    m.rotation.y = 0.18 * sin(i)
  }
  const lantern = glow(0xffdf8f)
  for (const [x, z, size] of [
    [-1.6, 6, 0.86],
    [-1.92, 6.25, 0.62],
    [1.24, 5.24, 0.97],
    [-7.55, 7.44, 1.13],
    [-7.06, 7.26, 0.77],
    [7.74, 4.31, 0.86],
  ]) {
    const cap = group(p, x, 0, z, 0, 'secret')
    cap.scale.setScalar(size)
    cyl(cap, 0, 0.187, 0, 0.117, 0.42, lantern, 0.154)
    ball(cap, 0, 0.416, 0, 0.352, 0.235, 0.352, rust)
    for (let j = 0; j < 5; j++)
      ball(cap, 0.196 * sin(j * 1.257), 0.598, 0.196 * cos(j * 1.257), 0.057, 0.032, 0.054, milk)
  }
  const pond = group(p, 4.76, 0.04, 6.7, 0, 'hippo')
  const water = new T.MeshStandardMaterial({ color: 0x50afbb, roughness: 0.27 })
  water.userData.live = true
  ball(pond, 0, 0, 0, 2.971, 0.078, 1.906, water)
  for (let i = 0; i < 37; i++) {
    const a = (pi * 2 * i) / 37
    ball(
      pond,
      2.949 * sin(a),
      0.041,
      1.881 * cos(a),
      0.245 + random() * 0.111,
      0.127 + random() * 0.13,
      0.258,
      [0xb2aa90, 0x938b7c, 0xddcdb3][i % 3],
    )
  }
  for (let i = 0; i < 6; i++) {
    const u = 2.41 * sin(i * 1.9),
      v = 1.51 * cos(i * 1.9)
    cyl(pond, u, 0.098, v, 0.235, 0.036, leaf)
    ball(pond, u, 0.16, v, 0.099, 0.095, 0.1, rose)
    const ripple = ring(pond, u * 0.754, 0.091, v * 0.71, 0.36, 0.013, glow(0xa6e5db))
    moving(ripple, (t) => ripple.scale.setScalar(0.79 + 0.31 * sin(i + t * 2)))
  }
  animal(p, -4.07, 6.53, false, 1, 0)
  animal(p, -5.72, 7.71, false, 0.674, 1)
  animal(p, 4.86, 6.77, true, 1, 0.41)
  animal(p, 4.86, 6.77, true, 0.69, 3.55)
  const bench = group(p, -5.32, 0, 4.759, 0.06, 'date')
  for (const s of [-1, 1])
    for (const j of [-1, 1]) cyl(bench, s * 0.97, 0.268, j * 0.28, 0.062, 0.56, pine)
  for (let i = 0; i < 4; i++) {
    box(bench, 0, 0.553, -0.27 + i * 0.185, 2.54, 0.089, 0.165, honey, 0.03)
    box(bench, 0, 0.718 + i * 0.178, -0.375, 2.54, 0.153, 0.078, oak, 0.03)
  }
  for (const s of [-1, 1]) box(bench, s * 0.97, 0.923, -0.449, 0.081, 0.781, 0.081, pine)
  heart(bench, 0, 0.981, -0.287, 0.167)
  for (let i = 0; i < 7; i++) {
    const b = group(p),
      wings = []
    for (const s of [-1, 1]) {
      const w = group(b)
      ball(w, s * 0.081, 0, 0, 0.095, 0.019, 0.106, i % 2 ? gold : rose)
      ball(w, s * 0.061, 0, 0.096, 0.067, 0.017, 0.068, milk)
      wings.push(w)
    }
    moving(b, (t) => {
      b.position.set(
        -7 + i * 2.29 + 0.79 * sin(t * 0.71 + i),
        0.96 + 0.331 * sin(t * 1.2 + i),
        6.891 + 1.605 * cos(t * 0.541 + i),
      )
      wings[0].rotation.z = 0.913 * sin(t * 15 + i)
      wings[1].rotation.z = -wings[0].rotation.z
    })
  }
  const fireflies = group(p)
  const gleam = glow(0xffed86)
  for (let i = 0; i < 61; i++)
    ball(
      fireflies,
      random() * 17 - 8.5,
      random() * 1.749,
      4.591 + random() * 4,
      0.031,
      0.031,
      0.031,
      gleam,
    )
  moving(fireflies, (t) => {
    fireflies.visible = state.night > 0.28
    fireflies.position.set(0.387 * cos(t), 0.27 + 0.233 * sin(t * 1.6), 0.422 * sin(t * 0.8))
  })
  const special = moving(group(p, -1.422, 0, 4.797))
  holiday = special
  if (date === 818 || date === 214) heart(special, 0, 1, 0, 0.65, 'letter')
  else if (date >= 1201) {
    cyl(special, 0, 0.45, 0, 0.11, 0.91, oak)
    for (let i = 0; i < 3; i++) cyl(special, 0, 1 + i * 0.492, 0, 0.79 - i * 0.129, 1.25, pine, 0.018)
    for (let i = 0; i < 18; i++)
      ball(
        special,
        (0.755 - i * 0.023) * sin(i * 2.4),
        0.59 + i * 0.093,
        (0.755 - i * 0.023) * cos(i * 2.4),
        0.077,
        0.077,
        0.077,
        i % 2 ? gold : rust,
      )
    heart(special, 0, 2.61, 0)
  } else if (date >= 1001 && date <= 1031) {
    for (let i = 0; i < 9; i++)
      ball(special, 0.276 * sin(i * 0.698), 0.35, 0.276 * cos(i * 0.698), 0.21, 0.38, 0.21, 0xf68734)
    cyl(special, 0, 0.72, 0, 0.062, 0.24, pine)
  } else flowers(special, 0, 0)
}
