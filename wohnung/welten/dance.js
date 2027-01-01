import { pivotStep, supportHeight, turn } from './gait.js'
import { walkable } from './plan.js'

const { PI, sin, cos, min, max } = Math
const clamp = (v) => min(1, max(0, v))
const ease = (v) => v * v * (3 - 2 * v)
const entry = 0.13
const travel = 0.24

// Both dancers use the narrower lane. In a crowded layout they mark time
// on the spot. Only the two centre cells are reserved by the walking grid.
export function stepRoom(positions, items) {
  for (const [x, , z] of positions)
    for (const dz of [-travel, -travel / 2, travel / 2, travel])
      if (!walkable(x, z + dz, items)) return 0
  return travel
}

// A turn, then four step-together pairs. The saved position is always the
// arrival cell. Rebuild every foot contact from the same clock on reload.
export function dancePose([x, , z, from], facing, progress, m, distance = travel) {
  const weight = ease(clamp((progress - entry) / 0.12)) * ease(clamp((1 - progress) / 0.14))
  const rotation = turn(from, facing)
  if (progress < entry && Math.abs(rotation) > 0.00001) {
    const frame = pivotStep({ x, z }, from, rotation, progress / entry, m)
    const height = supportHeight(x, z, frame.yaw, frame.feet, m)
    return { ...frame, height, weight, lean: 0, sway: 0, beat: 0 }
  }
  const clock = 8 * clamp((progress - entry) / 0.8)
  const pair = min(3, Math.floor(clock / 2))
  const beat = clock - 2 * pair
  const side = pair < 2 ? 1 : -1
  const start = pair % 2 ? side * distance : 0
  const delta = pair % 2 ? -side : side
  const feet = [-1, 1].map((s) => {
    const lead = -s * sin(facing) * delta > 0
    const u = clamp(beat - (lead ? 0 : 1))
    return {
      x: x + s * m.width * cos(facing),
      z: z - s * m.width * sin(facing) + start + delta * distance * ease(u),
      y: m.ankle + 0.085 * m.scale * sin(PI * u) ** 2,
      yaw: facing,
    }
  })
  const pulse = sin(PI * clock) ** 2
  const center = (feet[0].z + feet[1].z) / 2
  // Shift toward the supporting leg before the other shoe leaves the floor.
  const shift = -delta * sin(PI * beat) ** 3 * min(distance, 0.066 * m.scale)
  const rootZ = center + shift
  const height = supportHeight(x, rootZ, facing, feet, m) - (0.017 + 0.037 * pulse) * m.scale * weight
  return {
    x, z: rootZ, yaw: facing, feet, height, weight,
    lean: 0.045 * weight,
    sway: sin(facing) * sin(PI * clock / 2),
    beat: sin(PI * clock),
  }
}
