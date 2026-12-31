import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activity, placementCheck } from '../wohnung/welten/plan.js'
import {
  portionPose,
  portionPath,
  counter,
  takeDish,
  ladled,
  stance,
} from '../wohnung/welten/portion.js'
import { carrying } from '../wohnung/welten/serving.js'
import { fresh, parse } from '../wohnung/welten/save.js'
import { duration, captureAgenda } from '../wohnung/welten/orders.js'
import { routine, restoreAgenda } from '../wohnung/welten/routine.js'
import { recipeBook } from '../wohnung/ideas.js'

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
test('Zwei getrennte Bahnen vom Herd zum Geschirr, Gießstrahl nur über dem eigenen Gefäß', () => {
  for (const recipe of [undefined, ...Object.keys(recipeBook)]) {
    for (let n = 0; n <= 640; n++) {
      const poses = [0, 1].map((i) => portionPath(recipe, i, n / 640))
      assert.ok(poses[0].z - poses[1].z >= 0.2)
      assert.ok(poses[0].fill >= poses[1].fill)
      for (const [i, path] of poses.entries()) {
        const dish = counter(i)
        if (path.stream > 0) {
          assert.ok(ladled(recipe))
          assert.ok(Math.hypot(path.x - dish.x, path.z - dish.z) < 0.02)
          assert.ok(path.y > dish.y + 0.29 && path.grip === 1)
        }
        if (n < 180) assert.equal(path.fill, 0)
        if (n > 440) {
          assert.equal(path.fill, 1)
          assert.equal(path.stream, 0)
          assert.ok(Math.abs(path.z - dish.z) < 1e-8)
        }
      }
    }
  }
})

test('Geschirr hebt vor dem Rückweg ab, bleibt über der Arbeitsplatte und folgt danach der Tragepose', () => {
  for (const mini of [true, false])
    for (const h of [0.75, 1, 1.25])
      for (const legs of [0.75, 1, 1.25]) {
        const scale = h * (mini ? 0.82 : 1)
        const length = (mini ? 0.73 : 0.838) * scale * legs
        const m = {
          scale,
          width: 0.107 * scale,
          ankle: (mini ? 0.0785 : 0.0745) * scale,
          upper: 0.51 * length,
          lower: 0.49 * length,
        }
        for (const i of [0, 1]) {
          const [x, z, yaw] = activity('portion', i).at
          const place = counter(i)
          assert.ok(placementCheck([], 5)({ kind: 5, x, z, rot: 0 }))
          let previous
          for (let n = 0; n <= 640; n++) {
            const t = n / 640
            const frame = portionPose([x, 0, z, yaw], i, t, m)
            const foot = Math.min(...frame.feet.map((f) => f.y))
            assert.ok(Math.abs(foot - m.ankle - frame.lift) < 1e-7)
            if (t >= 0.18 && t < 0.82)
              assert.ok(Math.hypot(frame.x - stance(i)[0], frame.z - stance(i)[2]) < 1e-8)
            const rig = {
              root: {
                position: { x: frame.x, y: frame.height - length - m.ankle, z: frame.z },
                rotation: { y: frame.yaw },
              },
              dimensions: m,
            }
            const dish = takeDish(rig, i, t)
            if (t < 0.753) assert.ok(distance(place, dish) < 1e-7)
            if (dish.x > 5.075) assert.ok(dish.y >= place.y - 1e-7)
            if (previous) assert.ok(distance(dish, previous) < 0.04)
            if (t === 1) {
              assert.ok(distance(dish, carrying(rig, 0, place)) < 1e-8)
              assert.equal(dish.yaw, frame.yaw)
              assert.equal(dish.weight, 1)
              assert.ok(Math.hypot(frame.x - x, frame.z - z, frame.lift) < 1e-8)
            }
            previous = dish
          }
        }
      }
})

test('Gespeichertes Anrichten setzt zwei gleiche erste Aufträge mit gültigem Rezept und Zeit voraus', () => {
  const data = fresh(),
    room = data.worlds.traum
  const p = { key: 'portion', together: true, recipe: 'dal', elapsed: 2.96 }
  const read = (a, b) => {
    room.agenda = [a, b]
    return parse(JSON.stringify(data))
  }
  assert.doesNotThrow(() => read([p], [p]))
  assert.doesNotThrow(() => read([{ ...p, stopping: true }], [{ ...p, stopping: true }]))
  for (const wrong of [{ recipe: 'leek' }, { elapsed: 2.97 }, { stopping: true }])
    assert.throws(() => read([p], [{ ...p, ...wrong }]))
  for (const bad of [
    { key: 'portion' },
    { ...p, recipe: 'unknown' },
    { ...p, elapsed: duration(p) },
    { ...p, unload: true },
  ])
    assert.throws(() => read([bad], [bad]))
  const late = [{ key: 'wave' }, { key: 'portion', together: true }]
  assert.throws(() => read(late, late))
  assert.throws(() => read([p], []))
})

test('Abbruch beim Schöpfen und Neuladen lassen den gedeckten Tisch und sieben Folgeaktionen unberührt', () => {
  const data = fresh(),
    room = data.worlds.traum
  const actors = [0, 1].map((i) => {
    const [x, z, yaw] = activity('portion', i).at
    return {
      i,
      p: [x, 0, z, yaw],
      queue: [
        { ...activity('portion', i), sync: 1, recipe: 'leek' },
        ...Array.from({ length: 7 }, () => activity('wave', i)),
      ],
    }
  })
  let moments = 0
  const flow = () =>
    routine(actors, () => [], {
      moment() {
        moments++
      },
    })
  room.dinners = 1
  room.dishes = { 0: 'dal' }
  const before = flow()
  before.advance(3.35)
  before.cancel(actors[1].queue[0])
  before.advance(0.08)
  room.positions = actors.map((a) => [...a.p])
  room.agenda = captureAgenda(actors)
  assert.ok(room.agenda.every((q) => q.length === 8 && q[0].stopping && q[0].elapsed < 3.35))
  const copy = parse(JSON.stringify(data)).worlds.traum
  const after = flow()
  restoreAgenda(actors, copy)
  after.advance(1.7)
  assert.ok(actors.every((a) => a.queue.length === 7 && a.queue[0].key === 'wave'))
  assert.equal(moments, 0)
  assert.deepEqual(copy.dishes, { 0: 'dal' })
})
