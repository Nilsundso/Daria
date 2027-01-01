import assert from 'node:assert/strict'
import './geometry.mjs'
import { activity } from '../../wohnung/welten/plan.js'
import { approach } from '../../wohnung/welten/seating.js'
import { bakingPose, transfer } from '../../wohnung/welten/baking.js'
import { duration } from '../../wohnung/welten/orders.js'
import { portionPose } from '../../wohnung/welten/portion.js'

const { Vector3: V, MathUtils } = await import('three')
const { rooms, group, scene } = await import('../../wohnung/model.js')
const { avatar } = await import('../../wohnung/welten/avatar.js')
const { refrigerator } = await import('../../wohnung/welten/fridge.js')
const { prepareSnack, snackPose } = await import('../../wohnung/welten/snack.js')
const { kitchen } = await import('../../wohnung/welten/kitchen.js')
const { game } = await import('../../wohnung/welten/save.js')
const { sin, cos } = Math
const counts = {
  fridge: 0,
  snackCarry: 0,
  stir: 0,
  elbows: 0,
  mix: 0,
  turn: 0,
  plate: 0,
  mouth: 0,
  grip: 0,
  oven: 0,
  handle: 0,
  lug: 0,
  tray: 0,
  carrying: 0,
  portion: 0,
  raising: 0,
}
const worst = {}
const location = (o) => o.getWorldPosition(new V())
function contact(kind, actual, expected, context) {
  const d = actual.distanceTo(expected)
  counts[kind]++
  worst[kind] = Math.max(worst[kind] || 0, d)
  assert.ok(d < 1e-5, kind + ' ' + context + ' ' + d + ' m')
}

// Keep the four independent dimensions in a single sweep. The first
// element of the tuple is height, followed by legs, build and shoulders.
function* combinations(dimensions) {
  if (!dimensions) {
    yield []
    return
  }
  for (const rest of combinations(dimensions - 1))
    for (const value of [0.75, 1, 1.25]) yield [value, ...rest]
}

