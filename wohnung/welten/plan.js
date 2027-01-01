import { atBed } from './bed.js'

// Rectangles in the apartment's x,z axes. The two openings to the kitchen
// and terrace, and the bedroom, bath and utility doors stay walkable.
const scale = 5
const zones = [
  [-5.91, 0.1, 1.97, 7.8],
  [1.8, 2.81, 6.18, 7.65],
  [-5.9, -5.88, -0.08, -0.08],
  // Keep the grid nodes on the two wall axes (-6 and 0) closed.
  // Only the explicit door rectangles below may bridge those rooms.
  [0.08, -5.9, 3.88, -0.1],
  [0.1, -9.9, 3.88, -6.1],
  [0.1, -10.9, 3.28, -9.7],
  [2.12, 0.1, 6.15, 2.59],
  [-5.88, 7.8, 1.88, 10.96],
  [-5.65, 10.65, 5.66, 14.67],
  [-0.48, -4.67, 0.58, -3.56],
  [0.45, -6.54, 1.48, -5.45],
  [0.46, -0.54, 1.54, 0.56],
  [2.5, -0.58, 3.48, 0.61],
]
const fixed = [
  [-5.95, 0.19, -5.06, 3.55],
  [-5.99, 3.69, -5.32, 7.41],
  [-3.13, 0.34, -1.69, 4.25],
  [-4.47, 1.34, -3.52, 3.14],
  [-5.37, 3.97, -4.43, 4.97],
  [-5.36, 5.54, -3.85, 7],
  [-3.44, 7, -2.84, 7.77],
  [-0.65, 4.59, 2.19, 7.13],
  [-1.53, 0.28, -0.98, 0.86],
  [-4.75, -3.53, -1.58, -0.12],
  [-5.6, -1.31, -0.71, -0.33],
  [-5.9, -5.91, -0.65, -4.77],
  [-4.57, -4.8, -3.58, -3.77],
  [1.68, -4.48, 2.45, -2.68],
  [2.3, -4.58, 2.45, -2.61],
  [2.3, -6, 2.45, -5.76],
  [2.35, -2.7, 4.1, -1.97],
  [3.17, -5.9, 4, -2.64],
  [2.12, -7.96, 3.99, -6],
  [2.21, -9.28, 4, -8.22],
  [0.04, -10.04, 1.01, -8.39],
  [1.34, -10.98, 3.4, -9.99],
  [4.92, 0.1, 6.3, 1.62],
  [2.86, 1.87, 6.29, 2.7],
  [2.04, 2.67, 6.3, 3.99],
  [2, 4.56, 3.06, 7.78],
  [5.16, 3, 6.3, 7.8],
  [2.11, 6.63, 6.3, 7.81],
  [-5.87, 8.22, -4.77, 10.4],
  [0.57, 8.92, 1.71, 10.66],
  [1.12, 11, 5.59, 15.09],
  [-6, 7.7, -5, 7.91],
  [-3.1, 7.7, -2.37, 7.91],
  [-0.55, 7.7, 0.04, 7.91],
]
const inside = (r, x, z, pad = 0) =>
  x >= r[0] - pad && x <= r[2] + pad && z >= r[1] - pad && z <= r[3] + pad
