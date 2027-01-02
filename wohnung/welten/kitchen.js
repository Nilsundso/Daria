import * as T from 'three'
import { plate, ingredients, morsel, ovenPortions } from './dishes.js'
import { baked } from './meals.js'
import { baking, loadDish, sheet, transfer, ovenTime, fullBake } from './baking.js'
import { carrying, setting, stepHeight } from './serving.js'
import { ladled, counter, portionPath, takeDish, stance, platform } from './portion.js'
import { servingTool } from './portion-tool.js'
import {
  ball,
  vessel,
  box,
  cyl,
  rod,
  ring,
  group,
  moving,
  scene,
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
function tool(parent, name, length, wood, fork = false, spatula = false) {
  // The endpoint is the spoon bowl. The centre of the grip lies exactly
  // 'length' metres from that endpoint regardless of the character's scale.
  const g = moving(group(parent))
  g.name = name
  const color = wood ? honey : 0xb6b8bf
  rod(g, [0, 0, 0], [0, length + 0.062, 0], wood ? 0.014 : 0.009, color)
  cyl(g, 0, length, 0, wood ? 0.023 : 0.015, 0.131, wood ? walnut : teal, wood ? 0.018 : 0.012)
  ring(g, 0, length + 0.041, 0, wood ? 0.022 : 0.014, 0.003, gold)
  if (spatula) {
    box(g, 0, 0, 0, 0.091, 0.119, 0.012, 0x354948, 0.005)
    for (let i = -1; i <= 1; i++) box(g, 0.02 * i, 0, 0, 0.008, 0.074, 0.014, 0x22302f, 0.003)
  } else if (fork) {
    box(g, 0, 0.022, 0, 0.046, 0.021, 0.009, color, 0.004)
    for (let i = 0; i < 4; i++)
      box(g, (i - 1.5) * 0.013, -0.009, 0, 0.006, 0.051, 0.007, color, 0.002)
  } else ball(g, 0, 0, 0, wood ? 0.048 : 0.033, wood ? 0.066 : 0.044, wood ? 0.016 : 0.011, color)
  const side = new V(),
    normal = new V(),
    basis = new T.Matrix4()
  function place(hand, aim, end, blend, spread) {
    hand.reach(hand.gripTarget(end, aim, length), blend, spread)
    g.visible = blend >= 0.9999
    if (!g.visible) return
    const palm = hand.palm()
    const direction = near.subVectors(palm, end).normalize()
    g.position.copy(palm).addScaledVector(direction, -length)
    // Keep the bowl upright as the tilt changes between plate and lips.
    side.crossVectors(direction, up)
    if (side.lengthSq() < 1e-8) g.quaternion.setFromUnitVectors(up, direction)
    else {
      side.normalize()
      normal.crossVectors(side, direction)
      g.quaternion.setFromRotationMatrix(basis.makeBasis(side, direction, normal))
    }
  }
  return { g, place }
}
function buildStep(parent, i) {
  const base = moving(group(parent, i ? 3.8 : 4.951, 0, i ? 4.047 : 5.4, i ? Math.PI : Math.PI / 2))
  base.name = 'Küchenstufe-' + i
  const deck = moving(group(base))
  const legs = moving(group(base))
  box(deck, 0, -0.029, 0, 0.746, 0.055, 0.57, honey, 0.025)
  for (let n = -2; n <= 2; n++) box(deck, 0, -0.003, 0.094 * n, 0.626, 0.005, 0.021, teal, 0.002)
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) {
      box(legs, s * 0.299, 0.5, z * 0.207, 0.047, 1, 0.047, teal, 0.009)
      box(legs, s * 0.3, 0.082, z * 0.207, 0.062, 0.054, 0.062, walnut)
    }
    box(legs, 0, 0.28, s * 0.207, 0.608, 0.067, 0.039, honey)
    box(legs, s * 0.296, 0.61, 0, 0.04, 0.075, 0.42, honey)
  }
  finish(base)
  return { base, deck, legs }
}
function kitchenStep(parent, i) {
  let model
  return (rig, f) => {
    const m = rig.dimensions
    const shoulder = m.upper + m.lower + m.ankle + 0.465 * m.scale
    const gap = (i ? 1.31 : 1.425) - shoulder
    const rise = gap > 0.069 ? gap * mix(Math.min(f, 1 - f), 0.08, 0.19) : 0
    rig.root.position.y = rise
    if (rise <= 0.001) {
      if (model) model.base.visible = false
      return
    }
    model ??= buildStep(parent, i)
    const { base, deck, legs } = model
    base.visible = true
    rig.halo.visible = false
    deck.position.y = rise
    legs.scale.y = Math.max(0.001, rise - 0.035)
  }
}
function bakingSheet(root, recipe, loose, empty = false) {
  box(root, 0, 0, 0, 0.787, 0.036, 0.384, 0x535666, 0.014)
  box(root, 0, 0.018, 0, 0.726, 0.009, 0.352, 0xe4c49a, 0.004)
  for (const s of [-1, 1]) {
    box(root, 0, 0.021, s * 0.185, 0.776, 0.044, 0.014, 0x444757, 0.007)
    box(root, s * 0.382, 0.021, 0, 0.022, 0.044, 0.363, 0x444757, 0.01)
    rod(root, [s * 0.331, 0.028, 0.143], [s * 0.331, 0.044, 0.185], 0.016, 0x555361)
  }
  return ovenPortions(root, recipe, sheet, loose, empty)
}

