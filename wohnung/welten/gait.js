// Reserve the same centres as the navigation grid, but plan contacts by
// distance. A stance starts half a step before its centre and ends half a
// step after it. The two half-steps at the ends leave both feet together.
const { hypot, cos, sin, atan2, ceil, abs, min, max } = Math
export const turn = (from, to) => atan2(sin(to - from), cos(to - from))
const mix = (a, b, u) => a + (b - a) * u
const ease = (u) => u * u * (3 - 2 * u)
function ankleAt({ x, z, yaw }, side, m) {
  return { x: x + side * m.width * cos(yaw), z: z - side * m.width * sin(yaw), y: m.ankle, yaw }
}
export function supportHeight(x, z, yaw, feet, { width, upper, lower, ankle }) {
  const leg = upper + lower
  let height = leg + ankle
  for (const [i, foot] of feet.entries()) {
    const s = i ? 1 : -1
    const u = foot.x - x - s * width * cos(yaw)
    const v = foot.z - z + s * width * sin(yaw)
    height = min(height, foot.y + Math.sqrt(max(0, leg * leg - u * u - v * v)))
  }
  return height
}

// Drop duplicate points (waiting for the partner) from the geometric
// path only. The scheduler still controls exactly when distance advances.
export function route(path, from) {
  const edges = []
  let length = 0
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1]
    const dx = path[i][0] - x,
      dz = path[i][1] - z
    const amount = hypot(dx, dz)
    if (!amount) continue
    edges.push({ x, z, dx, dz, amount, at: length, yaw: atan2(dx, dz) })
    length += amount
  }
  if (!edges.length) return null
  // When yielding in a corridor, step backwards for a short retreat
  // instead of spinning around twice within one or two steps.
  let short = false
  for (let i = 1; i < edges.length; i++) {
    const heading = edges[i - 1].yaw
    if (cos(edges[i].yaw - heading) > -0.98) continue
    let j = i
    while (j < edges.length && cos(edges[j].yaw - heading) < -0.98) j++
    if (
      j < edges.length &&
      edges[j].at - edges[i].at <= 1.4 &&
      cos(edges[j].yaw - heading) > 0.98
    ) {
      for (let k = i; k < j; k++) edges[k].yaw = heading
      i = j
    } else short = true
  }
  const ahead = point(min(length, 0.31))
  const rotate = turn(
    from,
    length < 0.32 ? edges.at(-1).yaw : atan2(ahead.x - path[0][0], ahead.z - path[0][1]),
  )
  const duration = abs(rotate) > 0.18 ? 0.07 + 0.119 * abs(rotate) : 0
  function point(d) {
    d = min(length, max(0, d))
    let l = 0,
      h = edges.length
    while (h - l > 1) {
      const k = (l + h) >> 1
      if (edges[k].at <= d) l = k
      else h = k
    }
    const e = edges[l],
      ratio = (d - e.at) / e.amount
    return { x: e.x + ratio * e.dx, z: e.z + ratio * e.dz, yaw: e.yaw }
  }
  return { length, point, from, rotate, duration, short, elapsed: 0, distance: 0 }
}

function pivot(walk, m) {
  return pivotStep(walk.point(0), walk.from, walk.rotate, walk.elapsed / walk.duration, m)
}

export function pivotStep(center, from, rotate, progress, m) {
  const pairs = max(1, ceil(abs(rotate) / 1.34))
  const clock = progress * pairs * 2
  const facing = from + rotate * progress
  const feet = [-1, 1].map((s) => {
    const lead = s * rotate > 0 ? 0 : 1
    const n = max(0, Math.floor((clock - lead) / 2))
    const u = ease(min(1, max(0, clock - lead - n * 2)))
    const yaw = from + (rotate * (n + u)) / pairs
    const foot = ankleAt({ ...center, yaw }, s, m)
    foot.y += 0.051 * m.scale * 4 * u * (1 - u)
    return foot
  })
  return { ...center, yaw: facing, feet, phase: 0 }
}

