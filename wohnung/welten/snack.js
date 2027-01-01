import * as T from 'three'
import { group, moving, cyl, box, ball, ring, batch, state, ivory, honey, gold } from '../model.js'
import { duration, snacks } from './orders.js'

const V = T.Vector3,
  blend = T.MathUtils.smoothstep
const mint = 0x539849,
  berry = 0xc72d46
function bite(parent, kind, n) {
  const g = moving(group(parent))
  g.name = 'Häppchen-' + n
  if (kind === 'bread') {
    box(g, 0, 0.008, 0, 0.094, 0.016, 0.069, 0x9b491d, 0.007)
    box(g, 0, 0.015, 0, 0.084, 0.009, 0.062, 0xf2c283, 0.004)
    box(g, 0, 0.022, 0, 0.087, 0.006, 0.061, 0xffcb43, 0.002).rotation.y = -0.14
    for (const s of [-1, 1]) {
      cyl(g, 0.022 * s, 0.027, 0, 0.016, 0.006, 0xd03117)
      cyl(g, 0.022 * s, 0.031, 0, 0.011, 0.002, 0xfe815a)
      ball(g, 0.01 * s, 0.033, 0.008 * s, 0.012, 0.004, 0.007, mint).rotation.y = 0.46
    }
  } else if (kind === 'cucumber') {
    cyl(g, 0, 0.011, 0, 0.043, 0.022, 0x307448, 0.043, 28)
    cyl(g, 0, 0.022, 0, 0.038, 0.004, 0xbede74)
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9
      ball(
        g,
        0.028 * Math.cos(a),
        0.025,
        0.028 * Math.sin(a),
        0.005,
        0.002,
        0.002,
        ivory,
      ).rotation.y = -a
    }
    ball(g, 0, 0.03, 0, 0.023, 0.013, 0.023, ivory)
    ball(g, -0.002, 0.043, 0, 0.015, 0.012, 0.015, 0xb82716)
    ball(g, 0.011, 0.051, 0, 0.016, 0.003, 0.008, mint).rotation.z = 0.34
  } else {
    cyl(g, 0.004, 0.024, 0, 0.003, 0.126, honey).rotation.z = Math.PI / 2
    ball(g, -0.032, 0.023, 0, 0.023, 0.023, 0.024, berry)
    for (let i = -1; i <= 1; i++)
      ball(g, -0.033 + i * 0.009, 0.043, 0, 0.006, 0.004, 0.013, mint).rotation.y = i * 0.59
    box(g, 0.005, 0.022, 0, 0.033, 0.04, 0.042, 0xffbc2c, 0.007)
    ball(g, 0.034, 0.024, 0, 0.015, 0.017, 0.016, 0x473673)
    ring(g, 0.034, 0.04, 0, 0.005, 0.002, 0x282346)
  }
  return g
}
function build(rig, kind) {
  const root = group(rig.root)
  root.name = 'Snack · ' + snacks[kind]
  const dish = moving(group(root))
  dish.name = 'Snackteller'
  cyl(dish, 0, 0.011, 0, 0.115, 0.022, 0x307772, 0.153, 40)
  cyl(dish, 0, 0.022, 0, 0.146, 0.006, ivory, 0.149, 40)
  ring(dish, 0, 0.025, 0, 0.151, 0.005, gold)
  ring(dish, 0, 0.025, 0, 0.136, 0.002, 0x377b74)
  const pieces = [0, 1, 2].map((n) => bite(root, kind, n))
  root.updateWorldMatrix(true, true)
  batch(root)
  state.shadows = true
  return { root, dish, pieces, kind }
}
function clear(rig) {
  rig.snack.root.removeFromParent()
  rig.snack.root.traverse((m) => {
    if (m.isMesh) m.geometry.dispose()
  })
  rig.snack = null
  state.shadows = true
}
const offsets = [
  [0.041, 0.025, -0.06],
  [0.043, 0.025, 0.059],
  [-0.06, 0.025, 0],
]
// The plate and the hunger meter use the same timeline. A paused or
// cancelled movement never counts as another bite.
const biteTime = (progress) => T.MathUtils.clamp((progress - 0.29) / 0.139, 0, 3)
const swallowed = (part) => blend(part, 0.48, 0.62)
export function eaten(progress) {
  const time = biteTime(progress)
  return (Math.floor(time) + swallowed(time % 1)) / 3
}
const handOffset = new V(0.055, 0.021, 0.007)
const target = new V(),
  base = new V(),
  lip = new V(),
  normal = new V(),
  next = new V(),
  hand = new V()
