import * as T from 'three'
import { ball, box, canvas, cyl, glow, group, ivory, moving, ring, rod, shadow, state, walnut } from '../model.js'
import { led } from '../regal/furniture.js'
import { sweep } from './sculpt.js'

const brass = 0xd9a25c,
  piping = 0xffd099,
  fern = 0x285858

// A single loop follows the rounded front corners of the seat cushion.
function welt(g) {
  const points = []
  for (let i = 0; i < 4; i++) {
    const cx = i === 0 || i === 3 ? 0.385 : -0.385
    const cz = i < 2 ? 0.373 : -0.373
    for (let j = 0; j <= 4; j++) {
      const t = (i + j / 4) * Math.PI * 0.5
      points.push([cx + Math.cos(t) * 0.098, 0.555, cz + Math.sin(t) * 0.098 - 0.086])
    }
  }
  sweep(g, [...points, points[0]], () => 0.0065, piping, { slices: 6, rows: 80 })
}

// The reading lamp is attached to the walnut rail. It follows the existing
// shelf switch and does not add another slot to saved lighting arrays.
function readingLight(seat) {
  const lamp = group(seat, 0.495, 0, 0, 0, led)
  const shade = glow(0xffe6ad)
  sweep(lamp, [[0, 0.772, 0.26], [0, 1.758, 0.26], [0, 1.924, 0.188],
    [0, 1.958, -0.14], [0, 1.942, -0.402], [0, 1.864, -0.432]],
    () => 0.014, brass, { slices: 8, rows: 32 })
  cyl(lamp, 0, 1.875, -0.432, 0.047, 0.086, walnut)
  cyl(lamp, 0, 1.79, -0.432, 0.151, 0.16, fern, 0.062)
  cyl(lamp, 0, 1.707, -0.432, 0.139, 0.009, shade)
  ring(lamp, 0, 1.71, -0.432, 0.149, 0.008, brass)
  const bulb = new T.PointLight(0xffdfae, 0.48, 1.65, 1.3)
  lamp.add(bulb)
  bulb.position.set(0, 1.651, -0.479)
  moving(bulb, () => {
    bulb.intensity = led.on ? 0.28 + 0.56 * state.night : 0
    shade.color.set(led.on ? 0xffe6ad : 0xa6977f)
  })
}

export function readingChair(seat, cloth, grain) {
  seat.userData.action = 'nook'
  shadow(seat, 0, 0, 1.99, 1.78)
  box(seat, 0, 0.352, -0.02, 1.065, 0.143, 1.026, grain, 0.067)
  box(seat, 0, 0.392, -0.01, 1.069, 0.021, 1.035, brass, 0.01)
  box(seat, 0, 0.51, -0.086, 0.98, 0.241, 0.952, cloth, 0.116)
  welt(seat)
  readingLight(seat)
  const back = group(seat, 0, 0.426, 0.307)
  back.rotation.x = 0.136
  box(back, 0, 0.583, 0, 1.082, 1.252, 0.25, cloth, 0.123)
  for (let i = -2; i <= 2; i++) {
    const panel = group(back, i * 0.19, 0.628 - 0.016 * i * i, -0.104 - 0.019 * i * i, 0.151 * i)
    box(panel, 0, 0, 0, 0.195, 1.113 - 0.013 * i * i, 0.191, cloth, 0.094)
    ball(panel, 0, -0.058, -0.098, 0.021, 0.021, 0.009, 0xa65730)
  }
  for (const s of [-1, 1]) {
    const x = 0.522 * s
    // Bent walnut sides, brass caps and a separate upholstered arm pad.
    for (const end of [-1, 1]) {
      const z = end * 0.437
      rod(seat, [x, 0.038, z], [s * 0.451, 0.38, z * 0.74], 0.044, walnut)
      cyl(seat, x, 0.049, z, 0.041, 0.096, brass, 0.048, 12)
    }
    const rail = [
      [x, 0.35, -0.31],
      [x, 0.61, -0.376],
      [x, 0.795, -0.437],
      [x, 0.861, -0.319],
      [x, 0.895, 0.08],
      [x, 1.096, 0.288],
      [x, 1.353, 0.318],
    ]
    sweep(seat, rail, () => 0.049, walnut, { depth: 1.16, rows: 24 })
    rod(seat, [x, 0.343, 0.323], [x, 0.89, 0.158], 0.037, walnut)
    box(seat, x, 0.921, -0.092, 0.162, 0.114, 0.723, cloth, 0.053).rotation.x = -0.133
    const wing = group(back, 0.49 * s, 0.772, -0.09, 0.36 * s)
    box(wing, 0, 0, 0, 0.184, 0.795, 0.341, cloth, 0.091)
    sweep(wing, [[0, -0.359, -0.156], [0, 0.283, -0.17], [0, 0.389, -0.104], [0, 0.396, 0.084]],
      () => 0.007, piping, { slices: 6, rows: 22 })
  }
}

