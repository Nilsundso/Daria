import { approach } from './seating.js'
import { carrying } from './serving.js'
import { sheet } from './baking.js'
import { baked } from './meals.js'

const { min, max, PI, sin } = Math
const mix = (a, b, t) => a + (b - a) * t
function ease(t, a, b) {
  const x = max(0, min(1, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}

export const side = (i) => (i ? -1 : 1)
export const counter = (i) => ({ x: 5.49, y: 1.089, z: sheet.z + side(i) * 0.599 })
export const stance = (i) => [4.94, 0, sheet.z + side(i) * 0.472, PI / 2]
export const ladled = (id) => !id || ['leek', 'dal', 'raspberry'].includes(id)

// Two independent work areas on opposite sides of the same pot.
// Use the last few frames to step back before lowering hot dishes.
export function platform(t, m) {
  const shoulders = m.upper + m.lower + m.ankle + 0.423 * m.scale
  return max(0, 1.467 - shoulders) * ease(t, 0.041, 0.158) * (1 - ease(t, 0.84, 0.95))
}
export function portionPose(p, i, t, m) {
  const goal = stance(i)
  goal[0] -= min(0.45, m.upper * 0.982)
  const enter = ease(t, 0, 0.158)
  const retreat = ease(t, 0.827, 0.959)
  const frame = approach(p, goal, 0.16 * (enter - retreat), false, m)
  const active = ease(t, 0.075, 0.184) * (1 - ease(t, 0.72, 0.85))
  const shoulders = m.upper + m.lower + m.ankle + 0.423 * m.scale
  const lift = platform(t, m)
  const bend = max(0, shoulders - 1.52) * active
  frame.height += lift - bend
  for (const foot of frame.feet) foot.y += lift
  frame.lift = lift
  frame.weight = ease(t, 0.082, 0.171)
  frame.lean = (0.22 + max(0, 1 - m.scale) * 0.44) * active
  return frame
}

// Each utensil stays in its own half of the pot. During the pour the
// source level, contents of the ladle and receiving bowl share one clock.
export function portionPath(recipe, i, progress) {
  const t = progress - i * 0.044
  const s = side(i),
    dish = counter(i)
  const soup = ladled(recipe),
    oven = baked(recipe),
    pan = recipe === 'pancakes'
  const grip = ease(t, 0.09, 0.18) * (1 - ease(t, 0.587, 0.659))
  const scoop = ease(t, 0.19, 0.25)
  const rise = ease(t, 0.24, 0.339)
  const travel = ease(t, 0.317, 0.458)
  const down = ease(t, 0.438, 0.527)
  const release = ease(t, 0.535, 0.611)
  const pour = ease(t, 0.457, 0.568)
  const tilt = ease(t, 0.416, 0.504) * (1 - ease(t, 0.555, 0.62))
  const high = soup ? 1.563 : oven ? 1.389 : pan ? 1.402 : 1.47
  const x0 = oven ? sheet.x : pan ? 5.553 : 5.543
  const z0 = oven ? sheet.z + s * sheet.offset : 5.336 + s * (pan ? 0.114 : 0.105)
  const y0 = oven ? sheet.y + sheet.deck + 0.021 : pan ? 1.205 : soup ? 1.356 : 1.365
  const landing = dish.y + (recipe === 'crumble' ? 0 : recipe === 'rice' ? 0.106 : 0.024)
  const x = mix(x0, dish.x, travel) - 0.055 * sin(PI * travel)
  const z = mix(z0, dish.z, travel)
  const y = mix(y0, high, rise) + (soup ? -0.071 * down : (landing - high) * down)
  return {
    x,
    y,
    z,
    grip,
    scoop,
    rise,
    travel,
    down,
    release,
    pour,
    tilt,
    side: s,
    fill: soup ? pour : down,
    stream: soup ? ease(t, 0.448, 0.469) * (1 - ease(t, 0.556, 0.579)) : 0,
  }
}

// Same end transform as the first frame of the walk, even for miniatures.
export function takeDish(rig, i, t) {
  const place = counter(i)
  const carried = carrying(rig, 0, place)
  const lift = ease(t, 0.753, 0.821)
  const out = ease(t, 0.816, 0.937)
  const lower = ease(t, 0.938, 1)
  const high = max(place.y + 0.107, carried.y)
  return {
    x: mix(place.x, carried.x, out),
    y: mix(mix(place.y, high, lift), carried.y, lower),
    z: mix(place.z, carried.z, out),
    yaw: PI / 2,
    weight: ease(t, 0.682, 0.754),
    advance: 0.51 * (1 - out),
    withdraw: 0,
  }
}