// The place in front of the fridge is shared, but each person owns their
// props. The same three pieces travel to the sofa and are eaten there.
function setPlate(items, position) {
  items.dish.position.copy(position)
  for (const [n, piece] of items.pieces.entries()) {
    piece.position.fromArray(offsets[n]).add(position)
    piece.scale.setScalar(1)
    piece.visible = true
  }
}
function carry(rig) {
  const d = rig.dimensions
  const y = (d.upper + d.lower + d.ankle) / d.scale + 0.211
  setPlate(rig.snack, base.set(0, y, 0.37))
  for (let i = 0; i < 2; i++) {
    const palm = target.set(i ? 0.105 : -0.097, y - 0.015, 0.336)
    rig.hands[i].reach(rig.root.localToWorld(palm), 1)
  }
  rig.snack.root.visible = true
}
function stand(rig) {
  const platform = moving(group(rig.snack.root))
  platform.name = 'Küchenstufe-Snack'
  box(platform, 0, -0.5, 0, 0.51, 1, 0.484, 0x426b69, 0.02)
  box(platform, 0, -0.04, 0, 0.534, 0.08, 0.51, honey, 0.012)
  platform.updateWorldMatrix(true, true)
  batch(platform)
  return platform
}
// Foot targets are relative to the work area, in the same forward direction
// as the actor. Stagger the steps to the worktop and back. Lower the hips
// just enough to keep the planted foot on the step throughout each stride.
function stance(rig, q, x, z, work, stepX, stepZ) {
  const d = rig.dimensions,
    t = q.progress
  const length = d.upper + d.lower
  const feet = []
  let drop = length
  for (const s of [-1, 1]) {
    const first = s < 0
    const forward = blend(t, first ? 0.132 : 0.179, first ? 0.241 : 0.342)
    const back = blend(t, first ? 0.909 : 0.847, first ? 0.999 : 0.943)
    const phase = forward - back
    const dx = stepX * phase - x
    const dz = stepZ * phase - z
    const raise = 0.071 * d.scale * sinArc(phase)
    drop = Math.min(drop, Math.sqrt(Math.max(0, length ** 2 - dx ** 2 - dz ** 2)) + raise)
    feet.push({ x: s * d.width - dx, z: dz, y: d.ankle + raise, yaw: 0 })
  }
  rig.pose(t * duration(q), 0, 0, 'snackPrep', t, {
    walking: true,
    weight: work,
    phase: 0,
    x: 0,
    z: 0,
    yaw: 0,
    lean: 0,
    height: d.ankle + drop,
    feet,
  })
}
export function prepareSnack(rig, q, fridge) {
  const t = q.progress,
    kind = q.snack
  if (rig.snack && rig.snack.kind !== kind) clear(rig)
  rig.snack ??= build(rig, kind)
  const items = rig.snack,
    { dish, pieces } = items
  const d = rig.dimensions,
    scale = d.scale
  const ease = (a, b) => blend(t, a, b)
  const work = ease(0, 0.098) * (1 - ease(0.878, 0.996))
  const open = ease(0.075, 0.166) * (1 - ease(0.346, 0.434))
  const pull = ease(0.213, 0.356),
    lift = ease(0.818, 0.977)
  const toCounter = ease(0.247, 0.441)
  const shoulder = d.upper + d.lower + d.ankle + 0.465 * scale
  const short = 1 - blend(scale, 0.615, 1)
  const stepX = 0.137 + 0.029 * short,
    stepZ = 0.281 + 0.154 * short
  const boost = Math.max(0, 1.275 - 0.06 * toCounter - shoulder) * work
  // Scale the little platform with the distance to the worktop, keeping
  // its lower edge on the floor. The dynamic group follows its wearer.
  if (boost > 0) {
    items.platform ??= stand(rig)
    items.platform.visible = true
    items.platform.scale.y = boost / scale
  } else if (items.platform) items.platform.visible = false
  const reach = ease(0.153, 0.216)
  rig.root.position.y = boost
  // Return to the reserved cell with the rear rim clear of the counter.
  const forward =
    (0.037 +
      0.135 * short * (1 - open) * (1 - reach) +
      (0.173 + 0.068 * short) * reach +
      (stepZ - 0.21 - 0.068 * short) * toCounter) *
    work
  const sideways = (stepX * toCounter - 0.075 * short * (1 - toCounter)) * work
  rig.root.position.x += sideways
  rig.root.position.z -= forward
  rig.root.rotation.y = Math.PI
  stance(rig, q, sideways, forward, work, stepX, stepZ)
  if (boost > 0) {
    // Stay centred between both footholds while the figure shifts weight.
    items.platform.position.x = (sideways - stepX / 2) / scale
    items.platform.position.z = (stepZ / 2 - forward) / scale
    items.platform.scale.z = (stepZ + 0.32 * scale) / (0.51 * scale)
    items.platform.scale.x = (stepX + 2 * d.width + 0.21 * scale) / (0.534 * scale)
    rig.halo.position.y = -boost / scale
  } else rig.halo.position.y = 0
  rig.torso.rotation.y += (0.37 * (1 - toCounter) - 0.13 * toCounter) * work
  rig.torso.rotation.x +=
    work *
    (0.06 + (0.3 + short * 0.135) * reach + Math.min(0.58, Math.max(0, shoulder - 1.42) * 1.15))
  // Straighten over the plate when standing on the step. Keep the
  // approach angle until the portions have cleared the door.
  rig.torso.rotation.x -= work * toCounter * 0.16 * (1 - blend(shoulder, 1.12, 1.37))
  rig.head.rotation.x += work * 0.21
  rig.head.rotation.y += work * (0.24 - 0.45 * toCounter)
  fridge.set(open)
  // Place the plate flush with the stone or wood surface; the smaller
  // classic characters reach the same surface with a smaller plate.
  const plate = rig.root.worldToLocal(base.set(3.634, 1.09, 3.591 + 0.052 * short))
  plate.lerp(next.set(0, (d.upper + d.lower + d.ankle) / scale + 0.211, 0.37), lift)
  plate.y += (0.103 + boost * 0.7) * sinArc(lift)
  setPlate(items, plate)
  const handover = ease(0.158, 0.214)
  const stage = T.MathUtils.clamp((t - 0.447) / 0.121, 0, 3)
  const index = Math.min(2, Math.floor(stage)),
    fraction = stage - index
  // Take three portions from the shelf, move them around the door edge
  // to the front of the worktop, and arrange each one in turn.
  for (const [n, piece] of pieces.entries()) {
    const progress = T.MathUtils.clamp(stage - n, 0, 1)
    const transfer = blend(progress, 0.08, 0.68)
    target.set(
      3.095 + 0.284 * pull,
      1.193 - 0.102 * pull + 0.065 * sinArc(pull),
      3.734 + 0.231 * sinArc(pull) - 0.072 * pull,
    )
    rig.root.worldToLocal(target)
    target.x += 0.025 * (n - 1)
    target.y += 0.048 * n
    piece.position.lerp(target, 1 - transfer)
    piece.position.y += 0.115 * sinArc(transfer)
  }
  // Stabilise the plate with the left hand and guide the other from
  // the handle to the ingredients. No scene time enters these transforms.
  const left = hand
    .copy(dish.position)
    .add(next.set(-0.097, -0.013 - 0.002 * lift, -0.021 - 0.013 * lift))
  rig.hands[0].reach(rig.root.localToWorld(left), ease(0.25, 0.426))
  const piece = pieces[index]
  hand.copy(piece.position)
  if (index < 2) hand.lerp(pieces[index + 1].position, blend(fraction, 0.69, 1))
  hand.add(next.set(0.037 + 0.028 * toCounter, 0.056, 0.005))
  hand.lerp(
    next.copy(dish.position).add(target.set(0.105, -0.013 - 0.002 * lift, -0.039 + 0.005 * lift)),
    ease(0.782, 0.88),
  )
  rig.root.localToWorld(hand)
  const grip = fridge.grip()
  grip.y += 0.31 * blend(shoulder, 1.51, 1.96)
  hand.lerp(grip, 1 - handover)
  hand.x += 0.208 * sinArc(handover)
  rig.hands[1].reach(hand, ease(0.005, 0.076))
  items.root.visible = true
}
const sinArc = (t) => Math.sin(Math.PI * t)

