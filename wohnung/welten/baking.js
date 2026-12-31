import { supportHeight } from './gait.js'

const { min, max, sin, PI } = Math
function ease(t, a, b) {
  const u = min(1, max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

// Two small oven dishes start on cork boards flanking the hob. Their bases
// clear the rim before moving sideways. Hold them level until they settle.
export const sheet = { x: 5.528, y: 1.15, z: 5.349, deck: 0.0225, offset: 0.171 }
export function loadDish(i, progress) {
  const side = i ? -1 : 1
  const t = progress - i * 0.289
  const move = ease(t, 0.263, 0.412)
  const up = ease(t, 0.218, 0.31)
  const down = ease(t, 0.368, 0.457)
  const hold = ease(t, 0.14, 0.214) * (1 - ease(t, 0.462, 0.535))
  const arch = up - down
  return {
    x: sheet.x - 0.067 * (1 - move) - 0.046 * arch,
    y: 1.135 + 0.173 * arch + (sheet.y + sheet.deck - 1.135) * down,
    z: sheet.z + side * (0.587 + (sheet.offset - 0.587) * move),
    hold,
    side,
  }
}

// The old seven-second oven cycle remains valid in saved games. During
// the extra loading interval, hold the oven open and step further back.
export const transferStart = 2.23,
  transferDuration = 4
export const bakeDuration = 7 + transferDuration
export const fullBake = bakeDuration + transferDuration
// The return trip follows the same clearances in reverse. Existing
// in-progress saves without the return trip keep their original clock.
export function ovenTime(q) {
  return q.unload ? min(q.elapsed, fullBake - q.elapsed) : q.elapsed
}
export function ovenClock(seconds) {
  const u = min(1, max(0, (seconds - transferStart) / transferDuration))
  const cycle = (seconds - transferDuration * u) / 7
  const reach = ease(u, 0.008, 0.16) * (1 - ease(u, 0.763, 0.831))
  const back = [0, 1].map((i) => {
    const delay = 0.091 * i
    const returnDelay = 0.076 * i
    return (
      0.25 *
      (ease(u, 0.239 + delay, 0.33 + delay) - ease(u, 0.834 + returnDelay, 0.91 + returnDelay))
    )
  })
  const extra = (back[0] + back[1]) / 2
  const raise = ease(u, 0.164, 0.245)
  const across = ease(u, 0.256, 0.49)
  const lower = ease(u, 0.498, 0.761)
  return { cycle, reach, back, extra, lower, across, lift: 0.117 * (raise - lower), u }
}

// Coordinates in the kitchen. The last part of the track is attached
// to the drawer, so the tray follows it even when the action is cancelled.
export function transfer(seconds) {
  const timer = ovenClock(seconds)
  const { across, lower, lift, cycle, extra } = timer
  const { distance, grip, heat } = baking(cycle)
  const opened = distance + extra
  const dock = 5.697 - opened - 0.21
  return {
    ...timer,
    opened,
    heat,
    grip,
    handleX: 5.131 - opened,
    x: sheet.x + (dock - sheet.x) * across,
    y: sheet.y + lift + (0.512 - sheet.y) * lower,
    z: sheet.z,
  }
}

// The oven front and both hands must sample the same rail position.
// A reverse playback follows the same steps on the way out.
export function baking(progress) {
  const t = min(progress, 1 - progress)
  const grip = ease(t, 0.066, 0.19)
  function shift(i) {
    const delay = 0.058 * i
    return 0.39 * (ease(t, 0.196 + delay, 0.254 + delay) - ease(t, 0.326 + delay, 0.384 + delay))
  }
  const pull = [shift(0), shift(1)]
  const distance = (pull[0] + pull[1]) * 0.5
  return { t, grip, pull, distance, heat: ease(t, 0.442, 0.492), handleX: 5.131 - distance }
}

export function bakingPose(p, progress, m, task) {
  const timer = task?.key === 'bake' ? ovenClock(ovenTime(task)) : null
  const { t, grip, pull } = baking(timer?.cycle ?? progress)
  const yaw = PI / 2
  const feet = pull.map((back, i) => {
    const step = ease(t, 0.013 + 0.081 * i, 0.094 + 0.081 * i)
    const z = 5.349 + (i ? -1 : 1) * m.width
    const front = 5.131 - 0.563 * m.scale
    const extension = timer?.back[i] || 0
    const lift = sin(step * PI) + sin((back / 0.39) * PI) + sin((extension / 0.25) * PI)
    return {
      x: p[0] + (front - p[0]) * step - back - extension,
      z: z + (p[2] - 5.349) * (1 - step),
      y: m.ankle + 0.079 * m.scale * lift,
      yaw,
    }
  })
  const x = (feet[0].x + feet[1].x) * 0.5 + 0.078 * m.scale * grip
  const z = (feet[0].z + feet[1].z) * 0.5
  const up = m.upper + m.lower + m.ankle
  const crouch = min(up - 0.096 * m.scale, 0.783 - 0.06 * m.scale)
  const active = timer?.reach || 0
  const rise = active * (1 - (timer?.lower || 0))
  const height = min(supportHeight(x, z, yaw, feet, m), up + (crouch - up) * grip + 0.134 * rise)
  return { x, z, yaw, feet, height, weight: grip, lean: 0.45 * grip + 0.12 * rise }
}
