import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, parse } from '../wohnung/welten/save.js'
import { activity } from '../wohnung/welten/plan.js'
import { captureAgenda, duration, filmLength } from '../wohnung/welten/orders.js'
import { routine, restoreAgenda } from '../wohnung/welten/routine.js'

function screening(time, layout = []) {
  const data = fresh()
  const room = data.worlds.traum
  room.layout = layout
  const actors = [0, 1].map((i) => {
    const action = activity('film', i, null, layout)
    const [x, z, yaw] = action.at
    return { i, p: [x, 0, z, yaw], queue: [{ ...action, sync: 1, started: true, elapsed: time }] }
  })
  room.positions = actors.map((a) => [...a.p])
  room.agenda = captureAgenda(actors)
  return { data, room, actors }
}
test('Filmabend setzt zwei Sitzplätze und identische gespeicherte Zeiten voraus', () => {
  const { data, room } = screening(10)
  const valid = () => parse(JSON.stringify(data))
  assert.doesNotThrow(valid)
  for (const variant of [
    [],
    [{ key: 'film', elapsed: 10 }],
    [{ key: 'film', elapsed: 11, together: true }],
    [{ key: 'film', together: true, elapsed: 10, stopping: true }],
  ]) {
    room.agenda[1] = variant
    assert.throws(valid)
  }
  room.agenda = [0, 1].map(() => [
    { key: 'film', together: true, elapsed: duration({ key: 'film' }) },
  ])
  assert.throws(valid)
  room.agenda = [0, 1].map(() => [{ key: 'film' }])
  assert.throws(valid)
})
test('Beide Plätze folgen der Drehung des Sofas und bleiben beim Laden erhalten', () => {
  for (let rot = 0; rot < 4; rot++) {
    const { data, actors } = screening(6, [{ kind: 12, x: -2.75, z: 9.25, rot }])
    const restored = parse(JSON.stringify(data)).worlds.traum
    restoreAgenda(actors, restored)
    const [a, b] = actors.map((actor) => actor.queue[0].finish)
    assert.ok(Math.abs(Math.hypot(a[0] - b[0], a[2] - b[2]) - 0.8) < 1e-8)
    assert.equal(a[3], b[3])
    assert.ok(Math.abs((a[0] - b[0]) * Math.sin(a[3]) + (a[2] - b[2]) * Math.cos(a[3])) < 1e-7)
    assert.deepEqual(captureAgenda(actors), restored.agenda)
  }
})
test('Abbruch vor, während und nach dem Film entfernt nur den Film und zählt keinen gemeinsamen Moment', () => {
  for (const t of [0.18, 1.9, 2, 4, 10, filmLength + 1.9, filmLength + 3.7]) {
    const { data, room, actors } = screening(t)
    for (const a of actors) a.queue.push({ ...activity('hold', a.i), sync: 2 })
    const engine = routine(actors, () => [])
    engine.cancel(actors[1].queue[0])
    room.agenda = captureAgenda(actors)
    restoreAgenda(actors, parse(JSON.stringify(data)).worlds.traum)
    for (const a of actors) assert.ok(a.queue[0].cancelled)
    const next = routine(actors, () => [], { moment: () => assert.fail('kein gemeinsamer Moment') })
    next.advance(2.01)
    for (const a of actors) assert.equal(a.queue[0].key, 'hold')
  }
})
