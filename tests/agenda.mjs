import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, parse, prefix, storage } from '../wohnung/welten/save.js'
import { routine, restoreAgenda } from '../wohnung/welten/routine.js'
import { captureAgenda } from '../wohnung/welten/orders.js'
import { activity } from '../wohnung/welten/plan.js'

function people(room) {
  return room.positions.map((p, i) => ({ i, p: [...p], queue: [] }))
}
function roundtrip(save, actors) {
  const local = save.worlds.traum
  local.positions = actors.map((a) => [...a.p])
  local.agenda = captureAgenda(actors)
  const data = parse(JSON.stringify(save)).worlds.traum
  const restored = people(data)
  restoreAgenda(restored, data)
  return restored
}
const shared = (key, extra = {}) => ({ key, together: true, ...extra })

test('Nur in Traumleben kann jeweils eine Figur im Lesesessel sitzen', () => {
  const data = fresh()
  const waiting = { key: 'nook' }
  const reading = { key: 'nook', elapsed: 3 }
  data.worlds.traum.agenda = [[reading], [waiting]]
  assert.doesNotThrow(() => parse(JSON.stringify(data)))
  data.worlds.traum.agenda[1] = [reading]
  assert.throws(() => parse(JSON.stringify(data)))
  delete data.worlds.traum.agenda
  data.worlds.zuhause.agenda = [[waiting], []]
  assert.throws(() => parse(JSON.stringify(data)))
})

test('Alte Spielstände und inaktive Wohnwelten brauchen keine Warteschlangen', () => {
  const data = fresh()
  const original = JSON.stringify(data)
  assert.equal(captureAgenda(people(data.worlds.traum)), undefined)
  assert.equal(JSON.stringify(parse(original)), original)
  data.worlds.traum.agenda = [[{ key: 'wave' }], []]
  const copy = parse(JSON.stringify(data))
  assert.equal(copy.worlds.block.agenda, undefined)
  assert.equal(copy.worlds.zuhause.agenda, undefined)
})

test('Nur zusammengehörige Aufträge mit übereinstimmenden Uhren dürfen geladen werden', () => {
  const q = shared('hold', { elapsed: 1.75 })
  for (const bad of [
    null,
    [],
    [[q], []],
    [[q], [shared('cook', { elapsed: 1.75 })]],
    [[q], [shared('hold', { elapsed: 2 })]],
    [[q], [{ ...q, stopping: true }]],
    [
      [shared('cook'), shared('dance')],
      [shared('dance'), shared('cook')],
    ],
    [[{ key: 'hold' }], []],
    [[{ key: 'go', goal: [2] }], []],
    [[{ key: 'go', goal: [2, 1], elapsed: 1 }], []],
    [[{ key: 'pet', animal: 'other' }], []],
    [[{ key: 'wave', elapsed: 7 }], []],
    [[{ key: 'play', seat: 0 }], []],
    [[{ key: 'sit', finish: [42, 42, 42, 0] }], []],
    [[{ key: 'wave' }, { key: 'read', elapsed: 3 }], []],
    [[{ key: 'constructor' }], []],
    [Array(9).fill({ key: 'wave' }), []],
  ]) {
    const data = fresh()
    data.worlds.traum.agenda = bad
    assert.throws(() => parse(JSON.stringify(data)), JSON.stringify(bad))
  }
  for (const id of ['block', 'zuhause']) {
    const data = fresh()
    data.worlds[id].agenda = [[q], [q]]
    assert.throws(() => parse(JSON.stringify(data)))
  }
})