export const catalog = [
  ['Sessel', 1.14, 1.08, 'Sitzen'],
  ['Hocker', 0.62, 0.62, 'Sitzen'],
  ['Sofa', 2.3, 1.04, 'Sitzen'],
  ['Beistelltisch', 0.8, 0.8, 'Tische'],
  ['Kaffeetafel', 1.33, 0.79, 'Tische'],
  ['Leselampe', 0.52, 0.52, 'Licht'],
  ['Gummibaum', 0.68, 0.68, 'Pflanzen'],
  ['Blumenkübel', 0.62, 0.62, 'Pflanzen'],
  ['Bücherbord', 1.2, 0.43, 'Regale'],
  ['Raumteiler', 1.85, 0.19, 'Wände'],
  ['Sprossenfenster', 1.85, 0.19, 'Wände'],
  ['Türbogen', 1.85, 0.22, 'Wände'],
]
// Only these three pieces belong to the initial house. While a moved layout is
// active, replace the corresponding obstacle instead of leaving an invisible one.
export const fixtures = [
  ['Wohnsofa', 3.92, 1.44, 'Bestand', 2],
  ['Couchtisch', 0.94, 1.8, 'Bestand', 3],
  ['Doppelbett', 3.18, 3.43, 'Bestand', 9],
]
export const dimensions = (f) => (f.kind >= 12 ? fixtures[f.kind - 12] : catalog[f.kind])
function staticObstacles(items, draft) {
  if (!items.some((o) => o.kind >= 12) && !(draft?.kind >= 12)) return fixed
  const ignored = new Set()
  for (const f of items) if (f.kind >= 12) ignored.add(dimensions(f)[4])
  if (draft?.kind >= 12) ignored.add(dimensions(draft)[4])
  if (ignored.has(9)) ignored.add(10) // Both bedside tables move with the bed.
  return fixed.filter((_, i) => !ignored.has(i))
}
export function bounds(f) {
  const [, w, d] = dimensions(f),
    x = (f.rot % 2 ? d : w) * 0.5,
    z = (f.rot % 2 ? w : d) * 0.5
  return [f.x - x, f.z - z, f.x + x, f.z + z]
}
function footprint(f) {
  const boxes = [bounds(f)]
  if (f.kind === 14) {
    const c = Math.cos((f.rot * Math.PI) / 2),
      s = Math.sin((f.rot * Math.PI) / 2)
    for (const dir of [-1, 1]) {
      const x = f.x + dir * 2.013 * c - 1.09 * s,
        z = f.z - dir * 2.013 * s - 1.09 * c
      boxes.push([x - 0.396, z - 0.396, x + 0.396, z + 0.396])
    }
  }
  return boxes
}
export function fits(f, items, people = []) {
  return footprint(f).every(
    (r) =>
      zones.slice(0, 9).some((z) => inside(z, r[0], r[1]) && inside(z, r[2], r[3])) &&
      !staticObstacles(items, f)
        .concat(items.filter((o) => o !== f).flatMap(footprint))
        .some((a) => r[0] < a[2] && r[2] > a[0] && r[1] < a[3] && r[3] > a[1]) &&
      !people.some((p) => inside(r, p[0], p[2], 0.25)),
  )
}
// The cooking waypoint is at the hob. Pulling the drawer out also
// requires room for a pair of steps behind it and the full tray width.
export function ovenClear(items, fullExtension = true) {
  const left = fullExtension ? 3.53 : 3.81
  return !items.some((f) =>
    footprint(f).some(([x, z, right, back]) => right > left && x < 5.16 && back > 4.84 && z < 5.87),
  )
}
function blocksPassage(f, r, x, z) {
  return f.kind === 11
    ? inside(r, x, z, 0.18) && Math.abs(f.rot % 2 ? f.z - z : f.x - x) >= 0.59
    : inside(r, x, z, 0.178)
}
function floorCheck(items, draft) {
  const barriers = staticObstacles(items, draft)
  const moving = items.flatMap((f) => footprint(f).map((r) => ({ f, r })))
  return (x, z) =>
    zones.some((r) => inside(r, x, z)) &&
    !barriers.some((r) => inside(r, x, z, 0.178)) &&
    !moving.some(({ f, r }) => blocksPassage(f, r, x, z))
}
export function walkable(x, z, items = []) {
  return floorCheck(items)(x, z)
}
export function clearSpot(x, z, items, other) {
  const valid = floorCheck(items)
  const free = (x, z) => valid(x, z) && (!other || Math.hypot(x - other[0], z - other[2]) >= 0.56)
  if (free(x, z)) return [x, z]
  const startX = Math.round(x * 5),
    startZ = Math.round(z * 5)
  for (let dist = 1; dist < 130; dist++)
    for (let d = -dist; d <= dist; d++) {
      for (const [a, b] of [
        [dist, d],
        [-dist, d],
        [d, dist],
        [d, -dist],
      ]) {
        const u = (startX + a) / 5,
          v = (startZ + b) / 5
        if (free(u, v)) return [u, v]
      }
    }
  return null
}
// Four neighbours prevent cutting through diagonal corners. Collapse straight runs.
export function route(from, to, items = []) {
  const valid = floorCheck(items)
  const snap = (v) => Math.round(v * scale)
  const [x, z] = from.map(snap),
    [tx, tz] = to.map(snap)
  if (![x, z, tx, tz].every(Number.isFinite) || !valid(tx / scale, tz / scale)) return null
  const queue = [[x, z, -1]],
    seen = new Set([x + z * 256])
  for (let i = 0; i < queue.length; i++) {
    const [a, b] = queue[i]
    if (a === tx && b === tz) {
      const path = []
      for (let j = i; j > 0; j = queue[j][2]) {
        const [u, v] = queue[j],
          end = path.at(-1),
          prev = path.at(-2)
        if (
          prev &&
          ((prev[0] === end[0] && u / scale === end[0]) ||
            (prev[1] === end[1] && v / scale === end[1]))
        )
          path.pop()
        path.push([u / scale, v / scale])
      }
      return path.reverse()
    }
    for (const [u, v] of [
      [a + 1, b],
      [a - 1, b],
      [a, b + 1],
      [a, b - 1],
    ]) {
      const key = u + v * 256
      if (seen.has(key)) continue
      seen.add(key)
      if (valid(u / scale, v / scale)) queue.push([u, v, i])
    }
  }
  return null
}
export function history(initial) {
  const undo = [],
    redo = []
  let now = structuredClone(initial)
  function apply(from, to) {
    if (from.length) {
      to.push(now)
      now = from.pop()
    }
    return structuredClone(now)
  }
  return {
    change(value) {
      undo.push(now)
      if (undo.length > 60) undo.shift()
      redo.length = 0
      now = structuredClone(value)
      return structuredClone(now)
    },
    undo: () => apply(undo, redo),
    redo: () => apply(redo, undo),
  }
}

