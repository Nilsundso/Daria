import { pivotStep, supportHeight, turn } from './gait.js'

const { PI, sin, cos, min, max } = Math
const mix = (a, b, u) => a + u * (b - a)
function ease(t, from, to) {
  const u = min(1, max(0, (t - from) / (to - from)))
  return u * u * (3 - 2 * u)
}

// Both halves of the action follow the same path. The actor's saved position
// stays in the aisle. The pillow and the edge are relative to the rotated bed.
export const atBed = (key) => ['sleep', 'rest', 'bedRead', 'cuddle'].includes(key)
const reclined = 0.395
export function bedPose(p, finish, progress, m, side, action = 'sleep') {
  const t = min(progress, 1 - progress)
  const [x, y, z, angle] = finish
  const { scale, width, upper, lower, ankle } = m
  const pivot = pivotStep({ x: p[0], z: p[2] }, p[3], turn(p[3], angle), min(1, t / 0.082), m)
  const frame = {
    ...pivot,
    bed: true,
    side,
    weight: ease(t, 0.258, 0.35),
    pillow: action === 'sleep' ? 0 : ease(t, 0.242, 0.325),
    cover: action === 'sleep' ? ease(t, 0.32, reclined) : 0,
    lean: 0,
    brace: 0,
    toes: [0, 0],
    clear: ease(t, 0, 0.078),
  }
  if (t <= 0.082) {
    frame.height = supportHeight(frame.x, frame.z, frame.yaw, frame.feet, m)
    return frame
  }
  const f = sin(angle),
    g = cos(angle)
  const crouch = sin(PI * ease(t, 0.082, 0.112))
  const lift = ease(t, 0.1, 0.146)
  const sit = ease(t, 0.112, 0.153)
  const push = ease(t, 0.191, 0.307)
  const reach = 1.54 - min(0.13, upper * 0.29)
  // Two pushes on the hands, lifting the hips slightly between contacts.
  const rock = sin(2 * PI * push) ** 2
  const slide = push - 0.054 * sin(4 * PI * push)
  const distance = (reach + 0.105) * (1 - slide)
  const closer = action === 'cuddle' ? side * 0.367 * ease(t, 0.208, 0.309) : 0
  frame.x = mix(p[0], x + distance * f - closer * g, sit)
  frame.z = mix(p[2], z + distance * g + closer * f, sit)
  const h = y + 0.127 * scale + 0.031 * (1 - slide)
  const squat = 0.37 * crouch
  const stance = (upper + lower) * cos(squat) + ankle
  frame.height = mix(stance, h, lift) + scale * (0.058 * sin(PI * lift) + 0.047 * rock)
  frame.lean = 0.24 * crouch + 0.11 * sin(PI * sit) - 0.12 * rock
  frame.brace = ease(t, 0.09, 0.135) * (1 - ease(t, 0.246, 0.3))
  frame.support = y + 0.049 + 0.035 * (1 - push)
  frame.feet = [-1, 1].map((s, i) => {
    // Fold each knee over the footboard before moving the pelvis back.
    // Keep a small positive drop even with the legs fully extended, so
    // the two-link leg solver never inverts its bending plane.
    const delay = s === side ? 0 : 0.012
    const raise = ease(t, 0.146 + delay, 0.188 + delay)
    const bend = 0.46 * rock * (s === side ? 1 : 0.7)
    const thigh = mix(squat, PI / 2 + bend, ease(t, 0.105, 0.151))
    const shin = mix(-squat, PI / 2 - 0.113 - bend * 1.12, raise)
    const forward = upper * sin(thigh) + lower * sin(shin)
    const drop = upper * cos(thigh) + lower * cos(shin)
    frame.toes[i] = -1.32 * raise + 0.17 * sin(PI * raise)
    return {
      x: frame.x + s * width * g + forward * f,
      z: frame.z - s * width * f + forward * g,
      y: max(ankle, frame.height - drop),
      yaw: frame.yaw,
    }
  })
  return frame
}
