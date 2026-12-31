import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, parse } from '../wohnung/welten/save.js'
import { snacks, captureAgenda } from '../wohnung/welten/orders.js'
import { restoreAgenda } from '../wohnung/welten/routine.js'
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