export function activity(key, i, where, layout = []) {
  const pair = (x, z, dx, dz, angle) => [x + i * dx, z + i * dz, angle]
  let at, finish
  switch (key) {
    case 'nook':
      // The fixed armchair faces local -Z. Both readers reserve the same approach.
      at = [-3.6, 6, Math.PI - 1.28]
      finish = [-4.37, 0.631, 6.194, at[2]]
      break
    case 'sit':
    case 'read':
    case 'hug':
    case 'film':
    case 'play':
    case 'eat':
      at = pair(-3.4, 1, 0, 2.6, -Math.PI / 2)
      // Height is the cushion surface. The rig subtracts its own support
      // offset so legs of different lengths don't move the seat.
      finish = [
        -2.85,
        0.836,
        key === 'hug' ? 2.03 + i * 0.58 : key === 'film' ? 1.89 + i * 0.8 : 1.55 + i * 1.35,
        -Math.PI / 2,
      ]
      break
    case 'bedRead':
    case 'rest':
    case 'cuddle':
    case 'sleep':
      at = pair(-3.2, -3.8, 1, 0, 0)
      finish = [-3.85 + 1.35 * i, 1.27, -1.69, Math.PI]
      break
    case 'snackPrep':
      // Both actors request the same grid cell. planWalks grants it in turn.
      at = [3.4, 4.4, Math.PI]
      break
    case 'prepare':
    case 'bake':
    case 'cook':
      at = pair(4.6, 5.4, -0.8, -1, i ? Math.PI : Math.PI / 2)
      finish = i ? [3.8, 0, 4.047, Math.PI] : [4.951, 0, 5.4, Math.PI / 2]
      break
    case 'portion':
      at = pair(4.6, 6, 0, -1.2, Math.PI / 2)
      break
    case 'serve':
      at = pair(-1, 5.4, 0, 0.8, Math.PI / 2)
      break
    case 'dine':
      at = pair(-1, 5, 0, 1.6, i ? Math.PI : 0)
      finish = [0.187, 0.61, i ? 6.685 : 5.009, i ? Math.PI : 0]
      break
    case 'drink':
      at = pair(4.6, 5.4, -0.8, -1, i ? Math.PI : Math.PI / 2)
      break
    case 'dance':
      // Face each other on exact navigation cells, within arm's reach.
      at = pair(-2.6, 5.6, 0.8, 0, (i ? -1 : 1) * Math.PI / 2)
      break
    case 'hold':
      at = pair(-2.6, 5.4, 1, 0, i ? -0.18 : 0.18)
      break
    case 'water':
      at = [-3.15, 6.43, 0]
      break
    case 'wash':
      at = [1.6, -7.2, 1.57]
      finish = [2.92, 0.1, -7.15, Math.PI]
      break
    case 'wc':
      at = [1.8, -8.6, 1.57]
      break
    case 'brush':
      at = [1.4, -9.2, -1.57]
      break
    case 'pet':
      at = where === 'hippo' ? [0.8, 12, 1.57] : [-2.2, 12.1, -1.57]
      break
    case 'wave':
      at = pair(-2.8, 5.5, 1.28, 0, i ? -1.57 : 1.57)
      break
  }
  const sleeping = atBed(key)
  if (finish && (sleeping || ['sit', 'read', 'play', 'eat', 'hug', 'film'].includes(key))) {
    const f = layout.find((o) => o.kind === (sleeping ? 14 : 12))
    if (f) {
      const yaw = (f.rot * Math.PI) / 2,
        c = Math.cos(yaw),
        s = Math.sin(yaw)
      const place = (dx, dz) => [f.x + dx * c + dz * s, f.z - dx * s + dz * c]
      const offset = sleeping ? 0.67 : key === 'hug' ? 0.295 : key === 'film' ? 0.4 : 0.68
      const [x, z] = place((i ? -1 : 1) * offset, sleeping ? -0.105 : -0.36)
      at = [
        ...place((i ? -1 : 1) * (sleeping ? 0.51 : 1.26), sleeping ? 2.06 : -1.08),
        yaw - Math.PI,
      ]
      finish = [x, sleeping ? 1.27 : 0.836, z, sleeping ? yaw : yaw - Math.PI]
    }
  }
  if (key === 'pet' && where === 'hippo') return { key, at, finish, animal: 'hippo' }
  return { key, at, finish }
}

