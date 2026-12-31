import * as T from 'three'
import { group, moving, cyl, box, ball, ring, batch, state, ivory, honey, gold } from '../model.js'
import { snacks } from './orders.js'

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
const handOffset = new V(0.055, 0.021, 0.007)
const target = new V(),
  base = new V(),
  lip = new V(),
  normal = new V(),
  next = new V(),
  hand = new V()
// The dish and its three separate pieces live in the actor's local space.
// They follow any rotated sofa, including after a save or an outfit change.
export function snackPose(rig, q) {
  const t = q?.key === 'eat' && q.started && !q.cancelled ? q.progress : 0
  const kind = q?.snack || 'fruit'
  if (rig.snack && (!t || rig.snack.kind !== kind)) clear(rig)
  if (!t) return
  const weight = blend(Math.min(t, 1 - t), 0.192, 0.277)
  if (!weight) {
    if (rig.snack) clear(rig)
    return
  }
  rig.snack ??= build(rig, kind)
  const { root, dish, pieces } = rig.snack
  const time = T.MathUtils.clamp((t - 0.29) / 0.139, 0, 3)
  const index = Math.floor(time),
    u = time - index
  const lift = blend(u, 0.067, 0.457)
  const swallow = blend(u, 0.48, 0.62)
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
  rig.hands[1].reach(world(hand), weight)
  root.visible = weight > 0.38
}
