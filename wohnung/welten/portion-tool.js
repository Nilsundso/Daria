import * as T from 'three'
import { ball, box, cyl, ring, moving, group, vessel, walnut, gold, ivory } from '../model.js'
import { ladled, counter } from './portion.js'

const V = T.Vector3,
  up = new V(0, 1, 0)
const aluminum = 0xa7adb9,
  dark = 0x304544
const colors = { leek: 0xe6db99, dal: 0xe87022, raspberry: 0xde5e7a }
export const handleLength = 0.398

// Keep the ladle upright on the way out of the pot, then tip it so
// the falling liquid leaves the lower lip and meets the rising surface.
function ladle(parent, i, id) {
  const tint = colors[id] ?? 0xdc752e
  const head = moving(group(parent))
  head.name = 'Schöpfkelle-' + i
  const shell = group(head, 0, -0.064, 0)
  vessel(shell, 0.038, 0.076, 0.064, 0.006, aluminum)
  ring(head, 0, 0, 0, 0.075, 0.004, dark)
  const soup = moving(group(head))
  soup.name = 'Kelleninhalt-' + i
  cyl(soup, 0, -0.006, 0, 0.064, 0.011, tint, 0.069)
  for (const s of [-1, 1])
    ball(soup, 0.03 * s, 0, 0.013 * s, 0.011, 0.007, 0.012, s > 0 ? ivory : 0x75a449)
  const stream = moving(group(parent))
  stream.name = 'Gießstrahl-' + i
  cyl(stream, 0, 0.5, 0, 0.014, 1, tint, 0.018, 16)
  return (pose, point, visible, level) => {
    const { x, y, z, side, tilt, stream: flow, scoop, pour } = pose
    const a = side * tilt * 1.22
    head.visible = visible
    head.rotation.x = a
    const shift = side * 0.075 * Math.cos(a) * tilt
    head.position.set(x, y, z - shift)
    const amount = scoop * (1 - pour)
    soup.visible = amount > 0.001
    soup.scale.setScalar(Math.max(0.001, amount))
    soup.position.y = -0.039 * (1 - amount)
    stream.visible = visible && flow > 0.001
    if (stream.visible) {
      const lip = y - side * 0.075 * Math.sin(a)
      stream.position.set(x, level, z - shift + side * 0.075 * Math.cos(a))
      stream.scale.set(flow, Math.max(0.001, lip - level), flow)
    }
    point.set(x - 0.063, y - 0.007, z - shift)
  }
}

function lifter(parent, i, id) {
  const head = moving(group(parent))
  head.name = 'Servierheber-' + i
  const ceramic = id === 'crumble'
  const color = ceramic ? 0x507977 : aluminum
  box(head, 0, -0.005, 0, 0.2, 0.008, 0.144, color, 0.003)
  box(head, -0.11, 0, 0, 0.044, 0.015, 0.044, dark, 0.006)
  for (const z of [-0.043, 0, 0.043]) box(head, 0.017, -0.001, z, 0.126, 0.003, 0.009, dark, 0.001)
  return (pose, point, visible) => {
    const { x, y, z, scoop, release } = pose
    const slide = 1 - scoop + release
    const drop = y + release * release * 0.104 + 0.067 * (1 - scoop)
    head.visible = visible
    head.position.set(x - 0.249 * slide, drop, z)
    point.set(head.position.x - 0.118, drop + 0.006, z)
  }
}

export function servingTool(root, i, id) {
  const tool = ladled(id) ? ladle(root, i, id) : lifter(root, i, id)
  const handle = moving(group(root))
  handle.name = 'Portioniergriff-' + i
  cyl(handle, 0, handleLength * 0.5, 0, 0.01, handleLength, aluminum)
  cyl(handle, 0, handleLength, 0, 0.024, 0.139, walnut, 0.018)
  for (const s of [-1, 1]) ring(handle, 0, handleLength + s * 0.051, 0, 0.021, 0.003, gold)
  ball(handle, 0, 0, 0, 0.018, 0.018, 0.018, dark)
  const aim = new V(),
    origin = new V(),
    direction = new V()
  const dish = counter(i)
  return (rig, pose, level) => {
    const { grip, side, travel } = pose
    const hand = rig.hands[1 - i]
    const ready = grip >= 0.99999
    handle.visible = ready
    tool(pose, origin, ready, level)
    if (!grip) return
    const short = T.MathUtils.clamp((1 - rig.dimensions.scale) * 3, 0, 1)
    rig.torso.rotation.z -= side * grip * (0.14 + 0.21 * short) * (1 - travel)
    rig.torso.rotation.y += side * grip * 0.14 * (1 - 1.6 * travel)
    rig.head.rotation.y += side * grip * (0.4 - 0.53 * travel)
    rig.head.rotation.x += grip * (0.32 - 0.13 * short)
    // The free hand stays outside the moving tool and steadies the plate.
    aim.set(dish.x - 0.156, dish.y + 0.062, dish.z + side * 0.118)
    rig.hands[i].reach(aim, grip)
    aim.set(origin.x - 0.32, origin.y + 0.166, origin.z + side * (0.12 - 0.348 * travel))
    hand.reach(hand.gripTarget(origin, aim, handleLength), grip)
    if (!ready) return
    handle.position.copy(origin)
    direction.subVectors(hand.palm(), origin)
    handle.quaternion.setFromUnitVectors(up, direction.normalize())
  }
}
