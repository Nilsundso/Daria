import * as T from 'three'
import { paint, decorated } from './pixels.js'
import { scene, canvas, state } from '../model.js'
import {
  unit,
  chunkSize as size,
  chunk,
  cell,
  hash,
  base,
  top,
  blocks,
  adjacentChunks,
} from './voxel.js'

// One small, hand-programmed pixel atlas. Tile edges sample the centres of
// the outer texels, avoiding bleed from neighbouring swatches at a distance.
function atlas() {
  const tex = canvas((c) => {
    for (let id = 1; id < blocks.length; id++) {
      const left = (id % 8) * 16,
        row = Math.floor(id / 8) * 16
      if (decorated(id)) {
        paint(c, id, left, row)
        continue
      }
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const n = hash(x, y, id),
            edge = x === 0 || y === 0
          let v = 225 + Math.floor(n * 29)
          if (id === 1)
            v =
              y % 8 === 0 || x === (y < 8 ? 4 : 12)
                ? 144
                : 191 + Math.floor(hash(Math.floor(x / 5), y, 6) * 64)
          if (id === 12 && (!(y % 5) || !((x + (Math.floor(y / 5) % 2) * 6) % 11))) v = 158
          if (id === 13 || id === 22 || id === 23)
            v = 165 + Math.floor(hash(x, Math.ceil(y / 8), 2) * 90)
          if (id === 6) v = edge ? 195 : x === y || x + 1 === y ? 255 : 224
          if (id === 15 || id === 7 || id === 20) v = edge ? 205 : 237 + Math.floor(n * 16)
          if (id === 4 || id === 9 || id === 2)
            v = 180 + Math.floor(hash(x >> 1, y >> 1, id) * 50 + n * 25)
          if (id === 11) v = n > 0.97 || hash(x >> 2, y, 18) > 0.91 ? 255 : 220
          if (id === 21) v = x % 7 === 3 || y % 7 === 3 ? 255 : 203
          c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
          c.fillRect(left + x, row + y, 1, 1)
        }
    }
  }, 128)
  tex.magFilter = tex.minFilter = T.NearestFilter
  tex.anisotropy = 1
  tex.generateMipmaps = false
  return tex
}
// Face winding, normal and two in-plane directions, in grid coordinates.
const faces = [
  [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  [
    [-1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
  [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
  ],
  [
    [0, -1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ],
  [
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 0],
  ],
  [
    [0, 0, -1],
    [0, 1, 0],
    [1, 0, 0],
  ],
]
const quad = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
]
export function tiles(field, changes, lantern) {
  const map = atlas()
  const common = { map, vertexColors: true }
  const mats = [
    new T.MeshStandardMaterial({ ...common, roughness: 0.86 }),
    new T.MeshStandardMaterial({ ...common, transparent: true, opacity: 0.46, roughness: 0.17 }),
    new T.MeshStandardMaterial({ ...common, roughness: 0.32 }),
    new T.MeshBasicMaterial(common),
  ]
  const loaded = new Map(),
    queue = [],
    extras = new Map()
  function index(x, y, z) {
    const k = x + ',' + z
    if (y > 4) extras.set(k, Math.max(extras.get(k) || 0, y + 1))
  }
  for (const key of Object.keys(changes)) index(...key.split(',').map(Number))
  let season = -1
  const colors = blocks.map((b) => new T.Color(b[1]))
  for (const [id, color] of colors.entries()) if (decorated(id)) color.setHex(0xffffff)
  function palette() {
    season = state.season
    colors[4].set([0xa3ce61, 0x88bd59, 0xdaba62, 0xeff6f8][season])
    colors[9].set([0x78ae45, 0x468851, 0xc16434, 0x39796d][season])
  }
  function build(cx, cz) {
    const bins = mats.map(() => ({ position: [], normal: [], color: [], uv: [], indices: [] }))
    function face(x, y, z, id, [normal, u, v], amount = 1) {
      const idx = id === 6 ? 1 : id === 11 ? 2 : id === 10 ? 3 : 0
      const { position, normal: ns, color, uv, indices } = bins[idx]
      const offset = position.length / 3,
        rgb = colors[id]
      const shade = (0.935 + 0.065 * hash(x, z, y)) * (normal[1] < 0 ? 0.69 : 1)
      for (const [a, b] of quad) {
        let ox = Math.max(normal[0], 0) + a * u[0] + b * v[0],
          oy = Math.max(normal[1], 0) + a * u[1] + b * v[1],
          oz = Math.max(normal[2], 0) + a * u[2] + b * v[2]
        if (id === 23) ox *= 0.105
        if (id === 25) oz *= 0.105
        if (id === 26) oy = 0.8 + 0.2 * oy
        position.push((x + ox) * unit, (y + oy * amount) * unit, (z + oz) * unit)
        ns.push(...normal)
        color.push(rgb.r * shade, rgb.g * shade, rgb.b * shade)
        let s = a,
          t = b
        if (decorated(id)) {
          // Keep motifs upright regardless of the face's winding.
          const [nx, ny, nz] = normal
          const x = a * u[0] + b * v[0],
            y = a * u[1] + b * v[1],
            z = a * u[2] + b * v[2]
          s = nx > 0 ? 1 - z : nx < 0 ? z : nz < 0 ? 1 - x : x
          t = ny > 0 ? z : ny < 0 ? 1 - z : 1 - y
        }
        uv.push(
          ((id % 8) * 16 + 0.5 + 15 * s) / 128,
          1 - (Math.floor(id / 8) * 16 + 0.5 + 15 * t) / 128,
        )
      }
      indices.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3)
    }
    const x0 = cx * size,
      z0 = cz * size
    for (let x = x0; x < x0 + size; x++)
      for (let z = z0; z < z0 + size; z++) {
        const { level, tree } = field.column(x, z)
        const max = Math.min(
          top,
          Math.max(
            extras.get(x + ',' + z) || 0,
            level + 1,
            tree + 2,
            x >= -12 && x <= 12 && z >= -22 && z <= 29 ? 6 : 0,
          ),
        )
        for (let y = base; y < max; y++) {
          const id = field.get(x, y, z)
          if (!id) continue
          const short = id === 11 && !field.get(x, y + 1, z)
          for (const f of faces) {
            const [i, j, k] = f[0],
              other = field.get(x + i, y + j, z + k)
            if (
              !other ||
              (other !== id && (other === 6 || other === 23 || other === 11 || id === 23)) ||
              other === 25 ||
              other === 26 ||
              id === 25 ||
              id === 26
            )
              face(x, y, z, id, f, short ? 0.85 : 1)
          }
        }
      }
    const parts = []
    bins.forEach(({ position, normal, color, uv, indices }, i) => {
      if (!indices.length) return
      const g = new T.BufferGeometry()
      for (const [name, data] of Object.entries({ position, normal, color, uv }))
        g.setAttribute(name, new T.Float32BufferAttribute(data, name === 'uv' ? 2 : 3))
      g.setIndex(indices)
      g.computeBoundingSphere()
      const m = new T.Mesh(g, mats[i])
      m.userData.voxel = true
      if (i === 2) {
        m.userData.wave = []
        const pos = g.attributes.position
        for (let vertex = 0; vertex < pos.count; vertex++) {
          const y = pos.getY(vertex)
          if (y / unit - Math.floor(y / unit) > 0.81)
            m.userData.wave.push([vertex, y, pos.getX(vertex) * 1.6 + pos.getZ(vertex) * 0.44])
        }
      }
      m.castShadow = i === 0
      m.receiveShadow = i !== 3
      scene.add(m)
      parts.push(m)
    })
    loaded.set(cx + ',' + cz, parts)
  }
  function remove(k) {
    for (const m of loaded.get(k) || []) {
      m.removeFromParent()
      m.geometry.dispose()
    }
    loaded.delete(k)
  }
  function edit(rows) {
    const affected = new Set()
    for (const [x, y, z] of rows) {
      index(x, y, z)
      for (const k of adjacentChunks(x, z)) affected.add(k)
    }
    for (const k of affected)
      if (loaded.has(k)) {
        remove(k)
        build(...k.split(',').map(Number))
      }
    state.shadows = true
  }
  let previous = ''
  function center(x, z, radius, immediate = false) {
    const a = chunk(cell(x)),
      b = chunk(cell(z)),
      now = [a, b, radius, state.season].join()
    if (previous !== now) {
      const changed = season !== state.season
      if (changed) palette()
      previous = now
      queue.length = 0
      for (const k of loaded.keys()) {
        const [i, j] = k.split(',').map(Number)
        if (changed || Math.max(Math.abs(i - a), Math.abs(j - b)) > radius) remove(k)
      }
      for (let i = -radius; i <= radius; i++)
        for (let j = -radius; j <= radius; j++) {
          const cx = a + i,
            cz = b + j
          if (!loaded.has(cx + ',' + cz)) queue.push([cx, cz, i * i + j * j])
        }
      queue.sort((u, v) => u[2] - v[2])
    }
    let budget = immediate ? Infinity : 2
    while (queue.length && budget--) {
      const [cx, cz] = queue.shift()
      build(cx, cz)
      state.shadows = true
    }
    mats[3].color.setScalar(lantern.on ? 1 : 0.26)
  }
  function reset() {
    for (const k of loaded.keys()) remove(k)
    extras.clear()
    previous = ''
    for (const k of Object.keys(changes)) index(...k.split(',').map(Number))
    center(0, 0, 1, true)
  }
  let nextRipple = 0
  function ripple(t) {
    if (t < nextRipple) return
    nextRipple = t + 0.067
    for (const parts of loaded.values())
      for (const m of parts) {
        if (!m.userData.wave?.length) continue
        const position = m.geometry.attributes.position
        for (const [vertex, y, a] of m.userData.wave)
          position.setY(vertex, y + 0.023 * Math.sin(a + 1.6 * t))
        position.needsUpdate = true
      }
  }
  return { center, edit, loaded, reset, ripple }
}
