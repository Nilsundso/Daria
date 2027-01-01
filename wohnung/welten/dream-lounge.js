import * as T from 'three'
import {
  box,
  ball,
  cyl,
  rod,
  ring,
  shadow,
  group,
  canvas,
  ivory,
  walnut,
  moving,
  glow,
  state,
} from '../model.js'
import { plant } from '../decor.js'

const brass = 0xcb965c,
  cedar = 0xb5714c,
  teal = 0x245552,
  black = 0x20212b,
  ochre = 0xd89655
const tau = 2 * Math.PI

// Broken twill in a single repeating fabric sample, shared by both doors.
function cane() {
  const map = canvas((c, n) => {
    c.fillStyle = '#77402c'
    c.fillRect(0, 0, n, n)
    for (let i = 0; i < 32; i++) {
      c.fillStyle = i % 2 ? '#c08858' : '#cf975b'
      c.fillRect(i * 8, 0, 6, n)
      for (let j = 0; j < 20; j++) {
        const over = (i + j) % 4 < 2
        const y = (j * n) / 20
        c.fillStyle = over ? '#dda466' : '#975634'
        c.fillRect(i * 8, y, over ? 8 : 6, over ? 9 : 2)
        c.fillStyle = over ? '#f5c381' : '#b3764d'
        c.fillRect(i * 8, y, over ? 8 : 5, 1.6)
      }
    }
  })
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.0015, roughness: 0.89 })
}

// Furniture and audio equipment share the old footprint, picking IDs and
// screen position. The original film player can still replace the surface.
export function mediaUnit(g) {
  const weave = cane()
  shadow(g, 0, 0, 4, 0.93, 0.025)
  for (const s of [-1, 1]) {
    for (const z of [-0.033, 0.421]) {
      rod(g, [1.49 * s, 0.04, z], [1.405 * s, 0.319, z], 0.05, walnut)
      cyl(g, 1.49 * s, 0.055, z, 0.055, 0.092, brass, 0.05, 12)
    }
  }
  box(g, 0, 0.298, 0.188, 3.349, 0.109, 0.668, walnut, 0.042)
  box(g, 0, 0.834, 0.189, 3.355, 0.106, 0.67, cedar, 0.038)
  box(g, 0, 0.781, 0.193, 3.289, 0.016, 0.646, brass, 0.007)
  box(g, 0, 0.547, -0.071, 3.23, 0.457, 0.079, black)
  for (const s of [-1, 1]) {
    const x = 1.105 * s
    box(g, 1.61 * s, 0.552, 0.176, 0.092, 0.464, 0.641, walnut, 0.023)
    box(g, 0.64 * s, 0.552, 0.174, 0.059, 0.464, 0.632, walnut, 0.013)
    box(g, x, 0.563, 0.435, 0.935, 0.423, 0.127, teal, 0.027)
    box(g, x, 0.563, 0.503, 0.806, 0.322, 0.016, weave, 0.007)
    for (const y of [0.404, 0.719]) box(g, x, y, 0.515, 0.829, 0.018, 0.02, ochre)
    ball(g, x - s * 0.373, 0.564, 0.539, 0.04, 0.04, 0.03, brass)
  }
  // Slim screen with an inset glass layer and flared metal feet.
  box(g, 0, 1.816, 0.293, 2.553, 1.467, 0.139, black, 0.045)
  const glass = canvas((c, n) => {
    const tone = c.createLinearGradient(0, 0, n, n * 0.42)
    for (const [x, k] of [
      [0, '#2c3442'],
      [0.47, '#181d2b'],
      [0.475, '#242b39'],
      [0.54, '#262d39'],
      [0.545, '#1c202e'],
      [1, '#101722'],
    ])
      tone.addColorStop(x, k)
    c.fillStyle = tone
    c.fillRect(0, 0, n, n)
  })
  box(
    g,
    0,
    1.82,
    0.363,
    2.422,
    1.363,
    0.008,
    new T.MeshStandardMaterial({ map: glass, roughness: 0.23 }),
  )
  box(g, 0, 1.103, 0.364, 2.428, 0.012, 0.008, brass)
  for (const s of [-1, 1]) {
    rod(g, [0.87 * s, 0.906, 0.439], [0.734 * s, 1.122, 0.284], 0.021, black)
    rod(g, [0.87 * s, 0.906, 0.138], [0.734 * s, 1.122, 0.284], 0.021, black)
    box(g, 0.867 * s, 0.897, 0.289, 0.147, 0.016, 0.355, black, 0.007)
  }
  plant(g, -1.469, 0.228, 0.3, 0.887, 0xd78b56)
  const speaker = group(g, 1.463, 0.887, 0.251, 0, 'spotify')
  box(speaker, 0, 0.245, 0, 0.326, 0.494, 0.383, walnut, 0.035)
  box(speaker, 0, 0.249, 0.181, 0.292, 0.47, 0.049, black, 0.024)
  for (const [y, r] of [
    [0.155, 0.109],
    [0.37, 0.056],
  ]) {
    ball(speaker, 0, y, 0.211, r, r, 0.016, 0x53555c)
    ring(speaker, 0, y, 0.228, r, 0.006, brass).rotation.x = 0
    ball(speaker, 0, y, 0.224, r * 0.54, r * 0.54, 0.021, black)
  }
}

