import * as T from 'three'
import {
  ball,
  box,
  cyl,
  rod,
  ring,
  group,
  moving,
  rooms,
  batch,
  walnut,
  honey,
  milk,
  ivory,
  pine,
  gold,
  state,
} from '../model.js'

// All coordinates here are in metres, relative to the kitchen and living
// room groups of the original floor plan. No cookware is needed on the island.
const V = T.Vector3,
  up = new V(0, 1, 0)
const tau = Math.PI * 2
const near = new V(),
  point = new V()
const mix = T.MathUtils.smoothstep
const copper = 0xb64730,
  teal = 0x32746c

function layer(room, name, action) {
  const root = group(rooms[room].furniture, 0, 0, 0, 0, action)
  root.name = name
  return root
}
function finish(root) {
  root.updateWorldMatrix(true, true)
  batch(root)
  return root
}
function contents(parent, radius, y, salad = false) {
  const food = moving(group(parent, 0, y, 0))
  cyl(food, 0, 0, 0, radius, 0.011, salad ? 0x789244 : 0xdc752e)
  const palette = salad
    ? [pine, 0xb6ca56, 0xef6343, ivory, 0x538748]
    : [0xf5c371, ivory, pine, 0xc43e28, 0x739741]
  for (let i = 0; i < 18; i++) {
    const a = 2.4 * i,
      r = Math.sqrt(i / 18) * radius * 0.83
    const piece = ball(
      food,
      Math.sin(a) * r,
      0.009 + (i % 4) * 0.003,
      Math.cos(a) * r,
      radius * 0.14,
      0.009,
      radius * (salad ? 0.245 : 0.143),
      palette[i % 5],
    )
    piece.rotation.set(salad ? Math.sin(i) * 0.67 : 0.1, a, 0.18)
  }
  return food
}
function tool(parent, name, length, wood) {
  // The endpoint is the spoon bowl. The centre of the grip lies exactly
  // 'length' metres from that endpoint regardless of the character's scale.
  const g = moving(group(parent))
  g.name = name
  const color = wood ? honey : 0xb6b8bf
  rod(g, [0, 0, 0], [0, length + 0.062, 0], wood ? 0.014 : 0.009, color)
  cyl(g, 0, length, 0, wood ? 0.023 : 0.015, 0.131, wood ? walnut : teal, wood ? 0.018 : 0.012)
  ring(g, 0, length + 0.041, 0, wood ? 0.022 : 0.014, 0.003, gold)
  ball(g, 0, 0, 0, wood ? 0.048 : 0.033, wood ? 0.066 : 0.044, wood ? 0.016 : 0.011, color)
  function place(palm, end) {
    const direction = near.subVectors(palm, end).normalize()
    g.position.copy(palm).addScaledVector(direction, -length)
    g.quaternion.setFromUnitVectors(up, direction)
  }
  return { g, place }
}
function worktop(i) {
  const salad = i === 1,
    pos = salad ? new V(3.77, 1.094, 3.54) : new V(5.565, 1.132, 5.336)
  const root = layer(0, salad ? 'Salatschüssel' : 'Suppentopf', 'cooking')
  const bowl = group(root, ...pos.toArray())
  const h = salad ? 0.157 : 0.241,
    r = salad ? 0.203 : 0.238
  cyl(bowl, 0, h * 0.46, 0, r * (salad ? 0.54 : 0.85), h * 0.92, salad ? teal : copper, r, 40)
  ring(bowl, 0, h * 0.93, 0, r, 0.014, ivory)
  ring(bowl, 0, h * 0.76, 0, r * 0.97, 0.005, gold)
  const food = contents(bowl, r * 0.965, h * 0.94, salad)
  if (salad) {
    box(bowl, 0, 0.009, 0, 0.788, 0.025, 0.411, honey, 0.012)
    for (let n = 0; n < 3; n++) {
      ball(
        bowl,
        0.268 + n * 0.033,
        0.07,
        0.131 - n * 0.105,
        0.055,
        0.05,
        0.054,
        n === 2 ? gold : copper,
      )
      ball(bowl, 0.268 + n * 0.033, 0.12, 0.131 - n * 0.105, 0.022, 0.008, 0.024, pine)
    }
  } else {
    for (const z of [-1, 1]) {
      rod(bowl, [0, h * 0.72, 0.216 * z], [0, h * 0.72, 0.33 * z], 0.029, walnut)
      cyl(bowl, 0, h * 0.72, 0.31 * z, 0.029, 0.064, gold)
    }
    ring(bowl, 0, -0.006, 0, 0.2, 0.009, 0xff784d)
  }
  const spoon = tool(root, 'Kochlöffel-' + i, salad ? 0.312 : 0.383, true)
  finish(root)
  function animate(rig, q) {
    const f = q.progress,
      t = q.elapsed,
      a = t * (salad ? 3.2 : 4.7)
    const blend = mix(Math.min(f, 1 - f), 0.08, 0.22)
    const tip = point.set(
      pos.x + Math.cos(a) * 0.09,
      pos.y + h + 0.012 + (salad ? 0.054 * Math.max(0, Math.sin(a)) : 0.01),
      pos.z + Math.sin(a) * 0.082,
    )
    const target = salad
      ? new V(3.605 + Math.cos(a) * 0.093, 1.376 + 0.055 * Math.sin(a), 3.832 + Math.sin(a) * 0.056)
      : new V(5.267 + 0.058 * Math.cos(a), 1.525 + 0.042 * Math.sin(a), 5.18 + 0.094 * Math.sin(a))
    const rest = salad ? new V(4.033, 1.152, 3.76) : new V(5.397, 1.323, 5.652)
    rig.hands[0].reach(rest, blend)
    rig.hands[1].reach(target, blend)
    rig.head.rotation.x += 0.26 * blend
    spoon.g.visible = blend > 0.8
    if (spoon.g.visible) spoon.place(rig.hands[1].palm(), tip)
    food.rotation.y = (salad ? 0.18 * Math.sin(a) : a * 0.23) * blend
    food.position.y = h * 0.94 + (salad ? 0.01 : 0.003) * Math.sin(a) * blend
  }
  return { root, animate }
}
function table() {
  const root = layer(1, 'Essen für zwei', 'supper')
  const bowls = [0, 1].map((i) => {
    const pos = new V(0.183, 1.015, i ? 6.15 : 5.53)
    const g = group(root, ...pos.toArray())
    cyl(g, 0, 0.053, 0, 0.101, 0.1, teal, 0.155, 32)
    ring(g, 0, 0.105, 0, 0.154, 0.009, ivory)
    ring(g, 0, 0.031, 0, 0.119, 0.004, gold)
    const food = contents(g, 0.149, 0.106)
    const spoon = tool(root, 'Esslöffel-' + i, 0.187, false)
    return { pos, food, spoon }
  })
  finish(root)
  function animate(a, q) {
    const { pos, food, spoon } = bowls[a.i]
    const f = q?.progress || 0
    const blend = mix(Math.min(f, 1 - f), 0.19, 0.275)
    spoon.g.visible = blend > 0.65
    food.scale.setScalar(1 - 0.12 * mix(f, 0.2, 0.9))
    food.position.y = 0.106 - 0.003 * mix(f, 0.2, 0.9)
    if (!blend) return
    const rig = a.rig,
      dir = a.i ? -1 : 1
    const phase = tau * ((3 * (f - 0.23)) / 0.54 + a.i * 0.17)
    const bite = (0.5 - 0.5 * Math.cos(phase)) * blend
    const mouth = rig.head.localToWorld(new V(0, -0.134, 0.256))
    const tip = point
      .copy(pos)
      .add(new V(0.042 * dir, 0.148, -0.052 * dir))
      .lerp(mouth, bite)
    tip.y += 0.043 * Math.sin(bite * Math.PI)
    const target = tip
      .clone()
      .add(new V(0.125 * dir, 0.085 - 0.149 * bite, (-0.11 + 0.239 * bite) * dir))
    rig.hands[1].reach(target, blend)
    rig.hands[0].reach(new V(pos.x - 0.19 * dir, 1.035, pos.z - 0.137 * dir), blend)
    spoon.place(rig.hands[1].palm(), tip)
  }
  return { root, animate }
}

// Allocate each station only on first use. While a menu, a paused game
// or a different world owns the clock, no independent time source runs.
export function kitchen(mode) {
  const stations = []
  let dinner
  function show(root, on) {
    if (root && root.visible !== on) {
      root.visible = on
      state.shadows = true
    }
  }
  return (actors, served) => {
    if (served && !dinner) dinner = table()
    show(dinner?.root, served)
    for (const a of actors) {
      const q = a.queue[0]
      const cooking = !!q?.started && q.key === 'cook' && q.progress > 0.03 && q.progress < 0.97
      if (a.i === 0) show(mode.pot, !cooking)
      if (cooking) {
        stations[a.i] ??= worktop(a.i)
        stations[a.i].animate(a.rig, q)
      }
      show(stations[a.i]?.root, cooking)
      if (served) dinner.animate(a, q?.started && q.key === 'dine' ? q : null)
    }
  }
}