// Local +Z points away from the backrest. Approach from the front or an
// accessible side so a seat next to a wall can still be used.
function seating(f, i) {
  const yaw = (f.rot * Math.PI) / 2,
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  const dest = (x, z) => [f.x + x * c + z * s, f.z - x * s + z * c]
  const [, w, d] = dimensions(f),
    offset = f.kind === 2 ? (i ? 0.39 : -0.39) : 0
  const approaches = [
    dest(offset, d * 0.5 + 0.4),
    dest(w * 0.5 + 0.4, 0.2),
    dest(-w * 0.5 - 0.4, 0.2),
  ]
  const [x, z] = dest(offset, 0.046)
  return { approaches, finish: [x, 0.736, z, yaw] }
}
export function seatAction(f, i, key, items, from) {
  const { approaches, finish } = seating(f, i)
  const target = approaches.find((pos) => route(from, pos, items))
  return target ? { key, at: [...target, finish[3]], finish } : null
}

// One flood fill per preview position. Reuse the background grid throughout a
// drag. The padded border outside the house prevents wrapping between rows.
const entries = [
  ['Wohnzimmer', 1, 0],
  ['Wohnzimmer', 1, 0.6],
  ['Wohnzimmer', 1, -0.6],
  ['Schlafzimmer', 0, -4.2],
  ['Schlafzimmer', -0.6, -4.2],
  ['Schlafzimmer', 0.6, -4.2],
  ['Bad', 1, -6],
  ['Bad', 1, -5.4],
  ['Bad', 1, -6.6],
  ['Hauswirtschaft', 3, 0],
  ['Hauswirtschaft', 3, 0.6],
  ['Hauswirtschaft', 3, -0.6],
  ['Flur', 2.4, -5.2],
  ['Flur', 2.8, -5.2],
  ['Flur', 1.8, -5.2],
  ['Terrasse', -4, 7.8],
  ['Terrasse', -1.4, 7.8],
  ['Terrasse', 0.8, 7.8],
]
const x0 = Math.floor(Math.min(...zones.map((z) => z[0])) * scale) - 1
const z0 = Math.floor(Math.min(...zones.map((z) => z[1])) * scale) - 1
const stride = Math.ceil(Math.max(...zones.map((z) => z[2])) * scale) - x0 + 2
const rows = Math.ceil(Math.max(...zones.map((z) => z[3])) * scale) - z0 + 2
function tile(x, z) {
  const col = Math.round(x * scale) - x0,
    row = Math.round(z * scale) - z0
  if (col <= 0 || col >= stride - 1 || row <= 0 || row >= rows - 1) return -1
  return col + row * stride
}
const neighbours = [-1, 1, -stride, stride]
export function placementCheck(items, kind, world) {
  const size = stride * rows,
    base = new Uint8Array(size),
    seen = new Uint8Array(size),
    queue = new Uint16Array(size)
  const open = floorCheck(items, { kind })
  for (let z = 1; z < rows - 1; z++)
    for (let x = 1; x < stride - 1; x++)
      if (open((x + x0) / scale, (z + z0) / scale)) base[z * stride + x] = 1

  return (draft, people = []) => {
    if (draft.kind !== kind || !fits(draft, items, people)) return 'Hier ist kein Platz.'
    if (!ovenClear([draft])) return 'Bitte vor dem Backofen Platz zum Öffnen lassen.'
    const layout = items.concat(draft)
    seen.set(base)
    for (const r of footprint(draft))
      for (let z = Math.floor((r[1] - 0.18) * scale); z <= Math.ceil((r[3] + 0.18) * scale); z++)
        for (let x = Math.floor((r[0] - 0.18) * scale); x <= Math.ceil((r[2] + 0.18) * scale); x++)
          if (blocksPassage(draft, r, x / scale, z / scale)) seen[(z - z0) * stride + x - x0] = 0
    const start = tile(1, 0)
    if (!seen[start]) return 'Bitte den Durchgang zum Wohnzimmer frei lassen.'
    seen[start] = 2
    queue[0] = start
    let tail = 1
    for (let i = 0; i < tail; i++) {
      const origin = queue[i]
      for (const delta of neighbours) {
        const next = origin + delta
        if (seen[next] !== 1) continue
        queue[tail++] = next
        seen[next] = 2
      }
    }
    const reachable = ([x, z]) => seen[tile(x, z)] === 2
    for (const [name, x, z] of entries)
      if (!reachable([x, z])) return 'Der Weg ist versperrt · ' + name
    for (const p of people) {
      const cell = tile(p[0], p[2])
      // A person between two grid nodes can start from either adjacent spot,
      // as in route(). A truly isolated start must remain reachable.
      if (cell < 0 || (seen[cell] !== 2 && !neighbours.some((d) => seen[cell + d] === 2)))
        return 'Hier wäre eine Figur eingeschlossen.'
    }
    for (const [key, name] of [
      ['sleep', 'Bett'],
      ['sit', 'Wohnsofa'],
      ['snackPrep', 'Kühlschrank'],
      ['cook', 'Herd'],
      ['portion', 'Anrichten'],
      ['dine', 'Esstisch'],
      ['serve', 'Servierplatz'],
      ['wash', 'Dusche'],
      ['wc', 'Toilette'],
      ['brush', 'Waschbecken'],
    ]) {
      for (let i = 0; i < 2; i++)
        if (!reachable(activity(key, i, null, layout).at))
          return 'Der Zugang ist versperrt · ' + name
    }
    if (world === 'traum' && !reachable(activity('nook', 0).at))
      return 'Der Zugang ist versperrt · Lesesessel'
    for (const seat of layout)
      if (seat.kind <= 2) {
        for (let i = 0; i < (seat.kind === 2 ? 2 : 1); i++)
          if (!seating(seat, i).approaches.some(reachable))
            return 'Kein freier Zugang · ' + dimensions(seat)[0]
      }
    return ''
  }
}