test('Verschobenes Sofa, Hocker, Nilpferd und Gehziel aus Absichten neu aufbauen', () => {
  const data = fresh()
  const room = data.worlds.traum
  room.furniture = [{ kind: 1, x: 0, z: 2, rot: 3, tint: '#334455' }]
  room.layout = [{ kind: 12, x: -2.75, z: 9.25, rot: 0 }]
  room.agenda = [
    [{ key: 'read', seat: 0, elapsed: 1.25 }, shared('hug'), { key: 'go', goal: [0.34, 2.4] }],
    [shared('hug'), { key: 'pet', animal: 'hippo' }],
  ]
  const actors = people(room)
  assert.equal(restoreAgenda(actors, parse(JSON.stringify(data)).worlds.traum), 1)
  const [a, b] = actors
  assert.equal(a.status, 'active')
  assert.equal(b.status, 'wait')
  assert.equal(a.queue[0].progress, 1.25 / 7)
  assert.equal(a.queue[0].finish[3], Math.PI * 1.5)
  assert.deepEqual(a.queue[1].finish, activity('hug', 0, null, room.layout).finish)
  assert.deepEqual(b.queue[1].at, activity('pet', 1, 'hippo').at)
  assert.deepEqual(a.queue[2].at, [0.34, 2.4, 0])
  assert.deepEqual(captureAgenda(actors), room.agenda)
})

test('Ein angefangener Weg und ein abgebrochener Tanz bleiben nach dem Laden konsistent', () => {
  const data = fresh()
  let actors = people(data.worlds.traum)
  const events = []
  const run = () => routine(actors, () => [], { moment: (q) => events.push(q.key) })
  for (const a of actors)
    for (const key of ['dance', 'cook'])
      a.queue.push({ ...activity(key, a.i), sync: key === 'dance' ? 22 : 23 })
  const first = run()
  first.advance(0.39)
  const starts = actors.map((a) => [...a.p])
  actors = roundtrip(data, actors)
  assert.deepEqual(
    actors.map((a) => a.p),
    starts,
  )
  assert.equal(actors[1].queue[1].sync, 2)
  const next = run()
  next.advance(5)
  assert.ok(actors.every((a) => a.queue[0].started))
  next.cancel(actors[1].queue[0])
  actors = roundtrip(data, actors)
  assert.deepEqual(
    actors.map((a) => a.status),
    ['stop', 'stop'],
  )
  run().advance(28)
  assert.deepEqual(events, ['cook'])
  assert.equal(captureAgenda(actors), undefined)
})

test('Bei einer unvollständigen Paaraktion im Autosave lädt die vorherige Kopie', () => {
  const copy = fresh(),
    bad = structuredClone(copy)
  copy.worlds.traum.agenda = [[shared('hold')], [shared('hold')]]
  bad.worlds.traum.agenda = [[shared('cook')], []]
  const disk = storage(() => ({
    getItem: (key) => JSON.stringify(key === prefix + 'auto' ? bad : copy),
  }))
  assert.deepEqual(disk.load(), copy)
  assert.equal(disk.problem, true)
})

test('Ein Abendessen lässt sich genau einmal für zwei reservieren und neu laden', () => {
  const data = fresh(),
    room = data.worlds.traum
  const eat = shared('dine', { elapsed: 3.75 })
  room.agenda = [[eat], [eat]]
  for (const n of [undefined, 0, -1, 0.5, 100000, '1']) {
    room.dinners = n
    assert.throws(() => parse(JSON.stringify(data)))
  }
  room.dinners = 1
  const actors = people(room)
  assert.equal(restoreAgenda(actors, parse(JSON.stringify(data)).worlds.traum), 1)
  assert.ok(actors.every((a) => a.queue[0].progress === 3.75 / 7))
  const count = []
  routine(actors, () => [], { moment: (q) => count.push(q.key) }).advance(4)
  assert.deepEqual(count, ['dine'])
  room.agenda.forEach((queue) => queue.push(shared('dine')))
  assert.throws(() => parse(JSON.stringify(data)))
  room.dinners = 2
  assert.ok(parse(JSON.stringify(data)))
  data.worlds.block.dinners = 1
  assert.throws(() => parse(JSON.stringify(data)))
})
