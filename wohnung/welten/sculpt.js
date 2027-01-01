// Parametric surfaces for the life-size characters. Local +Z points towards the viewer.
import * as T from 'three'
import { material } from '../model.js'

// Vertex colours are in linear space. Wrap around the first dimension to avoid a normal seam.
export function surface(parent, slices, rows, sample, wrap = false, reverse = false) {
  const pitch = wrap ? slices : slices + 1
  const xyz = [],
    rgb = [],
    uv = [],
    faces = []
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < pitch; i++) {
      const u = i / slices,
        v = j / rows
      const [x, y, z, colour] = sample(u, v)
      xyz.push(x, y, z)
      rgb.push(colour.r, colour.g, colour.b)
      uv.push(u, v)
      if (j === rows || i === slices) continue
      const a = j * pitch + i,
        b = j * pitch + ((i + 1) % pitch)
      if (reverse) faces.push(a, a + pitch, b, b, a + pitch, b + pitch)
      else faces.push(a, b, a + pitch, b, b + pitch, a + pitch)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, material(0xffffff))
  parent.add(mesh)
  return mesh
}

// A tapered lock, piping or curved piece of jewellery. Use parallel transport so a
// change of direction through a vertical tangent cannot flip the cross-section.
export function sweep(
  parent,
  points,
  width,
  colour,
  { depth = 1, slices = 8, rows = 12, grain = 0 } = {},
) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  const frame = path.computeFrenetFrames(rows, false)
  const centers = path.getSpacedPoints(rows)
  const c = new T.Color(colour)
  surface(
    parent,
    slices,
    rows,
    (u, v) => {
      const i = Math.round(v * rows),
        a = u * 2 * Math.PI,
        w = width(v)
      const p = centers[i]
        .clone()
        .addScaledVector(frame.normals[i], w * Math.cos(a))
        .addScaledVector(frame.binormals[i], depth * w * Math.sin(a))
      const value = 1 + grain * (Math.sin(4 * a + v) + 0.5 * Math.cos(a + v * 3))
      return [p.x, p.y, p.z, c.clone().multiplyScalar(value)]
    },
    true,
  )
}