// Cache the alternating footholds once per route and set of proportions.
// At a hairpin two different grid segments can pass over the same point.
// Spread the turn across contacts and keep both shoes on their own side
// at each transfer of weight. Endpoints remain fixed for the seat poses.
function footprints(walk, m) {
  const { length, point } = walk
  const sweep = abs(turn(walk.from + walk.rotate, point(length).yaw))
  const count = max(
    sweep > 0.1 ? 2 : 1,
    ceil(length / min(walk.short ? 0.34 : 0.55, (m.upper + m.lower) * 0.77)),
    ceil(sweep / 1.18),
  )
  const span = length / count
  const centers = []
  for (let n = 0; n <= count; n++) {
    const d = n * span
    const center = point(d)
    if (n === 0) center.yaw = walk.from + walk.rotate
    else if (n < count) {
      const a = point(d - span * 0.72),
        b = point(d + span * 0.72)
      const direction = atan2(b.x - a.x, b.z - a.z)
      if (hypot(b.x - a.x, b.z - a.z) > 1e-6 && cos(direction - center.yaw) > -0.3)
        center.yaw = direction
    }
    if (n) center.yaw = centers[n - 1].yaw + turn(centers[n - 1].yaw, center.yaw)
    centers.push(center)
  }
  const angles = centers.map((c) => c.yaw)
  for (let n = 1; n < count; n++)
    centers[n].yaw = 0.25 * (angles[n - 1] + 2 * angles[n] + angles[n + 1])
  const contacts = centers.map((c, i) => ankleAt(c, i % 2 ? -1 : 1, m))
  for (let pass = 0; pass < 5; pass++) {
    for (let i = 0; i < count; i++) {
      const a = contacts[i],
        b = contacts[i + 1],
        angle = (a.yaw + b.yaw) * 0.5
      const sign = i % 2 ? -1 : 1,
        x = sign * cos(angle),
        z = -sign * sin(angle)
      const gap = (a.x - b.x) * x + (a.z - b.z) * z
      if (gap >= 1.8 * m.width) continue
      const adjust = (1.8 * m.width - gap) / (i === 0 || i === count - 1 ? 1 : 2)
      if (i > 0) {
        a.x += x * adjust
        a.z += z * adjust
      }
      if (i + 1 < count) {
        b.x -= x * adjust
        b.z -= z * adjust
      }
    }
  }
  return { count, span, centers, contacts, m }
}

function stride(walk, m) {
  if (walk.steps?.m !== m) walk.steps = footprints(walk, m)
  const { count, span, centers, contacts } = walk.steps
  const phase = min(count, walk.distance / span)
  const index = Math.round(phase)
  const side = index % 2 ? -1 : 1
  const u = (phase - max(0, index - 0.5)) / (index === 0 || index === count ? 0.5 : 1)
  const v = ease(u)
  const center = walk.point(walk.distance)
  const n = Math.floor(phase)
  center.yaw = mix(centers[n].yaw, centers[min(n + 1, count)].yaw, ease(phase - n))
  const support = contacts[index]
  const a = contacts[index - 1] ?? ankleAt(centers[0], -side, m)
  const b = contacts[index + 1] ?? ankleAt(centers[count], -side, m)
  const free = {
    x: mix(a.x, b.x, v),
    z: mix(a.z, b.z, v),
    yaw: mix(a.yaw, b.yaw, v),
    y: m.ankle + min(0.115 * m.scale, span * 0.24) * 4 * v * (1 - v),
  }
  // Lead the airborne foot around the outside of a corner. At both
  // ends the correction is zero and the next planted pose takes over.
  if (index > 0 && index < count) {
    const through = ankleAt(centers[index], -side, m)
    const lift = 4 * v * (1 - v)
    free.x += (through.x - (a.x + b.x) * 0.5) * lift
    free.z += (through.z - (a.z + b.z) * 0.5) * lift
  }
  const x = side * cos(center.yaw),
    z = -side * sin(center.yaw)
  const gap = (support.x - free.x) * x + (support.z - free.z) * z
  const outward = max(0, 1.71 * m.width - gap)
  free.x -= outward * x
  free.z -= outward * z
  return { ...center, feet: side === 1 ? [free, support] : [support, free], phase }
}
export function walkingPose(walk, m) {
  const frame = walk.elapsed < walk.duration ? pivot(walk, m) : stride(walk, m)
  const { x, z, yaw, feet } = frame
  frame.height = supportHeight(x, z, yaw, feet, m)
  frame.weight = 0
  frame.lean = 0
  frame.walking = true
  return frame
}
