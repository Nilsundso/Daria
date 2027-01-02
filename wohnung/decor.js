import * as T from 'three'
import {
  box,
  ball,
  rod,
  cyl,
  ring,
  group,
  moving,
  shadow,
  canvas,
  glow,
  lights,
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
} from './model.js'

export function pattern(color, draw) {
  const map = canvas((c, n) => {
    c.fillStyle = color
    c.fillRect(0, 0, n, n)
    draw(c, n)
  }, 512)
  return new T.MeshStandardMaterial({ map })
}
export function floor(color, tile = false) {
  return pattern(color, (c, n) => {
    for (let j = 0; j < 20; j++) {
      const h = tile ? 64 : 26
      for (let x = tile ? 0 : -(j % 3) * 49; x < n; x += tile ? 64 : 148) {
        const w = tile ? 64 : 148
        c.fillStyle = 'rgba(102,45,19,' + random() * 0.13 + ')'
        c.fillRect(x, j * h, w, h)
        c.strokeStyle = '#55331139'
        c.lineWidth = 1.5
        c.strokeRect(x, j * h, w, h)
        if (tile) continue
        for (let k = 0; k < 30; k++) {
          c.fillStyle = random() > 0.5 ? '#fff5cd28' : '#72330c15'
          c.fillRect(x + random() * 95, j * h + random() * h, random() * 53, 1)
        }
      }
    }
  })
}
export function rug(p, x, z, w, d, color, trim = '#fff1cd') {
  const mat = pattern(color, (c, n) => {
    c.strokeStyle = trim
    c.lineWidth = 5
    for (const i of [13, 23, 50]) c.strokeRect(i, i, n - 2 * i, n - 2 * i)
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++) {
        c.save()
        c.translate(36 + i * 55, 36 + j * 55)
        c.rotate(pi / 4)
        c.globalAlpha = (i * j) % 2 ? 0.65 : 0.28
        c.strokeRect(-8, -8, 16, 16)
        c.restore()
      }
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = '#fffded44'
      c.fillRect(random() * n, random() * n, 3, 2)
    }
  })
  box(p, x, 0.022, z, w, 0.032, d, mat)
  for (const a of [-1, 1])
    for (let i = 1; i < 40; i++)
      box(p, x + a * (w / 2 + 0.05), 0.022, z + d * (i / 40 - 0.5), 0.11, 0.02, 0.025, ivory)
}
export function plant(p, x, z, s = 1, y = 0, pot = milk) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  cyl(g, 0, 0.225, 0, 0.215, 0.45, pot, 0.29)
  ring(g, 0, 0.43, 0, 0.28, 0.028, pot)
  cyl(g, 0, 0.446, 0, 0.265, 0.01, walnut)
  const leaves = group(g, 0, 0.44, 0)
  if (s > 0.83) moving(leaves, (t) => (leaves.rotation.z = 0.035 * sin(t + x)))
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      h = 0.46 + random() * 0.55,
      r = 0.17 + random() * 0.23
    const u = group(leaves, 0, 0, 0, a)
    rod(u, [0, 0, 0], [r, h, 0], 0.014, pine)
    ball(u, r, h, 0, 0.134, 0.33, 0.06, [leaf, 0x83a953, 0x356345][i % 3]).rotation.z =
      -0.42 - r * 0.9
  }
  shadow(g, 0, 0, 1, 1)
}
export function lamp(p, x, z, y = 0, tall = false, fixture) {
  const l = { on: true, value: 1, design: { level: 1, tint: '#ffb358' } },
    g = group(p, x, y, z, 0, l),
    h = tall ? 1.77 : 0.62
  const shade = glow(0xffe6a3)
  if (fixture) fixture.draw(g, shade)
  else {
    cyl(g, 0, 0.036, 0, 0.21, 0.07, gold)
    cyl(g, 0, h / 2, 0, 0.026, h, gold)
    if (!tall) ball(g, 0, 0.22, 0, 0.16, 0.2, 0.16, sage)
    cyl(g, 0, h, 0, 0.32, 0.4, shade, 0.19)
    ring(g, 0, h - 0.19, 0, 0.32, 0.018, honey)
    ball(g, 0, h + 0.2, 0, 0.046, 0.048, 0.046, gold)
  }
  const light = new T.PointLight(0xffb358, 3, 4.6, 1.7)
  g.add(light)
  light.position.y = fixture?.source ?? h - 0.18
  lights.push(l)
  moving(new T.Group(), (t, dt) => {
    l.value += (Number(l.on) - l.value) * Math.min(1, dt * 6)
    const power = fixture ? fixture.day + state.night * fixture.boost : 1.9 + state.night * 5
    light.intensity = l.value * power * l.design.level
    light.color.set(l.design.tint)
    shade.color
      .set(0xa18668)
      .lerp(
        l.design.tint === '#ffb358' ? new T.Color(0xffecaf) : light.color,
        l.value * Math.min(1, l.design.level),
      )
  })
}
export function table(p, x, z, w, d, h = 0.8, c = honey) {
  const g = group(p, x, 0, z)
  shadow(g, 0, 0, w * 1.35, d * 1.75, 0.045)
  box(g, 0, h - 0.065, 0, w, 0.13, d, c, 0.06)
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      rod(
        g,
        [a * (w * 0.5 - 0.12), 0.04, b * (d * 0.5 - 0.11)],
        [a * (w * 0.5 - 0.19), h - 0.1, b * (d * 0.5 - 0.17)],
        0.055,
        walnut,
      )
  return g
}
export function chair(p, x, z, a = 0, c = sage, game = false) {
  const g = group(p, x, 0, z, a)
  shadow(g, 0, 0, 1.35, 1.2, 0.045)
  if (game) {
    cyl(g, 0, 0.25, 0, 0.075, 0.45, ink)
    for (let i = 0; i < 5; i++) {
      const f = group(g, 0, 0, 0, i * 1.257)
      rod(f, [0, 0.15, 0], [0.35, 0.08, 0], 0.04, ink)
      ball(f, 0.35, 0.08, 0, 0.07, 0.07, 0.07, ink)
    }
  } else
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        rod(g, [i * 0.31, 0, j * 0.3], [i * 0.24, 0.48, j * 0.21], 0.036, oak)
  box(g, 0, 0.52, 0, 0.74, 0.18, 0.72, c, 0.083)
  box(g, 0, game ? 1.05 : 0.79, 0.31, 0.76, game ? 1.14 : 0.68, 0.2, c, 0.098).rotation.x = 0.12
  if (game) {
    box(g, 0, 1.38, 0.18, 0.51, 0.22, 0.15, 0x846daf, 0.07)
    for (const i of [-1, 1]) box(g, i * 0.38, 0.7, 0, 0.1, 0.25, 0.49, ink, 0.05)
  }
  return g
}
export function shelf(p, x, z, w = 1.38) {
  const g = group(p, x, 0, z)
  box(g, 0, 1, 0, w, 2, 0.1, walnut)
  for (const a of [-1, 1]) box(g, a * (w / 2 - 0.04), 1, 0.16, 0.08, 2, 0.4, oak)
  for (let j = 0; j < 5; j++) {
    box(g, 0, 0.08 + 0.48 * j, 0.16, w, 0.075, 0.43, honey)
    if (j === 4) break
    for (let i = 0; i < Math.floor((w - 0.18) / 0.12); i++) {
      const h = 0.21 + random() * 0.18,
        xx = 0.16 - w / 2 + i * 0.12
      box(
        g,
        xx,
        0.12 + 0.48 * j + h / 2,
        0.22,
        0.108,
        h,
        0.22,
        [sage, ivory, rust, 0x5c7581, rose, gold][Math.floor(random() * 6)],
      )
      box(g, xx, 0.19 + 0.48 * j, 0.335, 0.094, 0.018, 0.01, ivory)
    }
  }
  plant(g, 0.21, 0.16, 0.46, 2.045)
}
export function cup(p, x, y, z) {
  cyl(p, x, y + 0.095, z, 0.088, 0.19, milk, 0.11)
  cyl(p, x, y + 0.19, z, 0.092, 0.008, walnut)
  ring(p, x + 0.1, y + 0.1, z, 0.05, 0.016, milk).rotation.x = 0
}
export function heart(p, x, y, z, s = 0.21, id = 'secret') {
  const g = group(p, x, y, z, 0, id)
  g.scale.setScalar(s)
  for (const a of [-1, 1])
    ball(g, a * 0.34, 0, 0, 0.54, 0.85, 0.31, 0xdf4154).rotation.z = -a * 0.68
  return g
}
export function picture(p, x, y, z, w, h, c) {
  box(p, x, y, z, w, h, 0.07, walnut, 0.03)
  box(p, x, y, z + 0.04, w - 0.07, h - 0.07, 0.023, milk)
  box(p, x, y, z + 0.055, w * 0.8, h * 0.8, 0.012, c)
}