function preparation(recipe) {
  const root = layer(0, 'Blech auf dem Herd', 'cooking')
  const base = group(root, sheet.x, sheet.y, sheet.z, -Math.PI / 2)
  const step = kitchenStep(root, 0)
  const forms = []
  bakingSheet(base, recipe, forms)
  const length = 0.294
  const tools = forms.map((_, i) => {
    const { x, y, z } = loadDish(i, 0)
    const board = group(root, x, y, z)
    cyl(board, 0, -0.023, 0, 0.182, 0.046, honey, 0.182, 40)
    ring(board, 0, -0.002, 0, 0.17, 0.003, walnut)
    ring(board, 0, -0.003, 0, 0.164, 0.003, ivory)
    const clip = moving(group(root))
    clip.name = 'Formheber-' + i
    for (const s of [-1, 1]) {
      rod(clip, [s * 0.02, 0, 0], [0, length - 0.058, 0], 0.007, 0x69717c)
      ball(clip, s * 0.02, 0, 0, 0.011, 0.016, 0.017, teal)
    }
    cyl(clip, 0, length, 0, 0.02, 0.139, walnut, 0.016)
    for (const s of [-1, 1]) ring(clip, 0, length + s * 0.053, 0, 0.019, 0.004, gold)
    return clip
  })
  finish(root)
  const tip = new V(),
    aim = new V()
  function animate(rig, q) {
    const f = q.progress
    step(rig, f)
    const blend = mix(Math.min(f, 1 - f), 0.065, 0.195)
    const short = T.MathUtils.clamp((1 - rig.dimensions.scale) * 3, 0, 1)
    const reach = 1 - mix(f, 0.255, 0.403) - mix(f, 0.403, 0.5) + mix(f, 0.546, 0.702)
    rig.torso.rotation.x += (0.18 + 0.16 * short) * blend
    rig.torso.rotation.z += (0.105 + 0.345 * short) * reach * blend
    rig.torso.rotation.y -= 0.11 * reach * blend
    rig.head.rotation.y -= 0.35 * reach * blend
    rig.head.rotation.x += (0.35 - 0.17 * short) * blend
    for (const [i, form] of forms.entries()) {
      const { x, y, z, hold, side } = loadDish(i, f)
      form.position.set(z - sheet.z, y - sheet.y - sheet.deck, sheet.x - x)
      const hand = rig.hands[i],
        clip = tools[i]
      // The clamp grips the projecting tab, then lifts out of the way.
      // Reorient its fixed-length handle for the individual arm span.
      const idle = 1 - hold
      const spread = side * (0.394 - Math.abs(z - sheet.z))
      const rest = sheet.z + 0.347 * side + 0.094 * short * reach
      tip.set(x - 0.158 - 0.045 * idle, y + 0.028 + 0.116 * idle, z + (rest - z) * idle)
      aim.set(tip.x - 0.18, tip.y + 0.218, tip.z + spread * 0.69)
      hand.reach(hand.gripTarget(tip, aim, length), blend)
      clip.visible = blend >= 0.99999
      clip.position.copy(tip)
      clip.quaternion.setFromUnitVectors(up, near.subVectors(hand.palm(), tip).normalize())
    }
  }
  return { root, recipe, animate }
}
// The two lifting handles telescope above the glazed front. The joint
// at the rim stays on the tray, the wooden grip follows the actual palm.
function trayHandle(root, i) {
  const side = i ? -1 : 1
  const base = moving(group(root, side * 0.331, 0.044, 0.178))
  base.name = 'Blechheber-' + i
  ball(base, 0, 0, 0, 0.023, 0.023, 0.023, teal)
  const post = moving(group(base)),
    slide = moving(group(base)),
    grip = moving(group(base))
  cyl(post, 0, 0.5, 0, 0.014, 1, 0x93989b)
  cyl(slide, 0, 0.5, 0, 0.012, 1, 0x9b9fab)
  grip.name = 'Blechgriff-' + i
  cyl(grip, 0, 0, 0, 0.025, 0.134, walnut, 0.021)
  for (const s of [-1, 1]) ring(grip, 0, 0.056 * s, 0, 0.024, 0.004, gold)
  const goal = new V(),
    line = new V()
  return (hand, target, frame) => {
    const weight = frame?.reach || 0
    base.visible = weight > 0.001
    if (!base.visible) return hand.reach(target, frame?.grip ?? 0)
    const rise = 0.034 + 0.38 * frame.lower
    post.scale.y = rise
    slide.position.y = rise
    // Keep the wrists above the glass while the pan is lowered.
    const shoulder = hand.shoulder()
    goal.set(
      shoulder.x + 0.305,
      Math.max(0.934, Math.min(1.285, shoulder.y - 0.034)),
      sheet.z + side * 0.266,
    )
    hand.reach(target.lerp(goal, weight), 1)
    grip.position.copy(base.worldToLocal(hand.palm()))
    line.subVectors(grip.position, slide.position)
    slide.scale.y = line.length()
    slide.quaternion.setFromUnitVectors(up, line.normalize())
    grip.quaternion.copy(slide.quaternion)
  }
}
// Only touch this dish's private merged colour buffer. Keep the enamel,
// lifting lugs and shared materials unchanged. Derive colour from time,
// including on a paused reload, without accumulating tint frame by frame.
function browning(food, recipe, plated = false) {
  const mesh = food.children.find((child) => child.isMesh)
  const { color, position } = mesh.geometry.attributes
  const fresh = color.array.slice()
  // The ramekin's ceramic rim rises higher than the small metal lugs.
  const rim = plated ? 0 : recipe === 'crumble' ? 0.098 : 0.038
  let previous = 0
  return (amount) => {
    if (amount === previous) return
    previous = amount
    for (let i = 0; i < position.count; i++) {
      if (position.getY(i) <= rim) continue
      const offset = 3 * i
      color.setXYZ(
        i,
        fresh[offset] * (1 - 0.045 * amount),
        fresh[offset + 1] * (1 - 0.24 * amount),
        fresh[offset + 2] * (1 - 0.39 * amount),
      )
    }
    color.needsUpdate = true
  }
}
function ovenStation(recipe) {
  const oven = rooms[0].oven
  const root = group(oven.drawer, 0, 0.512, 0.21, 0, 'cooking')
  root.name = 'Backblech'
  const food = bakingSheet(root, recipe)
  const lift = [0, 1].map((i) => trayHandle(root, i))
  finish(root)
  const toast = browning(food, recipe)
  const target = new V()
  function animate(rig, q) {
    const frame = q.key === 'bake' ? transfer(ovenTime(q)) : baking(q.progress)
    toast(q.unload ? mix(q.elapsed, fullBake / 2 - 0.37, fullBake / 2 + 0.37) : 0)
    const { grip, heat, handleX } = frame
    const distance = frame.opened ?? frame.distance
    oven.set(distance, true, heat)
    root.position.set(
      0,
      frame.y ?? 0.512,
      frame.x === undefined ? 0.21 : 5.697 - distance - frame.x,
    )
    food.scale.y = q.key === 'bake' ? 1 : 0.8 + 0.2 * mix(q.progress, 0.436, 0.564)
    rig.head.rotation.x -= 0.24 * grip
    for (const [i, hand] of rig.hands.entries()) {
      target.set(handleX, 0.783, T.MathUtils.clamp(hand.shoulder().z, 5.013, 5.685))
      lift[i](hand, target, frame)
    }
  }
  return { root, recipe, animate }
}
function cookware(root, i, recipe, plating = false) {
  const salad = i === 1,
    pos = salad ? new V(3.77, 1.094, 3.54) : new V(5.565, 1.132, 5.336)
  const pan = !salad && recipe === 'pancakes'
  const bowl = group(root, ...pos.toArray())
  const h = salad ? 0.157 : pan ? 0.076 : 0.241,
    r = salad ? 0.203 : 0.238
  vessel(bowl, r * (salad ? 0.54 : 0.85), r, h * 0.92, 0.01, salad ? teal : copper, 40)
  if (pan) discPan(bowl, r, h)
  ring(bowl, 0, h * 0.93, 0, r, 0.014, ivory)
  ring(bowl, 0, h * 0.76, 0, r * 0.97, 0.005, gold)
  const food =
    plating && !ladled(recipe)
      ? null
      : recipe
      ? ingredients(bowl, recipe, r * 0.965, h * 0.94, salad)
      : contents(bowl, r * 0.965, h * 0.94, salad)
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
  } else if (!pan) {
    for (const z of [-1, 1]) {
      rod(bowl, [0, h * 0.72, 0.216 * z], [0, h * 0.72, 0.33 * z], 0.029, walnut)
      cyl(bowl, 0, h * 0.72, 0.31 * z, 0.029, 0.064, gold)
    }
    if (recipe !== 'raspberry' && !plating) ring(bowl, 0, -0.006, 0, 0.2, 0.009, 0xff784d)
  }
  return { food, salad, pan, pos, h }
}
function worktop(i, recipe) {
  if (i === 0 && baked(recipe)) return ovenStation(recipe)
  const root = layer(
    0,
    i ? 'Salatschüssel' : recipe === 'pancakes' ? 'Pfanne' : 'Suppentopf',
    'cooking',
  )
  const { food, salad, pan, pos, h } = cookware(root, i, recipe)
  const step = kitchenStep(root, i)
  const spoon = tool(
    root,
    pan ? 'Pfannenwender' : 'Kochlöffel-' + i,
    salad ? 0.312 : 0.383,
    true,
    false,
    pan,
  )
  finish(root)
  function animate(rig, q) {
    const f = q.progress,
      t = q.elapsed,
      a = t * (salad ? 3.2 : 4.7)
    const blend = mix(Math.min(f, 1 - f), 0.08, 0.22)
    step(rig, f)
    const short = T.MathUtils.clamp((1 - rig.dimensions.scale) * 3, 0, 1)
    rig.torso.rotation.x += (0.1 + 0.19 * short) * blend
    const tip = point.set(
      pos.x + Math.cos(a) * 0.09,
      pos.y + h + 0.012 + (salad ? 0.054 * Math.max(0, Math.sin(a)) : 0.01),
      pos.z + Math.sin(a) * 0.082,
    )
    const target = salad
      ? new V(3.605 + Math.cos(a) * 0.093, 1.376 + 0.055 * Math.sin(a), 3.832 + Math.sin(a) * 0.056)
      : new V(5.267 + 0.058 * Math.cos(a), 1.525 + 0.042 * Math.sin(a), 5.18 + 0.094 * Math.sin(a))
    const rest = salad ? new V(4.033, 1.152, 3.76) : new V(5.397, 1.323, 5.652)
    if (pan) {
      const lift = mix(f, 0.41, 0.49) * (1 - mix(f, 0.49, 0.59))
      tip.set(pos.x - 0.146 + lift * 0.07, pos.y + h + 0.041 + lift * 0.137, pos.z - 0.066)
      target.set(5.187, 1.42 + lift * 0.177, 5.17)
      rest.set(5.391, 1.25, 5.619)
    }
    rig.hands[0].reach(rest, blend)
    // The short stirring arc brings the wrist close to the chest. Guide
    // the elbow outwards so the forearm cannot fold back through the shirt.
    spoon.place(rig.hands[1], target, tip, blend, 1.65)
    rig.head.rotation.x += (0.18 - 0.14 * short) * blend
    if (pan) {
      // One half-turn on a 460 ms arc, evaluated from the shared clock.
      const flight = T.MathUtils.clamp((t - 3.34) / 0.46, 0, 1)
      food.rotation.z = -Math.PI * flight
      food.position.y = h + 0.014 + 0.5 * 9.81 * 0.46 ** 2 * flight * (1 - flight)
    } else {
      food.rotation.y = (salad ? 0.18 * Math.sin(a) : a * 0.23) * blend
      food.position.y = h * 0.94 + (salad ? 0.01 : 0.003) * Math.sin(a) * blend
    }
  }
  return { root, animate, recipe }
}
function discPan(g, r, h) {
  cyl(g, 0, h - 0.006, 0, r * 0.98, 0.012, 0x354048, r * 0.98, 40)
  rod(g, [-0.11, h, 0.163], [-0.208, h + 0.055, 0.318], 0.026, walnut)
  ring(g, 0, -0.006, 0, 0.2, 0.009, 0xff784d)
}
// A pair of narrow, sliding tray handles. Keep the gripped wooden part
// rigid and extend the metal rails towards the dish when setting it down.
function server(root, i, counter = false) {
  const rack = moving(group(root))
  rack.name = 'Servierhilfe-' + i
  for (const s of [-1, 1]) {
    box(rack, s * 0.082, -0.006, 0, 0.033, 0.011, 0.251, teal, 0.004)
    box(rack, s * 0.12, -0.005, -0.098, 0.097, 0.012, 0.026, teal, 0.004)
  }
  const arms = [-1, 1].map((s, j) => {
    const slide = moving(group(root))
    cyl(slide, 0, 0.5, 0, 0.008, 1, 0xa5adbc)
    const grip = moving(group(root))
    grip.name = (counter ? 'Anrichtegriff-' : 'Serviergriff-') + i + '-' + j
    cyl(grip, 0, 0, 0, 0.022, 0.119, walnut)
    for (const dir of [-1, 1]) cyl(grip, 0, dir * 0.055, 0, 0.023, 0.012, gold)
    return { s, slide, grip }
  })
  const origin = new V(),
    direction = new V()
  let step
  function display(on) {
    rack.visible = on
    for (const { slide, grip } of arms) grip.visible = slide.visible = on
    if (step) step.base.visible = false
  }
  function draw(rig, t, frame, surface) {
    const { x, y, z, yaw, weight, advance } = frame
    const lift = stepHeight(rig.dimensions, surface, t)
    display(frame.withdraw < 1)
    if (lift > 0.001) {
      step ??= buildStep(root, i)
      const { base, deck, legs } = step
      base.visible = true
      base.name = 'Servierstufe-' + i
      base.position.set(-0.84, 0, setting(i) + (i ? 0.033 : -0.033))
      base.rotation.y = Math.PI / 2
      base.scale.set(0.74, 1, 1.26)
      deck.position.y = lift
      legs.scale.y = Math.max(0.001, lift - 0.035)
    }
    if (weight <= 0) return
    const f = Math.sin(yaw),
      g = Math.cos(yaw)
    const withdraw = frame.withdraw * 0.31
    rack.position.set(x - withdraw * f, y, z - withdraw * g)
    rack.rotation.y = yaw
    const length = 0.144 + 0.225 * advance + withdraw
    for (const [j, { s, slide, grip }] of arms.entries()) {
      const hand = rig.hands[j]
      point.set(x - length * f + s * 0.172 * g, y + 0.026, z - length * g - s * 0.172 * f)
      hand.reach(point, weight)
      grip.position.copy(hand.palm())
      origin.set(
        x - (0.098 + withdraw) * f + s * 0.16 * g,
        y - 0.004,
        z - (0.098 + withdraw) * g - s * 0.16 * f,
      )
      direction.subVectors(grip.position, origin)
      slide.scale.y = direction.length()
      slide.position.copy(origin)
      slide.quaternion.setFromUnitVectors(up, direction.normalize())
      grip.quaternion.copy(slide.quaternion)
    }
  }
  finish(rack)
  for (const { slide, grip } of arms) {
    finish(slide)
    finish(grip)
  }
  return { draw, hide: () => display(false) }
}
function servingDish(g, recipe) {
  if (recipe) return plate(g, recipe)
  vessel(g, 0.101, 0.155, 0.104, 0.007, teal)
  ring(g, 0, 0.105, 0, 0.154, 0.009, ivory)
  ring(g, 0, 0.031, 0, 0.119, 0.004, gold)
  return { food: contents(g, 0.149, 0.106), y: 0.106, bite: 0.148, fork: false }
}
function plating(recipe) {
  const root = layer(0, 'Anrichten', 'cooking')
  const liquid = ladled(recipe)
  let contents
  if (baked(recipe)) {
    const base = group(root, sheet.x, sheet.y, sheet.z, -Math.PI / 2)
    bakingSheet(base, recipe, null, true)
  } else {
    contents = cookware(root, 0, recipe, true).food
    if (contents) contents.name = 'Topfinhalt'
  }
  const settings = [0, 1].map((i) => {
    const place = counter(i)
    const dish = moving(group(root, place.x, place.y, place.z, Math.PI / 2))
    dish.name = 'Küchenportion-' + i
    const { food, y } = servingDish(dish, recipe)
    food.name = 'Speise-' + i
    return { dish, food, y, place, tool: servingTool(root, i, recipe) }
  })
  finish(root)
  if (baked(recipe)) for (const item of settings) browning(item.food, recipe, true)(1)
  function drawPerson(a, path, t) {
    const { rig, i } = a
    const item = settings[i]
    const { food, dish, y, place, tool } = item
    const lift = platform(t, rig.dimensions)
    if (lift > 0.001) {
      item.step ??= buildStep(root, i)
      const { base, deck, legs } = item.step
      base.name = 'Anrichtestufe-' + i
      base.visible = true
      base.position.set(4.86, 0, stance(i)[2])
      base.rotation.y = Math.PI / 2
      deck.position.y = lift
      legs.scale.y = Math.max(0.001, lift - 0.035)
    } else if (item.step) item.step.base.visible = false
    const hands = takeDish(rig, i, t)
    dish.position.set(hands.x, hands.y, hands.z)
    if (liquid) {
      const amount = path.fill
      const glass = recipe === 'raspberry'
      const height = glass ? 0.027 + 0.121 * amount : 0.022 + (y - 0.022) * amount
      const radius = glass ? 1 : 0.655 + 0.345 * amount
      food.visible = amount > 0.001
      food.scale.set(radius, glass ? Math.max(0.001, amount) : 0.3 + 0.7 * amount, radius)
      food.position.y = height
    } else if (recipe === 'crumble') {
      if (path.down < 1) dish.position.set(path.x, path.y, path.z)
    } else {
      // The meshes on the lifter are the actual portions that settle
      // on each plate. Local +Z points along the countertop's world X.
      food.position.set(place.z - path.z, path.y - place.y, path.x - place.x)
      const size = baked(recipe) ? 1.05 : 0.72
      food.scale.setScalar(size + (1 - size) * path.travel)
      food.rotation.y = baked(recipe) ? (Math.PI + 0.14 * path.side) * (1 - path.travel) : 0
    }
    tool(rig, path, place.y + food.position.y)
    if (hands.weight > 0) {
      item.support ??= server(root, i, true)
      item.support.draw(rig, 0, hands, 0)
    } else item.support?.hide()
  }
  function animate(actors, q) {
    const t = q.progress || 0
    const paths = actors.map((a) => portionPath(recipe, a.i, t))
    if (contents) {
      const drawn = paths.reduce((sum, p) => sum + p.scoop, 0) * 0.5
      contents.position.y = 0.22654 - 0.126 * drawn
      contents.scale.setScalar(1 - 0.089 * drawn)
    }
    for (const a of actors) drawPerson(a, paths[a.i], t)
  }
  return { root, recipe, animate }
}
function table(recipe, surface) {
  const root = layer(1, 'Essen für zwei', 'supper')
  const bowls = [0, 1].map((i) => {
    const pos = new V(0.183, surface, setting(i))
    const g = moving(group(root, ...pos.toArray()))
    g.name = 'Portion-' + i
    if (recipe) g.rotation.y = i ? 0 : Math.PI
    const dish = servingDish(g, recipe)
    const spoon = tool(root, (dish.fork ? 'Essgabel-' : 'Esslöffel-') + i, 0.187, false, dish.fork)
    return { pos, g, spoon, piece: morsel(spoon.g, recipe, i), ...dish }
  })
  finish(root)
  if (baked(recipe)) for (const bowl of bowls) browning(bowl.food, recipe, true)(1)
  function animate(a, q) {
    const bowl = bowls[a.i]
    const { pos, g, food, spoon, piece, y, bite: biteHeight } = bowl
    const delivery = a.queue[0]?.key === 'serve'
    if (a.i === 0) {
      const parent = delivery ? scene : rooms[1].furniture
      if (root.parent !== parent) parent.add(root)
    }
    if (delivery) {
      const t = a.queue[0].progress || 0
      const frame = carrying(a.rig, t, pos)
      g.position.set(frame.x, frame.y, frame.z)
      // Rotate the decoration gradually into its final table orientation.
      g.rotation.y = frame.yaw + ((a.i ? 0 : Math.PI) - Math.PI / 2) * frame.advance
      bowl.support ??= server(root, a.i)
      bowl.support.draw(a.rig, t, frame, surface)
      spoon.g.visible = piece.visible = false
      food.scale.setScalar(1)
      food.position.y = y
      return
    }
    bowl.support?.hide()
    g.position.copy(pos)
    g.rotation.y = a.i ? 0 : Math.PI
    const f = q?.progress || 0
    const blend = mix(Math.min(f, 1 - f), 0.19, 0.275)
    // Both figures take three bites at a slight offset. Absolute action
    // time keeps partial bites in sync on pause, refresh and world change.
    const time = T.MathUtils.clamp((f - 0.28 - a.i * 0.019) / 0.138, 0, 3)
    const phase = time % 1
    const picked = mix(phase, 0.035, 0.115)
    const swallow = mix(phase, 0.48, 0.58)
    const bite = mix(phase, 0.11, 0.44) * (1 - mix(phase, 0.58, 0.96))
    const eaten = (Math.floor(time) + picked) / 3
    const scale = 1 - (recipe === 'raspberry' ? 0.04 : 0.18) * eaten
    food.scale.setScalar(scale)
    food.position.y = y - 0.003 * eaten
    spoon.g.visible = false
    const amount = picked * (1 - swallow)
    piece.visible = amount > 0.001 && !q?.cancelled
    piece.scale.setScalar(Math.max(0.001, amount))
    if (!blend) return
    const rig = a.rig,
      dir = a.i ? -1 : 1
    const short = T.MathUtils.clamp((1 - rig.dimensions.scale) * 3, 0, 1)
    rig.torso.rotation.x += (0.105 + 0.25 * short) * blend * (1 - 0.5 * bite)
    rig.torso.rotation.y -= 0.11 * blend * (1 - bite)
    rig.head.rotation.x -= 0.12 * blend * (1 - bite)
    rig.smile.scale.y = 1 + 1.6 * mix(phase, 0.34, 0.45) * (1 - swallow)
    rig.head.rotation.x += 0.04 * mix(phase, 0.48, 0.6) * (1 - mix(phase, 0.6, 0.77))
    const mouth = rig.smile
      .getWorldPosition(new V())
      .addScaledVector(rig.head.getWorldDirection(new V()), 0.048)
    const tip = point
      .copy(pos)
      .add(new V(0.037 * dir, food.position.y + (biteHeight - y) * scale, -0.034 * dir))
      .lerp(mouth, bite)
    tip.y += 0.043 * Math.sin(bite * Math.PI)
    const target = tip
      .clone()
      .add(new V(0.125 * dir, 0.085 - 0.149 * bite, (-0.11 + 0.239 * bite) * dir))
    rig.hands[0].reach(new V(pos.x - 0.19 * dir, pos.y + 0.044, pos.z - 0.137 * dir), blend)
    spoon.place(rig.hands[1], target, tip, blend)
  }
  return { root, animate, recipe }
}

