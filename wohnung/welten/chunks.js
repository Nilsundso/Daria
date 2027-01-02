import * as T from 'three'
import { paint, decorated } from './pixels.js'
import { faceTile, grass, leaf, paintSurface, surface } from './surfaces.js'
import { shore } from './shore.js'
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

// Each 16 × 16 tile sits inside a 32 × 32 square with padded edges. Smaller
// mip levels filter within one swatch even at the overview camera distance.
function atlas() {
  const tex = canvas((c) => {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 16
    const brush = tile.getContext('2d')
    const sheet = c.createImageData(256, 256)
    const pixels = new Uint32Array(sheet.data.buffer)
    const clamp = (n) => Math.min(15, Math.max(0, n - 8))
    for (let id = 1; id <= faceTile.calendar; id++) {
      if (id === faceTile.album) paint(brush, 32)
      else if (id === faceTile.calendar) paint(brush, 31)
      else if (id < blocks.length && decorated(id)) paint(brush, id)
      else paintSurface(brush, id)
      const source = new Uint32Array(brush.getImageData(0, 0, 16, 16).data.buffer)
      const left = (id % 8) * 32, top = (id >> 3) * 32
      for (let dy = 0; dy < 32; dy++)
        for (let dx = 0; dx < 32; dx++)
          pixels[(top + dy) * 256 + left + dx] = source[clamp(dy) * 16 + clamp(dx)]
    }
    c.putImageData(sheet, 0, 0)
  }, 256)
  tex.magFilter = T.NearestFilter
  tex.minFilter = T.NearestMipmapLinearFilter
  tex.anisotropy = 1
  return tex
}

const white = new T.Color(0xffffff)
const sea = [0x3189b6, 0x31a8c9, 0x43c1cb, 0x74e1d3, 0xd8fff0].map((n) => new T.Color(n))
function water(field, x, y, z) {
  // All faces sharing this corner sample the same four columns. A jetty or
  // a new canal changes the waterline without changing the saved terrain.
  let depth = 0
  for (let i = x - 1; i <= x; i++)
    for (let j = z - 1; j <= z; j++) {
      const n = field.get(i, y, j)
      if (n && n !== 11) return sea[4]
      depth += Math.max(0, y - field.column(i, j).level)
    }
  return sea[Math.max(0, 3 - Math.round(depth / 4))]
}

function contact(field, x, y, z, i, k) {
  const casts = (id) => id && id !== 6 && id !== 11 && id !== 23 ? 0.18 : 0
  return 1 - casts(field.get(x + i, y + 1, z)) - casts(field.get(x, y + 1, z + k))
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
    colors[4].set(grass[season])
    colors[9].set(leaf[season])
  }
  function build(cx, cz) {
    const garden = shore(field, changes, season)
    const bins = mats.map(() => ({ position: [], normal: [], color: [], uv: [], indices: [] }))
    function face(x, y, z, id, [normal, u, v], amount = 1) {
      const idx = id === 6 ? 1 : id === 11 ? 2 : id === 10 ? 3 : 0
      const { position, normal: ns, color, uv, indices } = bins[idx]
      const offset = position.length / 3
      const action = id === 12 || id === 20 ? field.action(x, y, z) : null
      const tile = surface(id, x, y, z, normal, season, action)
      // Photos, blossoms and seasonal edges already have their own colours.
      const fullColor = tile === 21 || (tile >= faceTile.pages && tile !== faceTile.drift)
      const rgb = fullColor ? white : colors[id]
      const [nx, ny, nz] = normal
      const shade = id === 11 ? 1 : (0.945 + 0.055 * hash(x, z, y)) * (ny < 0 ? 0.69 : 1)
      const interior = !idx && ny > 0 && Math.abs(x) <= 12 && Math.abs(z) <= 22
      for (const [a, b] of quad) {
        const i = a * u[0] + b * v[0],
          j = a * u[1] + b * v[1],
          k = a * u[2] + b * v[2]
        let ox = Math.max(nx, 0) + i,
          oy = Math.max(ny, 0) + j,
          oz = Math.max(nz, 0) + k
        if (id === 23) ox *= 0.105
        if (id === 25) oz *= 0.105
        if (id === 26) oy = 0.8 + 0.2 * oy
        position.push((x + ox) * unit, (y + oy * amount) * unit, (z + oz) * unit)
        ns.push(...normal)
        const ink = id === 11 && oy ? water(field, x + ox, y, z + oz) : rgb
        const light = interior ? shade * contact(field, x, y, z, i * 2 - 1, k * 2 - 1) : shade
        color.push(ink.r * light, ink.g * light, ink.b * light)
        // Keep wood grain horizontal on the floor and bark upright on all sides.
        let s = nx > 0 ? 1 - k : nx < 0 ? k : nz < 0 ? 1 - i : i,
          t = ny > 0 ? k : ny < 0 ? 1 - k : 1 - j
        if (tile === faceTile.album) s = (x + 8 + s) / 2
        if (tile === faceTile.calendar) {
          s = ((nx > 0 ? -1 - z : z + 2) + s) / 2
          t = (4 - y + t) / 3
        }
        uv.push(
          ((tile % 8) * 32 + 8.5 + 15 * s) / 256,
          1 - ((tile >> 3) * 32 + 8.5 + 15 * t) / 256,
        )
      }
      indices.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3)
    }
    const x0 = cx * size,
      z0 = cz * size
    for (let x = x0; x < x0 + size; x++)
      for (let z = z0; z < z0 + size; z++) {
        const { level, tree } = field.column(x, z)
        garden.plant(x, z, level)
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
    const foliage = garden.finish()
    if (foliage) {
      scene.add(foliage)
      parts.push(foliage)
    }
    loaded.set(cx + ',' + cz, parts)
  }
  function remove(k) {
    for (const m of loaded.get(k) || []) {
      m.removeFromParent()
      if (m.isInstancedMesh) m.dispose()
      else m.geometry.dispose()
    }
    loaded.delete(k)
  }
  function edit(rows) {
    const affected = new Set()
    for (const [x, y, z] of rows) {
      index(x, y, z)
      for (const k of adjacentChunks(x, z)) affected.add(k)
      // Water at a corner also depends on the diagonally adjacent chunk.
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          affected.add(chunk(x + i) + ',' + chunk(z + j))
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
