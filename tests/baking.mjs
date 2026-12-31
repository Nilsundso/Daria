import test from 'node:test'
import assert from 'node:assert/strict'
import { baking, bakingPose } from '../wohnung/welten/baking.js'
import { ovenClear } from '../wohnung/welten/plan.js'
import { captureAgenda } from '../wohnung/welten/orders.js'
import { routine, restoreAgenda } from '../wohnung/welten/routine.js'
import { fresh, parse } from '../wohnung/welten/save.js'

const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, x + ' ≠ ' + y)
test('Backwagen, Griff und beide Füße bleiben bei Vor- und Rücklauf synchron', () => {
  const p = [4.6, 0, 5.4, Math.PI / 2]
  for (const [scale, legs] of [
    [0.615, 0.75],
    [0.615, 1.25],
    [1, 1],
    [1.25, 0.75],
    [1.25, 1.25],
  ]) {
    const m = {
      scale,
      width: 0.107 * scale,
      ankle: 0.0785 * scale,
      upper: 0.372 * scale * legs,
      lower: 0.358 * scale * legs,
    }
    for (let n = 0; n <= 420; n++) {
      const t = n / 840
      const { distance, handleX, heat, grip } = baking(t)
      const frame = bakingPose(p, t, m)
      const other = bakingPose(p, 1 - t, m)
      near(distance, baking(1 - t).distance)
      near(handleX + distance, 5.131)
      assert.ok(distance >= 0 && distance <= 0.39)
      if (distance > 0) {
        near(heat, 0)
        near(grip, 1)
        near(handleX - frame.x, 0.485 * scale)
      }
      near(frame.x, other.x)
      near(frame.height, other.height)
      near(Math.min(...frame.feet.map((f) => f.y)), m.ankle)
      for (const [i, foot] of frame.feet.entries()) {
        near(foot.x, other.feet[i].x)
        near(foot.y, other.feet[i].y)
        const d = Math.hypot(
          frame.height - foot.y,
          frame.x - foot.x,
          frame.z + (i ? -1 : 1) * m.width - foot.z,
        )
        assert.ok(d <= m.upper + m.lower + 1e-7)
        assert.ok(d > Math.abs(m.upper - m.lower))
      }
    }
  }
})

function reload(progress, items = []) {
  const data = fresh()
  const room = data.worlds.traum
  room.positions = [
    [4.6, 0, 5.4, Math.PI / 2],
    [3.8, 0, 4.4, Math.PI],
  ]
  room.furniture = items
  room.agenda = [0, 1].map(() => [
    { key: 'cook', together: true, recipe: 'gnocchi', elapsed: 7 * progress },
  ])
  const actors = room.positions.map((p, i) => ({ i, p: [...p] }))
  const restored = parse(JSON.stringify(data)).worlds.traum
  restoreAgenda(actors, restored)
  assert.deepEqual(captureAgenda(actors), room.agenda)
  return { data, room, actors }
}
test('Abbruch bei ausgefahrenem Backwagen bleibt auch nach erneutem Laden wirksam', () => {
  for (const t of [0.125, 0.244, 0.315, 0.38, 0.5, 0.71, 0.83]) {
    const { actors, data, room } = reload(t)
    const flow = routine(actors, () => [])
    const before = baking(t)
    flow.cancel(actors[1].queue[0])
    room.agenda = captureAgenda(actors)
    const restored = parse(JSON.stringify(data)).worlds.traum
    restoreAgenda(actors, restored)
    for (const a of actors) {
      const q = a.queue[0]
      near(baking(q.progress).distance, before.distance)
      assert.ok(q.cancelled)
    }
    const next = routine(actors, () => [], { moment: () => assert.fail('Abbruch gutgeschrieben') })
    next.advance(3.6)
    assert.ok(actors.every((a) => !a.queue.length))
  }
})

test('Verbauter Altbestand behält Rezept und Einrichtung und verwendet den bisherigen Kochplatz', () => {
  const item = { kind: 5, x: 3.98, z: 5.3, rot: 0, tint: '#334455' }
  assert.equal(ovenClear([item]), false)
  const { actors, room } = reload(0.3, [item])
  assert.equal(actors[0].queue[0].hob, true)
  assert.equal(actors[1].queue[0].hob, undefined)
  assert.deepEqual(room.furniture, [item])
  assert.equal(reload(0.3).actors[0].queue[0].hob, undefined)
})
