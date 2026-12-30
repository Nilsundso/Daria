// Grid coordinates are half metres. Each cell starts at its lower corner.
// The seed and the recipe describe the initial island, only edits are persisted.
export const unit = 0.5,
  chunkSize = 16,
  base = -9,
  top = 45,
  limit = 500
export const blocks = [
  ['Luft', 0],
  ['Eiche', 0xcb8d59],
  ['Schiefer', 0x737d85],
  ['Erde', 0x92573e],
  ['Wiese', 0x8dbd50],
  ['Sand', 0xefd591],
  ['Glas', 0xafe4df],
  ['Kalkputz', 0xf3dbb3],
  ['Samt', 0x266964],
  ['Laub', 0x428354],
  ['Laterne', 0xffce6d],
  ['Wasser', 0x409faf],
  ['Backstein', 0xb75944],
  ['Kiefer', 0x805034],
  ['Wolle', 0xfff8de],
  ['Fliesen', 0x80baba],
  ['Basalt', 0x293547],
  ['Koralle', 0xe57551],
  ['Lavendel', 0x8271aa],
  ['Honig', 0xe8a637],
  ['Marmor', 0xf8eade],
  ['Blüten', 0xd0789d],
  ['Tür', 0x8c4a36],
  ['Offene Tür', 0x806747],
  ['Werkbank', 0x986039],
]
export const key = (x, y, z) => x + ',' + y + ',' + z
export const solid = (id) => !!id && id !== 11 && id !== 23
export const cell = (n) => Math.floor(n / unit)
export const chunk = (n) => Math.floor(n / chunkSize)
export function hash(x, z, seed = 818) {
  let h = Math.imul(x, 73856093) ^ Math.imul(z, 19349663) ^ Math.imul(seed, 83492791)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function ground(x, z, seed = 818) {
  if (x >= -20 && x <= 20 && z >= -26 && z < 34) return 0
  const ridge = Math.max(0, Math.sin(0.067 * x + 0.2 * seed) + Math.cos(0.064 * z) - 0.94)
  const coast = 34 - Math.hypot(x * 0.84, z * 0.79) + 5 * Math.sin(0.17 * z + 0.12 * x)
  const island = 10 - Math.hypot(x - 51, z - 24)
  const beach = Math.max(coast, island)
  const river = Math.abs(x + 33 + 6 * Math.cos(0.083 * z))
  const height = Math.sin(0.14 * x + seed * 0.11) * 2 + Math.cos(0.178 * z) * 1.6 + ridge * 11
  if (nearHome(x, z)) return Math.min(1, Math.max(-1, Math.floor(height * 0.45)))
  if (river < 3) return -4
  if (beach < 0 && Math.abs(x) < 76 && Math.abs(z) < 74)
    return Math.max(-6, Math.floor(beach * 0.38) - 1)
  if (beach >= 0 && beach < 5) return -1
  return Math.max(-6, Math.floor(1 + height))
}
function nearHome(x, z) {
  return Math.abs(x) < 24 && z > -29 && z < 36
}
function origin(x, z) {
  return (z >= -12 && z < 16 && x >= -12 && x < 13) || (z >= -22 && z < 0 && x >= 0 && x < 8)
}
// The ground plan uses the room centres of the classic house. All its walls,
// floors, doors and large furniture are editable blocks, not one static mesh.
function house() {
  const initial = new Map(),
    actions = new Map()
  function fill(x, y, z, w, h, d, id, action) {
    for (let i = x; i < x + w; i++)
      for (let j = y; j < y + h; j++)
        for (let k = z; k < z + d; k++) {
          const pos = key(i, j, k)
          initial.set(pos, id)
          if (action) actions.set(pos, action)
          else actions.delete(pos)
        }
  }
  for (let x = -12; x <= 12; x++)
    for (let z = -22; z < 16; z++)
      if (origin(x, z)) fill(x, -1, z, 1, 1, 1, z < -12 || (x > 3 && z >= 5) ? 15 : 1)
  fill(-12, -1, 16, 16, 1, 6, 13)
  fill(-12, 0, -12, 12, 5, 1, 7)
  fill(-12, 0, -11, 1, 5, 27, 7)
  fill(0, 0, -22, 8, 5, 1, 15)
  fill(0, 0, -21, 1, 5, 9, 7)
  fill(7, 0, -21, 1, 2, 21, 15)
  fill(0, 0, -12, 8, 3, 1, 7)
  fill(0, 0, -11, 1, 3, 11, 7)
  fill(-12, 0, 0, 25, 3, 1, 7)
  fill(12, 0, 1, 1, 2, 15, 7)
  fill(4, 0, 1, 1, 2, 4, 7)
  fill(4, 0, 5, 8, 2, 1, 7)
  for (const [x, z, w, d] of [
    [1, -12, 2, 1],
    [0, -9, 1, 2],
    [1, 0, 2, 1],
    [5, 0, 2, 1],
    [7, -4, 1, 3],
  ]) {
    fill(x, 0, z, w, 4, d, 0)
    fill(x, 0, z, w, 4, d, 23)
  }
  for (const [x, z, w, d] of [
    [2, -22, 4, 1],
    [-12, -8, 1, 5],
    [-10, -12, 4, 1],
  ])
    fill(x, 2, z, w, 2, d, 6)
  // Bedroom, office, bath and hallway.
  fill(-9, 0, -7, 6, 1, 6, 13, 'anniversary')
  fill(-9, 1, -7, 6, 1, 6, 14, 'anniversary')
  fill(-9, 1, -6, 6, 1, 3, 17, 'anniversary')
  fill(-9, 2, -2, 6, 1, 1, 18, 'anniversary')
  fill(-8, 2, -5, 2, 1, 1, 12, 'album')
  fill(-11, 0, -11, 9, 2, 1, 13, 'games')
  fill(-10, 2, -11, 3, 2, 1, 16, 'pc')
  fill(-6, 2, -11, 1, 1, 1, 17, 'switch')
  fill(-5, 2, -11, 1, 1, 1, 15, 'switch2')
  fill(-3, 2, -11, 1, 1, 1, 10, 'date')
  fill(4, 0, -16, 3, 1, 3, 20, 'bath')
  fill(6, 1, -16, 1, 4, 3, 6, 'bath')
  fill(1, 0, -20, 1, 2, 3, 14, 'bath')
  fill(5, 0, -11, 2, 3, 3, 13, 'date')
  fill(6, 2, -2, 1, 2, 2, 20, 'calendar')
  fill(6, 4, -2, 1, 1, 2, 12, 'calendar')
  // Living room, record player and the gaming table.
  fill(-11, 0, 1, 1, 2, 6, 13, 'tv')
  fill(-11, 2, 2, 1, 3, 5, 16, 'tv')
  fill(-10, 0, 2, 1, 1, 2, 20, 'ps5')
  fill(-6, 0, 1, 3, 1, 7, 8, 'sofa')
  fill(-4, 1, 1, 1, 2, 7, 8, 'sofa')
  for (const z of [1, 7]) fill(-6, 1, z, 3, 1, 1, 8, 'sofa')
  fill(-5, 1, 2, 1, 1, 1, 19, 'sofa')
  fill(-5, 1, 6, 1, 1, 1, 17, 'sofa')
  fill(-9, -1, 1, 3, 1, 7, 17)
  fill(-9, 0, 3, 2, 1, 3, 13, 'games')
  fill(-10, 0, 8, 2, 2, 2, 13, 'music')
  fill(-10, 2, 8, 2, 1, 2, 16, 'music')
  fill(-10, 0, 12, 2, 2, 2, 18, 'spotify')
  fill(0, 0, 10, 3, 2, 3, 1, 'date')
  fill(1, 2, 11, 1, 1, 1, 21, 'secret')
  // Kitchen and utility room.
  fill(5, 0, 6, 2, 5, 2, 20, 'date')
  fill(7, 0, 6, 5, 2, 2, 8, 'cooking')
  fill(10, 0, 8, 2, 2, 7, 8, 'cooking')
  fill(10, 2, 9, 2, 1, 2, 16, 'cooking')
  fill(11, 3, 10, 1, 1, 1, 12, 'cooking')
  fill(10, 0, 2, 2, 2, 2, 14, 'secret')
  fill(7, 0, 13, 2, 2, 2, 24)
  for (const [x, z] of [
    [-2, 1],
    [11, 14],
    [-11, 15],
    [-11, -2],
  ]) {
    fill(x, 0, z, 1, 1, 1, 12)
    fill(x, 1, z, 1, 1, 1, 9)
    fill(x, 2, z, 1, 1, 1, 21)
  }
  for (const x of [-12, 3])
    for (const z of [16, 21]) {
      fill(x, 0, z, 1, 4, 1, 13)
      fill(x, 4, z, 1, 1, 1, 10)
    }
  fill(-10, 0, 18, 3, 1, 2, 14, 'date')
  fill(-10, 1, 18, 1, 1, 2, 19, 'date')
  fill(-6, 0, 18, 2, 1, 2, 1, 'date')
  for (let x = 3; x < 12; x++)
    for (let z = 22; z < 30; z++) if ((x - 7) ** 2 + (z - 26) ** 2 < 18) fill(x, -1, z, 1, 1, 1, 11)
  return { initial, actions }
}
const { initial, actions } = house()
export function reserved(x, y, z) {
  return (
    (x === -11 && z >= 9 && z <= 12 && y >= 0 && y < 6) ||
    (x >= -3 && x <= 0 && z >= 6 && z <= 7 && y >= -1 && y < 5)
  )
}
export function landscape(changes = {}, seed = 818) {
  const terrain = new Map()
  function column(x, z) {
    const idx = x * 4096 + z
    if (terrain.has(idx)) return terrain.get(idx)
    if (terrain.size > 49000) terrain.clear()
    const level = ground(x, z, seed),
      home = nearHome(x, z)
    const ax = Math.floor(x / 7) * 7 + 3,
      az = Math.floor(z / 7) * 7 + 3
    const tree = !home && hash(ax, az, seed) > 0.43 && ground(ax, az, seed) >= 0
    const c = {
      level,
      dist: Math.max(Math.abs(x - ax), Math.abs(z - az)),
      tree: tree ? ground(ax, az, seed) + 5 + Math.floor(hash(az, ax, seed) * 3) : -30,
      flower: !home && hash(x, z, seed) > 0.943,
    }
    terrain.set(idx, c)
    return c
  }
  function generated(x, y, z) {
    if (y < base) return 2
    if (y >= top) return 0
    if (x >= -12 && x <= 12 && z >= -22 && z <= 29 && y >= -1 && y <= 5) {
      const built = initial.get(key(x, y, z))
      if (built !== undefined) return built
    }
    const { level, dist, tree, flower } = column(x, z)
    if (y >= level) {
      if (y < -1) return 11
      if (y < tree && dist === 0) return 13
      if (y >= tree - 2 && y <= tree + 1 && dist <= (y === tree + 1 ? 1 : 2)) return 9
      if (y === level && level >= 0 && flower) return 21
      return 0
    }
    if (y === level - 1) return level < 0 ? 5 : level > 8 ? 20 : 4
    if (
      !nearHome(x, z) &&
      y >= base + 2 &&
      y < level - 3 &&
      Math.sin(0.21 * x + y * 0.66) + Math.cos(0.18 * z + y * 0.42) > 1.48
    )
      return 0
    return y < level - 3 ? 2 : 3
  }
  function get(x, y, z) {
    return changes[key(x, y, z)] ?? generated(x, y, z)
  }
  function write(x, y, z, id) {
    if (
      ![x, y, z, id].every(Number.isInteger) ||
      Math.max(Math.abs(x), Math.abs(z)) > limit ||
      y <= base ||
      y >= top ||
      id < 0 ||
      id >= blocks.length ||
      reserved(x, y, z)
    )
      return false
    const k = key(x, y, z)
    if (id === generated(x, y, z)) delete changes[k]
    else {
      if (!(k in changes) && Object.keys(changes).length >= 30000) return false
      changes[k] = id
    }
    return true
  }
  function action(x, y, z) {
    const id = get(x, y, z)
    if (id === 22 || id === 23) return 'door'
    if (id === 24) return 'craft'
    if (id === 10) return 'lamp'
    return changes[key(x, y, z)] === undefined ? actions.get(key(x, y, z)) : undefined
  }
  function obstructed(x, y, z, height = 1.86) {
    if (Math.max(Math.abs(x), Math.abs(z)) > limit * unit - 0.5 || y > top * unit + 4) return true
    for (let a = cell(x - 0.19); a <= cell(x + 0.19); a++)
      for (let c = cell(z - 0.19); c <= cell(z + 0.19); c++)
        for (let b = cell(y + 0.001); b <= cell(y + height - 0.001); b++)
          if (solid(get(a, b, c)) || (a === -11 && c >= 9 && c <= 12 && b >= 0 && b < 6))
            return true
    return false
  }
  return { get, write, generated, action, obstructed, column }
}
export function overlaps([x, y, z], [a, b, c], height = 1.86) {
  return (
    x + 0.19 > a * unit &&
    x - 0.19 < (a + 1) * unit &&
    y + height > b * unit &&
    y < (b + 1) * unit &&
    z + 0.19 > c * unit &&
    z - 0.19 < (c + 1) * unit
  )
}
export function move(field, player, keys, delta) {
  const p = player.p,
    held = (k) => +keys.has(k)
  const forward = held('KeyW') - held('KeyS'),
    side = held('KeyD') - held('KeyA')
  const yaw = p[3],
    low = held('ShiftLeft') || held('ShiftRight')
  const speed = player.fly ? 6.6 : low ? 1.32 : held('KeyR') ? 5 : 3.1
  const t = delta / Math.max(1, Math.ceil(delta * 90))
  const factor = (speed * t) / Math.max(1, Math.hypot(side, forward))
  const dx = (Math.cos(yaw) * side - Math.sin(yaw) * forward) * factor
  const dz = (-Math.sin(yaw) * side - Math.cos(yaw) * forward) * factor
  player.moving = dx || dz ? speed : 0
  for (let tick = 0; tick < Math.ceil(delta * 90); tick++) {
    const blocked = (x, y, z) => field.obstructed(x, y, z, player.height)
    if (!blocked(p[0] + dx, p[1], p[2])) p[0] += dx
    if (!blocked(p[0], p[1], p[2] + dz)) p[2] += dz
    const standing = blocked(p[0], p[1] - 0.018, p[2])
    if (player.fly) player.v = (held('Space') - low) * speed
    else if (standing && held('Space')) player.v = 5.8
    else player.v = Math.max(-17, player.v - t * 17)
    if (!blocked(p[0], p[1] + t * player.v, p[2])) p[1] += t * player.v
    else {
      if (player.v < 0) p[1] = Math.round(p[1] / unit) * unit
      player.v = 0
    }
  }
}
export function adjacentChunks(x, z) {
  const out = new Set()
  for (const [a, b] of [
    [x, z],
    [x - 1, z],
    [x + 1, z],
    [x, z + 1],
    [x, z - 1],
  ])
    out.add(chunk(a) + ',' + chunk(b))
  return out
}
export const recipes = [
  [1, 13, 1, 4],
  [12, 3, 2, 2],
  [10, 5, 2, 1],
  [24, 1, 4, 1],
]
export function craft(bag, i) {
  const [id, resource, need, n] = recipes[i]
  if ((bag[resource] || 0) < need || (bag[id] || 0) + n > 9999) return false
  bag[resource] -= need
  bag[id] = (bag[id] || 0) + n
  return true
}
