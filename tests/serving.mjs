import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activity, placementCheck } from '../wohnung/welten/plan.js'
import { servingPose, setting, carrying } from '../wohnung/welten/serving.js'
import { routine, restoreAgenda } from '../wohnung/welten/routine.js'
import { captureAgenda } from '../wohnung/welten/orders.js'
import { fresh, parse } from '../wohnung/welten/save.js'

test('Stand, Kontakt, Tischhöhe und Rückweg beim Servieren mit beiden Maßstäben', () => {
  for (const surface of [0.963, 1.015]) {
    for (const [h, legs] of [
      [0.75, 0.75],
      [0.75, 1.25],
      [1, 1],
      [1.25, 0.75],
      [1.25, 1.25],
    ]) {
      const mini = surface === 0.963
      const scale = h * (mini ? 0.82 : 1)
      const length = (mini ? 0.73 : 0.838) * legs * scale
      const m = {
        scale,
        width: 0.107 * scale,
        ankle: (mini ? 0.0785 : 0.0745) * scale,
        upper: 0.51 * length,
        lower: 0.49 * length,
      }
      for (let i = 0; i < 2; i++) {
        const [x, z] = activity('serve', i).at
        const place = { x: 0.183, y: surface, z: setting(i) }
        let prior
        for (let n = 0; n <= 360; n++) {
          const t = n / 360,
            p = [x, 0, z, 0]
          const a = servingPose(p, i, t, m, surface)
          const b = servingPose(p, i, 1 - t, m, surface)
          assert.ok(Math.hypot(a.x - b.x, a.z - b.z, a.height - b.height) < 1e-8)
          assert.ok(Math.abs(Math.min(...a.feet.map((f) => f.y)) - m.ankle - a.lift) < 1e-8)
          const rig = {
            root: {
              position: { x: a.x, y: a.height - m.ankle - length, z: a.z },
              rotation: { y: a.yaw },
            },
            dimensions: m,
          }
          const frame = carrying(rig, t, place)
          if (t >= 0.635)
            assert.deepEqual(
              [frame.x, frame.y, frame.z, frame.yaw],
              [place.x, surface, place.z, Math.PI / 2],
            )
          if (t > 0.35 && t < 0.505) assert.ok(frame.y >= surface + 0.11)
          if (frame.x > -0.576) assert.ok(frame.y >= surface - 1e-8)
          if (prior)
            assert.ok(Math.hypot(frame.x - prior.x, frame.y - prior.y, frame.z - prior.z) < 0.06)
          prior = frame
        }
      }
    }
  }
})
test('Servieren belegt nur den aktuellen Platz und kann keinen Vorrat duplizieren', () => {
  const data = fresh(),
    room = data.worlds.traum
  const save = () => parse(JSON.stringify(data)).worlds.traum
  const pending = { key: 'serve', together: true }
  room.agenda = [0, 1].map(() => [pending])
  assert.throws(save)
  room.dinners = 1
  room.dishes = { 0: 'gnocchi' }
  assert.doesNotThrow(save)
  for (const bad of [
    [{ key: 'wave' }, pending],
    [pending, pending],
    [{ key: 'serve' }],
    [{ ...pending, elapsed: 1, stopping: true }],
    [{ ...pending, recipe: 'dal' }],
    [{ ...pending, elapsed: 3.6 }],
  ]) {
    room.agenda = [bad, bad]
    assert.throws(save)
  }
  const actors = [0, 1].map((i) => {
    const [x, z, yaw] = activity('cook', i).at
    return {
      i,
      p: [x, 0, z, yaw],
      queue: [
        { ...activity('cook', i), sync: 1 },
        ...Array.from({ length: 7 }, () => activity('wave', i)),
      ],
    }
  })
  const moments = []
  const flow = routine(actors, () => [], {
    followUp: (q) => (q.key === 'cook' ? [0, 1].map((i) => activity('serve', i)) : null),
    moment: (q) => moments.push(q.key),
  })
  flow.advance(7.5)
  room.positions = actors.map((a) => [...a.p])
  room.agenda = captureAgenda(actors)
  assert.ok(room.agenda.every((q) => q.length === 8 && q[0].key === 'serve'))
  restoreAgenda(actors, save())
  const after = routine(actors, () => [], { moment: (q) => moments.push(q.key) })
  after.advance(12)
  assert.deepEqual(moments, ['serve'])
  assert.equal(save().dinners, 1)
})
test('Einrichten hält beide Servierplätze frei', () => {
  for (const i of [0, 1]) {
    const [x, z] = activity('serve', i).at
    assert.ok(placementCheck([], 5)({ kind: 5, x, z, rot: 0 }))
  }
})
