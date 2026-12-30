// The last steps live inside the reserved interaction area. The movement
// is a function of saved progress so standing up, cancelling or reopening a
// paused apartment follows the same path without a second animation clock.
import { turn } from './routine.js'

const { sin, cos, hypot, ceil, abs, min, max } = Math
const mix = (a, b, t) => a + (b - a) * t
function ease(t, a = 0, b = 1) {
  const x = min(1, max(0, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}

export function approach(p, goal, progress, dining, dimensions) {
  const { scale, width, upper, lower, ankle } = dimensions
  const [x, y, z, angle] = goal
  const t = min(progress, 1 - progress)
  const pull = dining ? 0.4 : 0
  const chair = pull * ease(t, 0, 0.082) * (1 - ease(t, 0.222, 0.28))
  const bend = ease(t, 0.16, 0.222)
  const reach = min(0.45, upper * 0.982)
  const f = sin(angle),
    g = cos(angle)
  const dx = x + (reach - pull) * f - p[0],
    dz = z + (reach - pull) * g - p[2]
  const side = dx * g - dz * f
  const rotation = turn(p[3], angle)
  // Open the stance on the side of travel, then collect the trailing foot.
  // This keeps ankles from crossing when stepping sideways into a chair.
  const lead = side >= 0 ? 1 : -1
  // When arriving from behind, pivot before travelling. Otherwise the
  // leading foot would pass through the planted ankle during the turn.
  const lateral = (a) => lead * (dx * cos(a) - dz * sin(a))
  const pivot =
    lateral(p[3]) < 0 || lateral(p[3] + rotation * 0.5) < 0 ? ceil(abs(rotation) / 1.45) : 0
  const pairs =
    pivot +
    max(
      1,
      ceil(hypot(dx, dz) / min(0.55, (upper + lower) * 0.71)),
      pivot ? 0 : ceil(abs(rotation) / 1.45),
    )
  const count = 2 * pairs
  const clock = min(1, max(0, t / 0.16)) * count
  const angleAt = (n) => p[3] + rotation * min(1, n / (pivot || pairs))
  const yaw = angleAt(clock / 2)
  const makeFoot = (s) => {
    const offset = s === lead ? 0 : 1
    const n = max(0, min(pairs - 1, Math.floor((clock - offset) / 2)))
    const u = ease(clock, 2 * n + offset, 2 * n + offset + 1)
    const v = max(0, (n + u - pivot) / (pairs - pivot))
    const direction = angleAt(n + u)
    const slide = (pull - chair) * bend
    const lift = 0.081 * scale * (4 * u * (1 - u))
    const seatedHeight = max(ankle, y + 0.096 * scale - lower - 0.042 * scale)
    return {
      x: p[0] + dx * v + s * width * cos(direction) + slide * f,
      z: p[2] + dz * v - s * width * sin(direction) + slide * g,
      y: mix(ankle, seatedHeight, bend) + lift,
      yaw: direction,
    }
  }
  const feet = [makeFoot(-1), makeFoot(1)]
  const midX = (feet[0].x + feet[1].x) * 0.5
  const midZ = (feet[0].z + feet[1].z) * 0.5
  const leg = upper + lower
  let height = leg + ankle
  for (const [i, foot] of feet.entries()) {
    const s = i ? 1 : -1
    const u = foot.x - midX - s * width * cos(yaw)
    const v = foot.z - midZ + s * width * sin(yaw)
    height = min(height, ankle + Math.sqrt(max(0, leg * leg - u * u - v * v)))
  }
  return {
    x: midX - bend * reach * f,
    z: midZ - bend * reach * g,
    height: mix(height, y + 0.096 * scale, bend),
    feet,
    yaw,
    bend,
    chair,
    lean: 0.29 * Math.sin(Math.PI * bend),
    weight: ease(t, 0.14, 0.245),
    step: Math.min(count, Math.floor(clock)),
  }
}