for (const style of ['traum', 'zuhause']) {
  const surface = style === 'traum' ? 1.015 : 0.963
  for (const [height, legs, build, shoulder] of [
    [1, 1, 1, 1],
    [0.75, 0.75, 0.75, 0.75],
    [0.75, 0.75, 1.25, 1.25],
    [1.25, 1.25, 1.25, 1.25],
    [1.25, 0.75, 0.75, 0.75],
    [0.75, 1.25, 0.75, 1.25],
    [1.25, 1.25, 0.75, 1.25],
  ]) {
    const context = [style, height, legs, build, shoulder].join(' ')
    for (let i = 0; i < 2; i++) rooms[i].furniture = group(scene)
    const drawer = group(group(rooms[0].furniture, 5.697, 0, 5.349, -Math.PI / 2))
    rooms[0].oven = {
      drawer,
      set(distance) {
        drawer.position.z = distance
      },
    }
    const draw = kitchen({}, surface)
    const actors = game.avatars.map((p, i) => ({
      i,
      queue: [],
      rig: avatar({ ...p, height, legs, shoulder, build }, style),
    }))
    function pose(key, elapsed, recipe, cancelled = false) {
      const task = { key, elapsed, unload: key === 'bake' }
      const progress = elapsed / duration(task)
      for (const { i, rig, queue } of actors) {
        const { at, finish } = activity(key, i)
        const m = rig.dimensions
        const p = [at[0], 0, at[1], at[2]]
        const frame =
          key === 'portion'
            ? portionPose(p, i, progress, m)
            : key === 'dine'
            ? approach(p, finish, progress, true, m)
            : (key === 'cook' || key === 'bake') && recipe === 'gnocchi' && i === 0
            ? bakingPose(p, progress, m, task)
            : null
        if (frame)
          rig.root.position.set(frame.x, frame.height - m.upper - m.lower - m.ankle, frame.z)
        else rig.root.position.fromArray(finish)
        rig.root.rotation.y = frame?.yaw ?? finish[3]
        rig.pose(elapsed, 0.1, 0, key, progress, frame)
        queue[0] = { ...task, started: true, progress, recipe, cancelled }
      }
      draw(actors, key === 'dine', recipe)
    }
    const utensil = (tag, i, length) => {
      const tool = scene.getObjectByName(tag)
      assert.ok(tool.visible, tag)
      contact(
        'grip',
        tool.localToWorld(new V(0, length, 0)),
        actors[i].rig.hands[1].palm(),
        context,
      )
      return location(tool)
    }
    for (let n = 0; n < 100; n++) {
      const t = 2 + n * 0.03
      pose('cook', t)
      for (const i of [0, 1]) {
        const a = t * (i ? 3.2 : 4.7)
        const expected = new V(
          (i ? 3.77 : 5.565) + cos(a) * 0.09,
          i ? 1.263 + 0.054 * Math.max(0, sin(a)) : 1.395,
          (i ? 3.54 : 5.336) + sin(a) * 0.082,
        )
        contact(
          i ? 'mix' : 'stir',
          utensil('Kochlöffel-' + i, i, i ? 0.312 : 0.383),
          expected,
          context,
        )
        const step = scene.getObjectByName('Küchenstufe-' + i)
        const rig = actors[i].rig
        // A valid spoon contact can still leave the elbow inside the back.
        // Check the stirring arm in chest space, independent of body scale.
        const elbow = rig.root.getObjectByName('forearm-positive')
        const side = rig.torso.worldToLocal(location(elbow)).x
        assert.ok(side > 0.21, 'Elbow crossed shirt · ' + context + ' · ' + [i, t, side])
        counts.elbows++
        if (rig.root.position.y > 0) {
          assert.ok(step.visible)
          assert.ok(Math.abs(location(step.children[0]).y - rig.root.position.y) < 1e-6)
          const ankle = location(rig.root.getObjectByName('ankle-positive'))
          assert.ok(Math.abs(ankle.y - rig.dimensions.ankle - rig.root.position.y) < 1e-6)
        } else assert.ok(!step?.visible)
      }
    }
    for (let n = 0; n < 40; n++) {
      const t = 2.8 + n * 0.039,
        f = t / 7
      pose('cook', t, 'pancakes')
      const lift = MathUtils.smoothstep(f, 0.41, 0.49) * (1 - MathUtils.smoothstep(f, 0.49, 0.59))
      contact(
        'turn',
        utensil('Pfannenwender', 0, 0.383),
        new V(5.419 + lift * 0.07, 1.249 + lift * 0.137, 5.27),
        context,
      )
    }
    for (let n = 0; n <= 120; n++) {
      const f = 0.2 + n * 0.005
      pose('prepare', f * duration({ key: 'prepare' }), 'gnocchi')
      for (const [i, hand] of actors[0].rig.hands.entries()) {
        const clamp = scene.getObjectByName('Formheber-' + i)
        const form = scene.getObjectByName('Backform-' + i)
        const info = context + ' hand ' + i + ' frame ' + n
        assert.ok(clamp.visible)
        contact('handle', clamp.localToWorld(new V(0, 0.294, 0)), hand.palm(), info)
        if (f >= 0.218 + i * 0.289 && f <= 0.457 + i * 0.289)
          contact('lug', location(clamp), form.localToWorld(new V(0, 0.028, 0.158)), info)
      }
    }
    for (let n = 0; n < 100; n++) {
      pose('cook', (0.19 + n * 0.0062) * 7, 'gnocchi')
      for (const hand of actors[0].rig.hands) {
        const palm = hand.palm()
        const grip = drawer.worldToLocal(palm.clone())
        assert.ok(Math.abs(grip.x) < 0.4)
        contact('oven', palm, drawer.localToWorld(new V(grip.x, 0.783, 0.566)), context)
      }
    }
    for (let n = 0; n <= 100; n++)
      for (const returning of [false, true]) {
        const time = 2.23 + 0.04 * n
        pose('bake', returning ? 15 - time : time, 'gnocchi')
        const { x, y, z, reach, opened } = transfer(time)
        const tray = scene.getObjectByName('Backblech')
        contact('tray', location(tray), new V(x, y, z), context)
        assert.ok(Math.abs(drawer.position.z - opened) < 1e-8)
        if (reach > 0.001) {
          for (const [j, hand] of actors[0].rig.hands.entries()) {
            const holder = scene.getObjectByName('Blechheber-' + j)
            assert.ok(holder.visible)
            const grip = scene.getObjectByName('Blechgriff-' + j)
            contact('carrying', hand.palm(), location(grip), context)
            const slide = holder.children.find((o) => o.isGroup && o.position.y > 0 && o !== grip)
            assert.ok(slide.scale.y < 1.15 && slide.scale.y > 0.02)
            if (reach === 1) {
              const start = location(slide),
                end = location(grip)
              const face = 5.697 - opened - 0.497
              const ratio = (start.x - face) / (start.x - end.x)
              if (ratio >= 0 && ratio <= 1)
                assert.ok(start.lerp(end, ratio).y > 0.822, context + ' ' + time)
            }
          }
        }
      }
    for (const recipe of [undefined, 'pancakes', 'rice', 'gnocchi', 'crumble']) {
      for (let n = 0; n <= 90; n++) {
        const t = 0.18 + 0.005 * n
        pose('portion', t * duration({ key: 'portion' }), recipe)
        for (const { i, rig } of actors) {
          const handle = scene.getObjectByName('Portioniergriff-' + i)
          const held = t - i * 0.044
          if (held < 0.18 || held > 0.587) continue
          assert.ok(handle.visible)
          contact(
            'portion',
            handle.localToWorld(new V(0, 0.398, 0)),
            rig.hands[1 - i].palm(),
            context + ' ' + i + ' ' + recipe + ' ' + t,
          )
        }
      }
    }
    for (let n = 0; n <= 48; n++) {
      const t = 0.76 + 0.005 * n
      pose('portion', t * duration({ key: 'portion' }), 'gnocchi')
      for (const { i, rig } of actors)
        for (const [j, hand] of rig.hands.entries()) {
          const grip = scene.getObjectByName('Anrichtegriff-' + i + '-' + j)
          assert.ok(grip.visible)
          contact('raising', location(grip), hand.palm(), context + ' ' + i + ' ' + j + ' ' + t)
        }
    }
    for (const recipe of [undefined, 'pancakes', 'raspberry', 'gnocchi']) {
      for (const { i, rig } of actors) {
        const side = i ? -1 : 1
        const fork = ['pancakes', 'gnocchi'].includes(recipe)
        const name = (fork ? 'Essgabel-' : 'Esslöffel-') + i
        const bite = 'Bissen-' + i
        const at = (t) => pose('dine', (0.28 + i * 0.019 + 0.138 * t) * 7, recipe)
        for (let n = 0; n < 3; n++) {
          at(n + 0.01)
          assert.ok(!scene.getObjectByName(bite).visible)
          const y = fork ? 0.024 : recipe ? 0.148 : 0.106
          const offset = fork ? (recipe === 'pancakes' ? 0.117 : 0.06) : recipe ? 0.025 : 0.042
          const expected = new V(
            0.183 + 0.037 * side,
            surface +
              y -
              (0.003 * n) / 3 +
              offset * (1 - ((recipe === 'raspberry' ? 0.04 : 0.18) * n) / 3),
            (i ? 6.15 : 5.53) - 0.034 * side,
          )
          contact('plate', utensil(name, i, 0.187), expected, context + ' ' + recipe)
          at(n + 0.25)
          const piece = scene.getObjectByName(bite)
          assert.ok(piece.visible)
          const first = location(piece)
          at(n + 0.25)
          assert.ok(first.distanceTo(location(piece)) < 1e-7)
          at(n + 0.455)
          const lip = location(rig.smile)
          contact(
            'mouth',
            utensil(name, i, 0.187),
            lip.clone().addScaledVector(rig.head.getWorldDirection(new V()), 0.048),
            context,
          )
          assert.ok(piece.visible && rig.smile.scale.y > 2)
          assert.ok(location(piece).distanceTo(lip) < 0.071)
          at(n + 0.71)
          assert.ok(!piece.visible)
          assert.equal(rig.smile.scale.y, 1)
        }
        pose('dine', 5.9, recipe, true)
        assert.ok(!scene.getObjectByName(bite).visible)
        assert.ok(!scene.getObjectByName(name).visible)
      }
    }
    for (const { rig } of actors) rig.dispose()
    scene.clear()
  }
  // The head and shoulder positions vary independently. Exercise all
  // combinations of the central and extreme editor values on each rig.
  const appliance = refrigerator(group(scene, 2.74, 0, 3.339), style === 'zuhause', 0x444444)
  for (const [height, legs, build, shoulder] of combinations(4)) {
    const context = [style, height, legs, build, shoulder].join(' ')
    for (const [i, p] of game.avatars.entries()) {
      const rig = avatar({ ...p, height, legs, shoulder, build }, style)
      const { at } = activity('snackPrep', i)
      const snack = i ? 'bread' : 'fruit'
      const originals = rig.hands.map((h) => h.reach)
      // Compare the true palm joint with the requested world point. During
      // the approach and release the arms are intentionally interpolated.
      for (const [side, h] of rig.hands.entries()) {
        h.reach = (target, weight) => {
          originals[side](target, weight)
          if (weight === 1) contact('fridge', h.palm(), target, context)
        }
      }
      for (let n = 0; n <= 420; n++) {
        const progress = n / 420
        rig.root.position.set(at[0], 0, at[1])
        prepareSnack(rig, { key: 'snackPrep', snack, progress }, appliance)
        const m = rig.dimensions
        for (const side of ['negative', 'positive']) {
          const ankle = location(rig.root.getObjectByName('ankle-' + side))
          const gap = ankle.y - m.ankle - rig.root.position.y
          assert.ok(gap >= -1e-5 && gap < 0.1, context + ' foot gap ' + gap)
        }
        if (n === 56) {
          const handle = appliance.grip()
          const hand = rig.hands[1].palm()
          assert.ok(Math.hypot(hand.x - handle.x, hand.z - handle.z) < 1e-5)
          assert.ok(hand.y >= 1.2 && hand.y <= 1.78)
        }
      }
      const tray = location(rig.snack.dish)
      const held = rig.hands.map((h) => h.palm())
      for (const [side, h] of rig.hands.entries()) h.reach = originals[side]
      rig.pose(0, 0, 0)
      snackPose(rig, { key: 'eat', snack, carrying: true })
      contact('snackCarry', location(rig.snack.dish), tray, context)
      for (const [side, h] of rig.hands.entries())
        contact('snackCarry', h.palm(), held[side], context)
      snackPose(rig)
      rig.dispose()
    }
  }
  scene.clear()
}
console.log(
  counts,
  'Tool, food and joint contacts. Max deviation (m)',
  Math.max(...Object.values(worst)),
)
