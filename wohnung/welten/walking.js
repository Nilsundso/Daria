// Both walkers use one time axis. A reservation covers the complete segment
// between adjacent cells, including head-on swaps and diagonal near misses.
export const clearance = 0.56
export function separation(a, b, c, d) {
  const x = a[0] - c[0],
    z = a[1] - c[1]
  const u = b[0] - d[0] - x,
    v = b[1] - d[1] - z
  const length = u * u + v * v
  const t = length ? Math.max(0, Math.min(1, -(x * u + z * v) / length)) : 0
  return (x + t * u) ** 2 + (z + t * v) ** 2
}
const at = (path, i) => path[Math.min(i, path.length - 1)]
const distance2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
const radius2 = clearance ** 2 - 1e-8
function safe(a, b, other, t) {
  const c = at(other, t),
    d = at(other, t + 1)
  // Older saves allow a slightly smaller starting distance. Only let
  // those positions move apart, never shrink the gap.
  return separation(a, b, c, d) >= Math.min(radius2, distance2(a, c) - 1e-10)
}
function stays(p, other, t) {
  if (distance2(p, other.at(-1)) < radius2) return false
  for (let i = t; i < other.length - 1; i++)
    if (separation(p, p, other[i], other[i + 1]) < radius2) return false
  return true
}
function compatible(a, b) {
  if (distance2(a.at(-1), b.at(-1)) < radius2) return false
  for (let i = 0; i < Math.max(a.length, b.length) - 1; i++)
    if (!safe(at(a, i), at(a, i + 1), b, i)) return false
  return true
}

// Exact static distances give the timed search a tight lower bound even
// when the shortest route first leads away from the destination.
function distances(grid, goal) {
  const { links } = grid
  if (!links[goal]) return null
  const dist = new Int16Array(links.length).fill(-1)
  const queue = new Uint16Array(links.length)
  let count = 1
  dist[goal] = 0
  queue[0] = goal
  for (let i = 0; i < count; i++) {
    const u = queue[i]
    for (const n of links[u])
      if (dist[n] === -1) {
        dist[n] = dist[u] + 1
        queue[count++] = n
      }
  }
  return dist
}
function direct(grid, start, field) {
  let n = grid.entry(start),
    dir = 0
  if (!field || field[n] == null || field[n] < 0) return null
  const path = [start]
  if (distance2(start, grid.points[n]) > 1e-10) path.push(grid.points[n])
  while (field[n] > 0) {
    const choices = grid.links[n]
    const next =
      choices.includes(n + dir) && field[n + dir] === field[n] - 1
        ? n + dir
        : choices.find((v) => field[v] === field[n] - 1)
    dir = next - n
    n = next
    path.push(grid.points[n])
  }
  return path
}

// A* over (walkable cell, time). Once the leader stops the remaining
// problem is static. With no goal, find the nearest safe place to give way.
function alternate(grid, start, field, other) {
  const { points, links } = grid
  const origin = grid.entry(start)
  if (origin < 0) return null
  // Join the grid before taking any lateral detour. In particular a
  // mid-step cancellation must not shortcut the corner of an obstacle.
  const centre = points[origin]
  if (distance2(start, centre) > 1e-10) {
    if (!safe(start, centre, other, 0)) return null
    const rest = alternate(grid, centre, field, other.length > 1 ? other.slice(1) : other)
    return rest && [start, ...rest]
  }
  const horizon = other.length - 1,
    buckets = [],
    visited = new Map()
  const push = (id, t, prev, point) => {
    const rank = t + (field?.[id] ?? 0)
    const key = Math.min(t, horizon) * points.length + id
    const old = visited.get(key)
    if (old && old.t <= t) return
    const record = { id, t, prev, point, key }
    visited.set(key, record)
    ;(buckets[rank] ??= []).push(record)
  }
  push(origin, 0, null, start)
  // Budget protects a frame in malformed or completely enclosed layouts.
  for (let rank = 0; rank < buckets.length && visited.size < 24000; rank++) {
    const bucket = buckets[rank]
    while (bucket?.length) {
      const current = bucket.pop()
      if (visited.get(current.key) !== current) continue
      const { id, t, point } = current
      if ((!field || field[id] === 0) && stays(point, other, t)) {
        const path = []
        for (let node = current; node; node = node.prev) path.push(node.point)
        return path.reverse()
      }
      const options = links[id]
      for (let j = -1; j < options.length; j++) {
        const next = j < 0 ? id : options[j]
        const pos = j < 0 ? point : points[next]
        if (!safe(point, pos, other, t)) continue
        push(next, t + 1, current, pos)
      }
    }
  }
  return null
}

function pair(i, path, peer) {
  return i === 0 ? [path, peer] : [peer, path]
}

// A null target means idle, waiting or occupied. Only an unoccupied
// bystander may step aside. Never displace a seated or working actor.
export function planWalks(grid, starts, targets, locked = [false, false]) {
  const fields = targets.map((p) => p && distances(grid, grid.index(p)))
  const paths = targets.map((p, i) => (p ? direct(grid, starts[i], fields[i]) : [starts[i]]))
  const failed = paths.findIndex((p) => !p)
  if (failed >= 0) return { failed }
  if (!targets.some(Boolean) || compatible(...paths)) return { paths }
  const both = targets.every(Boolean)
  const same = both && distance2(paths[0].at(-1), paths[1].at(-1)) < radius2
  if (both && !same) {
    for (const leader of [0, 1]) {
      const i = 1 - leader
      const adjusted = alternate(grid, starts[i], fields[i], paths[leader])
      if (adjusted) return { paths: pair(leader, paths[leader], adjusted) }
    }
  }
  // Serve a shared destination in turn, or move past a stationary partner.
  // If both requested the same spot, the closer actor uses it first.
  const i = same ? +(paths[1].length < paths[0].length) : targets[0] ? 0 : 1,
    j = 1 - i
  const hold = targets[j] ? j : undefined
  const parked = [starts[j]]
  if (compatible(paths[i], parked)) return { paths: pair(i, paths[i], parked), hold }
  if (distance2(paths[i].at(-1), starts[j]) >= radius2) {
    const detour = alternate(grid, starts[i], fields[i], parked)
    if (detour) return { paths: pair(i, detour, parked), hold }
  }
  if (locked[j]) return { paths: starts.map((p) => [p]), hold: i }
  const yieldPath = alternate(grid, starts[j], null, paths[i])
  if (yieldPath) return { paths: pair(i, paths[i], yieldPath), hold }
  // A short head start lets a bystander retreat from the mouth of a door.
  const later = [...Array(5).fill(starts[i]), ...paths[i]]
  const early = alternate(grid, starts[j], null, later)
  if (early) return { paths: pair(i, later, early), hold }
  return { failed: i }
}
