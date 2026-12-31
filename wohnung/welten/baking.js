import { supportHeight } from './gait.js'

const { min, max, sin, PI } = Math
function ease(t, a, b) {
  const u = min(1, max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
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

export function bakingPose(p, progress, m) {
  const { t, grip, pull } = baking(progress)
  const yaw = PI / 2
  const feet = pull.map((back, i) => {
    const step = ease(t, 0.013 + 0.081 * i, 0.094 + 0.081 * i)
    const z = 5.349 + (i ? -1 : 1) * m.width
    const front = 5.131 - 0.563 * m.scale
    const lift = sin(step * PI) + sin((back / 0.39) * PI)
    return {
      x: p[0] + (front - p[0]) * step - back,
      z: z + (p[2] - 5.349) * (1 - step),
      y: m.ankle + 0.079 * m.scale * lift,
      yaw,
    }
  })
  const x = (feet[0].x + feet[1].x) * 0.5 + 0.078 * m.scale * grip
  const z = (feet[0].z + feet[1].z) * 0.5
  const up = m.upper + m.lower + m.ankle
  const crouch = min(up - 0.096 * m.scale, 0.783 - 0.06 * m.scale)
  const height = min(supportHeight(x, z, yaw, feet, m), up + (crouch - up) * grip)
  return { x, z, yaw, feet, height, weight: grip, lean: 0.45 * grip }
}
