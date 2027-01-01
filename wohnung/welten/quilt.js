import * as T from 'three'
import { moving } from '../model.js'
import { surface } from './sculpt.js'

const { sin, cos, PI, exp, abs } = Math
const bell = (v) => exp(-v * v)
const ease = T.MathUtils.smoothstep
const columns = 32,
  rows = 36

// One continuous stitched surface per sleeper. Retain the grid when folding
// it back, including across pauses and changes of character proportions.
export function quilt(parent, side) {
  const edge = new T.Color(0xe4aa67)
  const linen = new T.Color(0xf6e3c9)
  const cotton = new T.Color(side > 0 ? 0xb96854 : 0x508781)
  const cloth = moving(surface(parent, columns, rows, (u, v) => {
    const row = Math.round(rows * v)
    const col = Math.round(columns * u)
    const piping = row === 29 || row === 34 || col === 2 || col === columns - 2
    const stripe = row > 29 || row === 28 || row === 4 || row === 5
    const tone = 0.94 + 0.06 * cos(10 * PI * v) - 0.07 * cos(12 * PI * u)
    const c = piping ? edge : stripe ? linen : cotton
    return [u, 0, -v, c.clone().multiplyScalar(tone)]
  }))
  cloth.name = 'Bettdecke ' + (side > 0 ? 'links' : 'rechts')
  cloth.material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide })
  cloth.receiveShadow = cloth.castShadow = true
  const g = cloth.geometry,
    pos = g.attributes.position
  cloth.visible = false
  let previous, legs, size, waist
  return (amount, m) => {
    cloth.visible = amount > 0
    if (!cloth.visible) return
    const length = m.upper + m.lower
    if (previous === amount && legs === length && size === m.scale && waist === m.width) return
    previous = amount
    legs = length
    size = m.scale
    waist = m.width
    const foot = Math.min(1.54, length + 0.196)
    const width = Math.min(0.539, 0.337 + waist * 1.36)
    const start = foot - amount * (foot + 0.11 + 0.478 * size)
    // Raise the fold before drawing it towards the shoulders. Scaling height
    // with length lets the shoes break through halfway through the motion.
    const loft = ease(amount, 0, 0.125)
    for (let j = 0; j <= rows; j++) {
      const v = j / rows
      const z = foot - v * (foot - start)
      const bust = ease(0.17 - z, 0, 0.48)
      const toes = bell((z - length + 0.15) / (0.157 * size))
      const innerEdge = 0.097 + 0.177 * ease(z, -0.114, 0.155) + 0.072 * ease(z, 0.322, 0.619)
      const hem = 0.048 * bell((v - 0.915) / 0.063)
      for (let i = 0; i <= columns; i++) {
        const u = (i / columns) * 2 - 1
        const x = innerEdge + (width + (0.344 - innerEdge) / 2) * (1 + u)
        const reach = x < 0.67 ? 0.67 - innerEdge : 0.344 + 2 * width - 0.67
        const drape = abs(x - 0.67) / reach
        const fall = (1 - ease(drape, 0.59, 1)) * ease(v, 0, 0.118)
        const crease = 0.014 * sin(18 * u + 2.8 * sin(5 * v)) + 0.011 * cos(v * 10 * PI + 2 * u)
        const volume = (0.319 + bust * 0.114 + 0.095 * toes) * size + 0.046
        const y = 1.265 + 0.034 * ease(z, 0.52, 0.67) + (volume * fall + hem + crease) * loft
        pos.setXYZ(j * (columns + 1) + i, side * x, y, z + amount * 0.028 * cos(u * 3.2))
      }
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
    g.computeBoundingSphere()
  }
}