// Each finished batch owns its merged buffers. The source geometries
// and the shared paint are kept by model.js for the next order.
function releaseStation(previous) {
  if (!previous) return
  previous.root.removeFromParent()
  previous.root.traverse((m) => {
    if (m.isMesh) m.geometry.dispose()
  })
  state.shadows = true
}
function station(previous, recipe, create, preparing = false) {
  if (previous && previous.recipe === recipe && previous.preparing === preparing) return previous
  const next = create(recipe)
  next.preparing = preparing
  releaseStation(previous)
  state.shadows = true
  return next
}

// Allocate each station only on first use. While a menu, a paused game
// or a different world owns the clock, no independent time source runs.
export function kitchen(mode, surface) {
  const stations = []
  const idlePot = mode.pot ?? rooms[0].restingPot
  const serve = (id) => table(id, surface)
  let dinner, board
  function show(root, on) {
    if (root && root.visible !== on) {
      root.visible = on
      state.shadows = true
    }
  }
  return (actors, served, recipe) => {
    show(mode.emptySettings, !served)
    if (served) dinner = station(dinner, recipe, serve)
    show(dinner?.root, served)
    const current = actors[0].queue[0]
    if (current?.key === 'portion') {
      if (!board) {
        for (const work of stations) releaseStation(work)
        stations.length = 0
        rooms[0].oven?.set(0, false, 0)
        show(idlePot, false)
      }
      board = station(board, current.recipe, plating)
      board.animate(actors, current)
      if (served) for (const a of actors) dinner.animate(a, null)
      return
    }
    if (board) {
      releaseStation(board)
      board = null
    }
    for (const a of actors) {
      const q = a.queue[0]
      const preparing = q?.key === 'prepare'
      const onTray = q?.key === 'bake' && !a.i && !q.hob
      const cooking = onTray
        ? q.unload || (q.progress ?? 0) < 0.981
        : !!q?.started &&
          (q.key === 'cook' || q.key === 'bake' || preparing) &&
          q.progress > 0.03 &&
          (q.progress < 0.97 || (preparing && !a.i))
      if (a.i === 0) {
        show(idlePot, !cooking)
        if (!cooking || preparing || !baked(q.recipe) || q.hob) rooms[0].oven?.set(0, false, 0)
      }
      if (cooking) {
        const loading = preparing && !a.i
        stations[a.i] = station(
          stations[a.i],
          q.hob ? undefined : q.recipe,
          loading ? preparation : (id) => worktop(a.i, id),
          loading,
        )
        stations[a.i].animate(a.rig, q.started ? q : { ...q, progress: 0, elapsed: 0 })
      }
      show(stations[a.i]?.root, cooking)
      if (served) dinner.animate(a, q?.started && q.key === 'dine' ? q : null)
    }
  }
}
