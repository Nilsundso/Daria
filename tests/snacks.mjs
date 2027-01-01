import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, parse } from '../wohnung/welten/save.js'
import { snacks, captureAgenda } from '../wohnung/welten/orders.js'
import { routine, restoreAgenda } from '../wohnung/welten/routine.js'
import { activity } from '../wohnung/welten/plan.js'

test('Die Snackauswahl bleibt nach dem Laden pro Figur und Sitzplatz erhalten', () => {
  const data = fresh(),
    room = data.worlds.traum
  const queues = [
    [
      { key: 'eat', snack: 'bread', elapsed: 2.49 },
      { key: 'eat', snack: 'fruit' },
    ],
    [{ key: 'eat', snack: 'cucumber', elapsed: 3.74 }, { key: 'eat' }],
  ]
  room.agenda = queues
  const actors = room.positions.map((p, i) => ({ i, p, queue: [] }))
  const sofa = { kind: 12, x: -2.75, z: 9.25, rot: 3 }
  room.layout = [sofa]
  const read = parse(JSON.stringify(data)).worlds.traum
  restoreAgenda(actors, read)
  assert.deepEqual(captureAgenda(actors), queues)
  for (const a of actors)
    assert.deepEqual(a.queue[0].finish, activity('eat', a.i, null, [sofa]).finish)
})

test('Unbekannte Snacknamen und Snacks an anderen Aufgaben werden zurückgewiesen', () => {
  const data = fresh(),
    room = data.worlds.traum
  for (const key of Object.keys(snacks)) {
    room.agenda = [[{ key: 'eat', snack: key }], []]
    assert.doesNotThrow(() => parse(JSON.stringify(data)))
  }
  for (const item of [
    { key: 'snackPrep' },
    { key: 'snackPrep', snack: 'fruit', carrying: true },
    { key: 'snackPrep', snack: 'fruit', elapsed: 4.2 },
    { key: 'snackPrep', snack: 'fruit', together: true },
    { key: 'eat', carrying: true },
    { key: 'eat', snack: 'bread', carrying: 1 },
    { key: 'eat', snack: '__proto__' },
    { key: 'eat', snack: ['fruit'] },
    { key: 'eat', snack: 'dal' },
    { key: 'drink', snack: 'bread' },
    { key: 'eat', snack: 'fruit', recipe: 'dal' },
  ]) {
    room.agenda = [[item], []]
    assert.throws(() => parse(JSON.stringify(data)))
  }
})

test('Ein Arbeitsplatz und nur ein getragener Teller pro Figur', () => {
  const data = fresh(),
    room = data.worlds.traum
  const prep = { key: 'snackPrep', snack: 'bread', elapsed: 0.6 }
  const carrying = { key: 'eat', snack: 'bread', carrying: true }
  for (const queues of [
    [[prep], [prep]],
    [[prep, carrying], []],
    [[], [carrying, carrying]],
  ]) {
    room.agenda = queues
    assert.throws(() => parse(JSON.stringify(data)))
  }
})

test('Beide Figuren teilen sich den Kühlschrank und behalten alle acht Aufträge beim Laden', () => {
  const data = fresh(),
    room = data.worlds.traum
  const variants = ['bread', 'cucumber']
  const actors = room.positions.map((p, i) => ({
    i,
    p: [...p],
    queue: [
      { ...activity('snackPrep', i), snack: variants[i] },
      ...Array.from({ length: 7 }, () => activity('wave', i)),
    ],
  }))
  const started = [[], []]
  const flow = routine(actors, () => [], {
    blocked() {
      assert.fail('Unbegehbarer Weg')
    },
    begin(a, q) {
      started[a.i].push(q.key)
    },
  })
  const saved = new Set()
  for (let n = 0; n < 800; n++) {
    flow.advance(0.05)
    assert.ok(Math.hypot(actors[0].p[0] - actors[1].p[0], actors[0].p[2] - actors[1].p[2]) >= 0.55)
    assert.ok(
      actors.filter((a) => a.queue[0]?.key === 'snackPrep' && a.queue[0].started).length <= 1,
    )
    for (const a of actors) {
      const q = a.queue[0]
      if (!q || q.key === 'wave') continue
      assert.equal(a.queue.length, 8)
      assert.equal(q.snack, variants[a.i])
      if (q.key === 'snackPrep' && !q.started) continue
      const phase = a.i + ' ' + (q.started ? q.key : 'walk')
      if (saved.has(phase)) continue
      saved.add(phase)
      room.agenda = captureAgenda(actors)
      room.positions = actors.map((a) => [...a.p])
      const read = parse(JSON.stringify(data)).worlds.traum
      const copy = read.positions.map((p, i) => ({ i, p, queue: [] }))
      restoreAgenda(copy, read)
      assert.deepEqual(captureAgenda(copy), room.agenda)
    }
  }
  assert.equal(saved.size, 6)
  for (const list of started) assert.deepEqual(list.slice(0, 3), ['snackPrep', 'eat', 'wave'])
})

test('Abbruch gibt den Arbeitsplatz frei und lässt die zweite Bestellung bestehen', () => {
  const room = fresh().worlds.traum
  const actors = room.positions.map((p, i) => ({
    i,
    p,
    queue: [{ ...activity('snackPrep', i), snack: 'bread' }],
  }))
  const flow = routine(actors, () => [], {
    blocked() {
      assert.fail('Kein Weg zum Kühlschrank')
    },
  })
  for (let n = 0; n < 150 && !actors.some((a) => a.queue[0].elapsed > 1); n++) flow.advance(0.1)
  const first = actors.find((a) => a.queue[0].started)
  const second = actors[1 - first.i]
  flow.cancel(first.queue[0])
  flow.advance(0.1)
  assert.ok(captureAgenda(actors)[first.i][0].stopping)
  flow.advance(0.6)
  assert.equal(first.queue.length, 0)
  for (let n = 0; n < 150 && !second.queue[0]?.carrying; n++) flow.advance(0.1)
  assert.ok(second.queue[0]?.carrying && !second.queue[0].started)
  flow.cancel(second.queue[0])
  assert.equal(captureAgenda(actors), undefined)
})