// A little two-page landscape. No external images or personal photos.
function spread() {
  const map = canvas((c, n) => {
    c.fillStyle = '#fff2d6'
    c.fillRect(0, 0, n, n)
    c.translate(0, 46)
    c.scale(1, 1.3)
    c.fillStyle = '#f9c78a'
    c.fillRect(27, 24, 207, 238)
    c.fillStyle = '#fff4bd'
    c.beginPath()
    c.arc(158, 95, 37, 0, Math.PI * 2)
    c.fill()
    for (const [i, color] of ['#d97951', '#9c5452', '#41736c', '#21444c'].entries()) {
      c.beginPath()
      c.moveTo(27, 262)
      for (let x = 27; x <= 234; x++)
        c.lineTo(x, 119 + i * 32 + 28 * Math.sin(x / 54 + i * 1.7))
      c.lineTo(234, 262)
      c.fillStyle = color
      c.fill()
    }
    c.fillStyle = '#2c5252'
    c.textAlign = 'center'
    c.font = 'bold 42px serif'
    c.fillText('18 · 08', 386, 91)
    c.font = 'italic 25px serif'
    c.fillText('Daria & Nils', 386, 135)
    c.fillStyle = '#b4513e'
    c.font = '40px serif'
    c.fillText('♥', 386, 223)
    c.fillRect(336, 160, 100, 4)
    c.fillRect(41, 287, 180, 5)
    c.fillRect(67, 304, 128, 4)
    const shade = c.createLinearGradient(231, 0, 281, 0)
    shade.addColorStop(0, '#73391900')
    shade.addColorStop(0.5, '#73391977')
    shade.addColorStop(1, '#73391900')
    c.fillStyle = shade
    c.fillRect(231, -80, 50, n)
  }, 512)
  return new T.MeshStandardMaterial({ map, roughness: 0.9 })
}

export function coffeeTable(g) {
  shadow(g, 0, 0, 1.33, 2.45, 0.083)
  const top = canvas((c, n) => {
    c.fillStyle = '#b8784e'
    c.fillRect(0, 0, n, n)
    for (let i = 0; i < 275; i++) {
      c.beginPath()
      for (let y = 0; y <= n; y += 4)
        c.lineTo(i + 2.8 * Math.sin(y * 0.022 + i * 0.11) + 1.1 * Math.cos(i * 3.8 + y * 0.017), y)
      c.strokeStyle = i % 4 ? '#ffd0922c' : '#53291b40'
      c.lineWidth = i % 5 ? 0.75 : 2
      c.stroke()
    }
  })
  const wood = new T.MeshStandardMaterial({ map: top, roughness: 0.46, bumpMap: top, bumpScale: 0.001 })
  box(g, 0, 0.581, 0, 0.929, 0.08, 1.785, wood, 0.039)
  box(g, 0, 0.534, 0, 0.898, 0.022, 1.751, brass, 0.011)
  box(g, 0, 0.499, 0, 0.852, 0.062, 1.71, walnut, 0.03)
  for (const a of [-1, 1]) {
    box(g, a * 0.308, 0.228, 0, 0.048, 0.051, 1.443, walnut, 0.018)
    for (const b of [-1, 1]) {
      rod(g, [a * 0.369, 0.051, b * 0.776], [a * 0.295, 0.51, b * 0.665], 0.039, walnut)
      cyl(g, a * 0.369, 0.078, b * 0.776, 0.038, 0.082, brass, 0.044, 12)
    }
  }
  for (let i = -9; i <= 9; i++) box(g, 0, 0.261, i * 0.074, 0.644, 0.028, 0.052, wood, 0.013)
  const book = group(g, 0.065, 0.622, -0.015, 0.23, 'pages')
  const paper = spread()
  for (const s of [-1, 1]) {
    const leaf = group(book, 0, 0.014, 0)
    leaf.rotation.z = 0.112 * s
    box(leaf, s * 0.144, 0, 0, 0.293, 0.025, 0.375, fern, 0.011)
    box(leaf, s * 0.144, 0.032, 0, 0.278, 0.042, 0.35, ivory, 0.007)
    for (let i = 1; i <= 3; i++)
      box(leaf, s * 0.144, 0.013 + 0.01 * i, 0, 0.28, 0.003, 0.352, 0xc49970)
    const page = box(leaf, s * 0.142, 0.054, 0, 0.283, 0.003, 0.351, paper)
    page.geometry = page.geometry.clone()
    const uv = page.geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + (s > 0 ? 1 : 0)) * 0.5)
  }
  box(book, 0, 0.031, 0, 0.019, 0.061, 0.379, fern, 0.008)
  box(book, 0, 0.04, 0.24, 0.029, 0.005, 0.117, 0xb34536).rotation.x = 0.44
  cyl(book, 0, 0.016, 0.293, 0.022, 0.009, brass)
  cyl(g, 0.133, 0.625, -0.539, 0.161, 0.009, fern)
}
