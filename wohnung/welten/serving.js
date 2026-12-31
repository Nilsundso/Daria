import { approach } from './seating.js'
const { min, max, sin, cos, PI } = Math
function ease(t, a, b) {
  const u = min(1, max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export const setting = (i) => (i ? 6.15 : 5.53)

// The two actors approach the narrow end of the dining table. Each
// carries one dish and returns to their own reserved walking cell.
export function servingPose(p, i, t, m, surface) {
  const reach = min(0.45, m.upper * 0.982)
  const edge = -0.66 - 0.06 * (m.scale - 1)
  const space = 0.079 + max(0, m.scale - 1) * 0.37 + max(0, m.width - 0.116) * 0.43
  const stance = [edge - reach, 0, setting(i) + (i ? space : -space), PI / 2]
  const u = min(t, 1 - t)
  const frame = approach(p, stance, 0.16 * ease(u, 0, 0.245), false, m)
  const lean = ease(u, 0.245, 0.44)
  frame.weight = 1
  frame.lean = (m.scale < 0.85 ? 0.34 : 0.46) * lean
  // Taller characters bend their knees. The shortest ones step up on
  // the existing adjustable kitchen platform before leaning in.
  const height = m.upper + m.lower + m.ankle
  const shoulder = height + 0.396 * m.scale
  const crouch = max(0, shoulder - surface - 0.38 * m.scale)
  frame.lift = stepHeight(m, surface, t)
  for (const foot of frame.feet) foot.y += frame.lift
  frame.height += frame.lift - crouch * lean
  return frame
}
export function stepHeight(m, surface, t) {
  const shoulders = m.upper + m.lower + m.ankle + 0.396 * m.scale
  const rise = max(0, surface + 0.25 - shoulders)
  return rise * ease(min(t, 1 - t), 0.012, 0.133)
}

// The handles extend over the table. Slide the support back before
// releasing the wooden grips and lowering both arms.
export function carrying(rig, t, place) {
  const { scale, upper, lower, ankle } = rig.dimensions
  const {
    position: p,
    rotation: { y: yaw },
  } = rig.root
  const reach = 0.202 + 0.16 * scale
  const advance = ease(t, 0.295, 0.505)
  const lowerDish = ease(t, 0.505, 0.635)
  const atRest = lowerDish === 1
  const startHeight = p.y + upper + lower + ankle + 0.218 * scale
  const high = Math.max(place.y + 0.115, startHeight)
  const lifted = startHeight + (high - startHeight) * ease(t, 0.016, 0.155)
  const f = sin(yaw),
    g = cos(yaw)
  const x = p.x + reach * f,
    z = p.z + reach * g
  return {
    x: atRest ? place.x : x + (place.x - x) * advance,
    z: atRest ? place.z : z + (place.z - z) * advance,
    y: atRest ? place.y : lifted + (place.y - lifted) * lowerDish,
    yaw: atRest ? PI / 2 : yaw,
    advance,
    withdraw: ease(t, 0.635, 0.726),
    weight: 1 - ease(t, 0.718, 0.806),
  }
}