// The dish and its three separate pieces live in the actor's local space.
// They follow any rotated sofa, including after a save or an outfit change.
export function snackPose(rig, q) {
  const t = q?.key === 'eat' && q.started && !q.cancelled ? q.progress : 0
  const kind = q?.snack || 'fruit'
  const loaded = q?.key === 'eat' && q.carrying && !q.cancelled
  rig.halo.position.y = 0
  if (rig.snack && ((!t && !loaded) || rig.snack.kind !== kind)) clear(rig)
  if (loaded && rig.snack?.platform) rig.snack.platform.visible = false
  if (loaded && !t) {
    rig.snack ??= build(rig, kind)
    return carry(rig)
  }
  if (!t) return
  const weight = blend(loaded ? 1 - t : Math.min(t, 1 - t), 0.192, 0.277)
  if (!weight) {
    if (rig.snack) clear(rig)
    return
  }
  rig.snack ??= build(rig, kind)
  const { root, dish, pieces } = rig.snack
  const time = biteTime(t)
  const index = Math.floor(time),
    u = time - index
  const lift = blend(u, 0.067, 0.457)
  const swallow = swallowed(u)
  const returning = blend(u, 0.6, 0.996)
  const open = blend(u, 0.331, 0.43) * (1 - blend(u, 0.54, 0.713))
  rig.torso.rotation.x += weight * (0.092 + open * 0.043)
  rig.head.rotation.x += weight * (0.14 - 0.114 * open)
  rig.smile.scale.y = 1 + open * 1.72
  const local = (v) => rig.root.worldToLocal(v)
  const world = (v) => rig.root.localToWorld(v)
  const waist = local(rig.torso.getWorldPosition(base)).y
  const y = waist + 0.211
  rig.hands[0].reach(world(target.set(-0.104, y - 0.015, 0.336)), weight)
  // Contact on the underside near the left rim, also during the arm blend.
  dish.position.copy(local(rig.hands[0].palm())).add(target.set(0.097, 0.015, 0.034))
  for (let n = 0; n < 3; n++) {
    const piece = pieces[n]
    piece.visible = n >= index
    piece.position.fromArray(offsets[n]).add(dish.position)
    piece.scale.setScalar(1)
  }
  if (index < 3) {
    const piece = pieces[index]
    local(
      rig.smile
        .getWorldPosition(lip)
        .addScaledVector(rig.head.getWorldDirection(normal), 0.049 * rig.dimensions.scale),
    )
    lip.y -= 0.02
    piece.position.lerp(lip, lift)
    piece.position.y += 0.038 * Math.sin(Math.PI * lift)
    piece.visible = swallow < 1
    piece.scale.setScalar(Math.max(0.001, 1 - swallow))
    next.fromArray(offsets[index + 1] || [0.15, 0.073, 0]).add(dish.position)
    hand.copy(piece.position).lerp(next, returning).add(handOffset)
    hand.y += 0.064 * Math.sin(Math.PI * returning)
  } else hand.set(0.15, 0.073, 0).add(dish.position).add(handOffset)
  if (loaded && t < 0.29) hand.lerp(next.set(0.105, y - 0.015, 0.336), 1 - blend(t, 0.21, 0.29))
  rig.hands[1].reach(world(hand), weight)
  root.visible = weight > 0.38
}
