import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, parse } from '../wohnung/welten/save.js'
import { captureAgenda, duration } from '../wohnung/welten/orders.js'
import { restoreAgenda, routine } from '../wohnung/welten/routine.js'
import { bedPose } from '../wohnung/welten/bed.js'
import { activity } from '../wohnung/welten/plan.js'

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' ≠ ' + b)
const activities = ['sleep', 'rest', 'bedRead', 'cuddle']
const layouts = [[], ...[0, 1, 2, 3].map((rot) => [{ kind: 14, x: -2.75, z: -2, rot }])]
const dims = { scale: 1, upper: 0.427, lower: 0.411, ankle: 0.0745, width: 0.107 }
test('Doppelbett in vier Drehungen und am Startplatz – Beine vor der Bettkante anheben', () => {
  for (const layout of layouts) {
    for (const i of [0, 1]) {
      const { at: [x, z], finish } = activity('sleep', i, null, layout)
      const p = [x, 0, z, -1.02]
      const f = Math.sin(finish[3]), g = Math.cos(finish[3])
      for (const scale of [0.75, 1, 1.25]) {
        const m = Object.fromEntries(Object.entries(dims).map(([k, v]) => [k, v * scale]))
        const frame = (t) => bedPose(p, finish, t, m, i ? -1 : 1)
        const along = (o) => (o.x - finish[0]) * f + (o.z - finish[2]) * g
        let last = frame(0)
        near(last.height, m.upper + m.lower + m.ankle)
        near(last.x, x)
        near(last.z, z)
        for (let n = 1; n <= 350; n++) {
          const t = n / 700
          const v = frame(t)
          const back = frame(1 - t)
          for (const k of ['x', 'z', 'height', 'yaw', 'cover', 'weight']) near(v[k], back[k])
          assert.ok(Math.hypot(v.x - last.x, v.z - last.z, v.height - last.height) < 0.068)
          if (t <= 0.082) near(Math.min(...v.feet.map((o) => o.y)), m.ankle)
          if (along(v) < 1.8) assert.ok(v.height > 1.3, 'Becken über dem Fußende')
          for (const foot of v.feet) {
            assert.ok(foot.y >= m.ankle - 1e-8)
            if (along(foot) < 1.8) assert.ok(foot.y > 1.29, 'Fuß über der Decke')
          }
          last = v
        }
        near(last.x, finish[0])
        near(last.z, finish[2])
        near(last.cover, 1)
        near(last.weight, 1)
      }
    }
  }
})

test('Lesen, Entspannen, Schlafen und gemeinsames Kuscheln überstehen einen Spielstandwechsel', () => {
  for (const layout of layouts) {
    for (const key of activities) {
      const data = fresh()
      const room = data.worlds.traum
      room.layout = layout
      room.agenda = [0, 1].map(() => [
        { key, elapsed: 5.3, ...(['cuddle', 'sleep'].includes(key) && { together: true }) },
      ])
      const actors = room.positions.map((p, i) => ({ p, i }))
      restoreAgenda(actors, parse(JSON.stringify(data)).worlds.traum)
      assert.deepEqual(captureAgenda(actors), room.agenda)
      for (const a of actors) {
        const q = a.queue[0]
        const goal = activity('sleep', a.i, null, layout)
        assert.deepEqual(q.at, goal.at)
        assert.deepEqual(q.finish, goal.finish)
        const frame = bedPose(a.p, q.finish, 0.5, dims, a.i ? -1 : 1, key)
        assert.equal(frame.cover, Number(key === 'sleep'))
        assert.equal(frame.pillow, Number(key !== 'sleep'))
      }
      if (key === 'cuddle') {
        room.agenda[1] = []
        assert.throws(() => parse(JSON.stringify(data)))
      }
    }
  }
})

test('Abbruch erhält die sichtbare Phase, lässt Folgeaktionen stehen und vergibt keinen Punkt', () => {
  for (const key of activities) {
    for (const part of [0.025, 0.117, 0.159, 0.246, 0.354, 0.49, 0.5, 0.73, 0.93]) {
      const data = fresh()
      const room = data.worlds.traum
      const pair = key === 'sleep' || key === 'cuddle'
      const actors = [0, 1].map((i) => {
        const q = activity(key, i)
        const [x, z] = q.at
        const elapsed = duration(q) * part
        const task = { ...q, elapsed, started: true, progress: part, sync: pair ? 1 : null }
        return { i, p: [x, 0, z, 0], queue: [task, activity('wave', i)] }
      })
      const engine = routine(actors, () => [])
      engine.cancel(actors[0].queue[0])
      if (!pair) engine.cancel(actors[1].queue[0])
      room.positions = actors.map((a) => a.p)
      room.agenda = captureAgenda(actors)
      restoreAgenda(actors, parse(JSON.stringify(data)).worlds.traum)
      for (const { queue: [q] } of actors) {
        assert.ok(q.cancelled)
        near(q.progress, part)
      }
      const next = routine(actors, () => [], { moment: () => assert.fail('Abbruch') })
      next.advance(4.1)
      for (const a of actors) assert.equal(a.queue[0]?.key, 'wave')
    }
  }
})