const inks = ['#bc4938', '#366c67', '#df932e', '#32476b', '#904c6e', '#5c713b']
function label(map, index) {
  const c = map.image.getContext('2d')
  c.save()
  c.translate(128, 128)
  c.fillStyle = inks[index]
  c.fillRect(-128, -128, 256, 256)
  c.fillStyle = '#ffdf98'
  c.beginPath()
  c.arc(6, -51, 32, 0, tau)
  c.fill()
  c.strokeStyle = '#ffefd5'
  c.lineWidth = 4
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.moveTo(-111, -48 + i * 12)
    c.bezierCurveTo(-31, -83 + i * 12, 32, -7 + i * 12, 111, -54 + i * 12)
    c.stroke()
  }
  c.beginPath()
  c.arc(0, 0, 114, 0, tau)
  c.stroke()
  c.fillStyle = '#ffefd5'
  c.textAlign = 'center'
  c.font = 'bold 34px sans-serif'
  c.fillText('0' + (index + 1), 0, 59)
  c.font = '20px sans-serif'
  c.fillText('18 · 08', 0, 87)
  c.restore()
  map.needsUpdate = true
}

// One canvas per deck. The needle tracks the actual media clock even after
// seeking, pausing and resuming a saved local track. Spotify stays independent.
export function turntable(deck) {
  const unit = group(deck, 0, 0, 0, Math.PI * 0.365, 'music')
  shadow(unit, 0, 0, 1.39, 1.08, 0.031)
  for (const s of [-1, 1]) {
    for (const z of [-0.252, 0.252]) {
      rod(unit, [s * 0.452, 0.024, z], [s * 0.386, 0.209, z * 0.84], 0.035, walnut)
      cyl(unit, s * 0.45, 0.032, z, 0.039, 0.059, brass, 0.035, 12)
    }
    box(unit, s * 0.449, 0.396, 0, 0.056, 0.445, 0.611, walnut, 0.014)
  }
  box(unit, 0, 0.195, 0, 0.949, 0.066, 0.616, walnut, 0.022)
  box(unit, 0, 0.416, -0.288, 0.88, 0.406, 0.043, black)
  for (let i = 0; i < 15; i++) {
    const x = -0.373 + i * 0.049
    const spine = group(unit, x, 0.406, 0.012)
    spine.rotation.z = i < 4 ? -0.111 : 0
    box(spine, 0, 0, 0, 0.041, 0.354, 0.492, [0xce7550, 0x5d907f, ochre, ivory, 0x434d5b][i % 5])
    for (const y of [-0.13, 0.089, 0.111])
      box(spine, 0, y, 0.26, 0.034, 0.009, 0.006, i % 2 ? ivory : brass)
  }
  box(unit, 0, 0.659, 0, 1.013, 0.11, 0.744, cedar, 0.046)
  box(unit, 0, 0.726, 0, 1.012, 0.03, 0.74, brass, 0.012)
  box(unit, 0, 0.783, 0, 1.03, 0.095, 0.749, teal, 0.038)
  const x = -0.088
  cyl(unit, x, 0.845, 0, 0.333, 0.04, black, 0.335, 56)
  cyl(unit, x, 0.87, 0, 0.331, 0.022, brass, 0.331, 56)
  const disc = group(unit, x, 0.888, 0)
  disc.name = 'Schallplatte'
  cyl(disc, 0, 0, 0, 0.326, 0.017, 0x171724, 0.326, 64)
  for (const radius of [0.122, 0.152, 0.206, 0.244, 0.268, 0.298, 0.32])
    ring(disc, 0, 0.009, 0, radius, 0.0018, 0x454451)
  const sticker = canvas(() => {})
  label(sticker, 0)
  cyl(disc, 0, 0.011, 0, 0.107, 0.005, new T.MeshStandardMaterial({ map: sticker }), 0.107, 48)
  cyl(disc, 0, 0.025, 0, 0.01, 0.031, brass)
  const lamp = glow(0x9a6d54)
  cyl(unit, -0.455, 0.842, 0.29, 0.021, 0.022, lamp)
  let playIcon, pauseIcon
  for (const [key, x] of [
    ['recordToggle', 0.309],
    ['recordNext', 0.437],
  ]) {
    const control = group(unit, x, 0.855, 0.293, 0, key)
    control.name = key
    cyl(control, 0, -0.013, 0, 0.052, 0.04, black)
    cyl(control, 0, 0.009, 0, 0.048, 0.012, brass)
    if (key === 'recordToggle') {
      playIcon = moving(cyl(control, 0, 0.016, 0, 0.029, 0.003, black, 0.029, 3))
      playIcon.rotation.y = Math.PI / 2
      playIcon.name = 'Abspielen'
      pauseIcon = moving(group(control))
      pauseIcon.name = 'Pausieren'
      pauseIcon.visible = false
      for (const s of [-1, 1]) box(pauseIcon, 0.012 * s, 0.016, 0, 0.009, 0.003, 0.045, black)
    } else {
      for (const s of [-1, 1])
        box(control, -0.007, 0.016, 0.011 * s, 0.036, 0.003, 0.009, black).rotation.y = s * 0.615
      box(control, 0.017, 0.016, 0, 0.008, 0.003, 0.047, black)
    }
  }
  const pivot = group(unit, 0.324, 0.922, -0.204)
  cyl(unit, 0.324, 0.877, -0.204, 0.059, 0.092, black)
  cyl(unit, 0.324, 0.925, -0.204, 0.062, 0.015, brass)
  pivot.name = 'Tonarm'
  const head = group(pivot, 0, 0, 0.417)
  head.name = 'Tonabnehmer'
  rod(pivot, [0, 0, -0.093], [0, 0, 0.315], 0.011, ivory)
  rod(pivot, [0, 0, 0.315], [0, 0, 0.419], 0.012, brass)
  cyl(pivot, 0, 0, -0.075, 0.037, 0.067, black).rotation.x = Math.PI / 2
  box(head, 0, 0, 0, 0.042, 0.032, 0.069, black, 0.007)
  box(head, 0, -0.017, 0, 0.03, 0.017, 0.041, 0xe68c45, 0.003)
  moving(pivot)
  let source,
    previous = 0,
    sweep = 0
  const rest = 0.12
  pivot.rotation.y = rest
  moving(disc, (_t, dt) => {
    if (!source) return
    const selected = source.dataset.track !== undefined
    const track = selected ? Number(source.dataset.track) : state.bookmark?.[0] ?? 0
    if (track !== previous && inks[track]) {
      label(sticker, track)
      previous = track
    }
    const seconds = selected ? source.currentTime : state.bookmark?.[1]
    const time = Number.isFinite(seconds) ? seconds : 0
    // 33 1/3 rpm means one revolution every 1.8 s.
    disc.rotation.y = (-(time % 1.8) * tau) / 1.8
    const playing = selected && state.music && !source.ended
    playIcon.visible = !playing
    pauseIcon.visible = playing
    const duration = source.duration
    const part = Number.isFinite(duration) && duration > 0 ? Math.min(time / duration, 1) : 0
    const r = 0.306 - 0.181 * part,
      a = 0.417,
      b = Math.hypot(0.412, 0.204)
    const target = Math.atan2(-0.412, 0.204) + Math.acos((a * a + b * b - r * r) / (2 * a * b))
    const last = sweep
    sweep = T.MathUtils.clamp(sweep + (playing ? 1 : -1) * dt * 1.6, 0, 1)
    pivot.rotation.y = T.MathUtils.lerp(rest, target, T.MathUtils.smoothstep(sweep, 0.08, 0.91))
    pivot.rotation.x = -0.106 * (1 - T.MathUtils.smoothstep(sweep, 0.86, 1))
    lamp.color.set(playing ? 0xffcd6c : 0x9a6d54)
    if (last !== sweep) state.shadows = true
  })
  return (music) => {
    source = music
  }
}