// Cache the walkable nodes per layout. Time reservations use the very same
// 20 cm grid as the placement preview, including the opening in each arch.
export function walkingGrid(items = []) {
  const size = stride * rows,
    points = new Array(size),
    links = new Array(size)
  const open = floorCheck(items)
  for (let row = 1; row < rows - 1; row++) {
    for (let col = 1; col < stride - 1; col++) {
      const x = (col + x0) / scale,
        z = (row + z0) / scale,
        id = col + row * stride
      if (open(x, z)) points[id] = [x, z]
    }
  }
  for (const [id, p] of points.entries())
    if (p) {
      links[id] = neighbours.map((d) => id + d).filter((n) => points[n])
    }
  function entry([x, z]) {
    const id = tile(x, z)
    if (id === -1) return -1
    // A diagonal entry segment may not cut a furniture corner.
    const accessible = (n) => open(x, points[n][1]) && open(points[n][0], z)
    if (points[id] && accessible(id)) return id
    // An interpolated position may round onto the edge of a chair.
    const options = neighbours.map((d) => id + d).filter((n) => points[n])
    const distance = (n) => Math.hypot(points[n][0] - x, points[n][1] - z)
    return (
      options
        .sort((a, b) => distance(a) - distance(b))
        .find((n) => distance(n) < 0.27 && accessible(n)) ?? -1
    )
  }
  return { points, links, entry, index: ([x, z]) => tile(x, z) }
}
