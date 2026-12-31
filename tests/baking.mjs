import test from 'node:test'
import assert from 'node:assert/strict'
import {
  baking,
  bakingPose,
  loadDish,
  sheet,
  transfer,
  bakeDuration,
  fullBake,
  ovenTime,
} from '../wohnung/welten/baking.js'
import { ovenClear } from '../wohnung/welten/plan.js'
import { captureAgenda, duration } from '../wohnung/welten/orders.js'
import { routine, restoreAgenda } from '../wohnung/welten/routine.js'
import { fresh, parse } from '../wohnung/welten/save.js'

const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, x + ' ≠ ' + y)
test('Beide Formen überqueren nacheinander den Blechrand und stehen ganz auf dem Backpapier', () => {
  for (const i of [0, 1]) {
    const side = i ? -1 : 1
    let prev = loadDish(i, 0)
    near(prev.y, 1.135)
    for (let n = 1; n <= 1040; n++) {
      const t = n / 1040
      const dish = loadDish(i, t)
      const { x, y, z, hold } = dish
      assert.ok(Math.hypot(x - prev.x, y - prev.y, z - prev.z) < 0.005)
      assert.ok(z * side <= prev.z * side + 1e-9)
      const distance = Math.abs(z - sheet.z)
      if (Math.abs(distance - 0.382) < 0.167) assert.ok(y > sheet.y + 0.043)
      if (y > sheet.y + sheet.deck) {
        near(hold, 1)
        const other = loadDish(1 - i, t)
        near(other.y, i ? sheet.y + sheet.deck : 1.135)
      }
      if (distance < 0.324) assert.ok(y >= sheet.y + sheet.deck - 1e-8)
      prev = dish
    }
    near(prev.y, sheet.y + sheet.deck)
    near(prev.x, sheet.x)
    near(prev.z, sheet.z + side * sheet.offset)
    near(prev.hold, 0)
  }
})

test('Nur ein gemeinsames Ofenrezept mit identischer Zeit kann ein Blech belegen', () => {
  const data = fresh()
  const room = data.worlds.traum
  const item = { key: 'prepare', recipe: 'gnocchi', together: true, elapsed: 1.81 }
  const read = (a, b = a) => {
    room.agenda = [[a], [b]]
    return parse(JSON.stringify(data))
  }
  for (const recipe of ['gnocchi', 'crumble', 'flatbread', 'sweetPotato']) {
    assert.doesNotThrow(() => read({ ...item, recipe }))
  }
  for (const patch of [
    { recipe: 'pancakes' },
    { recipe: undefined },
    { together: undefined },
    { elapsed: duration(item) },
    { seat: 0 },
    { animal: 'hippo' },
  ]) {
    assert.throws(() => read({ ...item, ...patch }))
  }
  for (const patch of [
    { recipe: 'flatbread' },
    { elapsed: 2 },
    { key: 'cook' },
    { stopping: true },
  ]) {
    assert.throws(() => read(item, { ...item, ...patch }))
  }
})

test('Abbruch beim Belegen bewegt beide Formen zurück und erhält den nächsten Auftrag', () => {
  for (const time of [0.09, 1.75, 2.54, 3.28, 4.89]) {
    const { actors, data, room } = reload(0.1)
    room.agenda = [0, 1].map(() => [
      { key: 'prepare', recipe: 'gnocchi', together: true, elapsed: time },
      { key: 'dance', together: true },
    ])
    restoreAgenda(actors, room)
    const flow = routine(actors, () => [])
    const pose = () => loadDish(1, actors[1].queue[0].progress)
    const before = pose()
    flow.cancel(actors[1].queue[0])
    assert.deepEqual(pose(), before)
    flow.advance(0.03)
    const stopped = pose()
    room.agenda = captureAgenda(actors)
    assert.equal(room.agenda[1][0].stopping, true)
    const restored = parse(JSON.stringify(data)).worlds.traum
    restoreAgenda(actors, restored)
    assert.deepEqual(pose(), stopped)
    const events = []
    const resuming = routine(actors, () => [], {
      moment: (q) => events.push(q.key),
      followUp: (q) => assert.notEqual(q.key, 'prepare'),
    })
    resuming.advance(3)
    assert.ok(actors.every((a) => a.queue.length === 1 && a.queue[0].key === 'dance'))
    assert.deepEqual(events, [])
    resuming.advance(16)
    assert.deepEqual(events, ['dance'])
  }
})

test('Das Blech passiert Griff, Glas, Arbeitsplatte und Regler und liegt vor dem Heizen auf dem Rost', () => {
  let prev = transfer(0)
  near(prev.x, sheet.x)
  near(prev.y, sheet.y)
  for (let k = 1; k <= 2200; k++) {
    const frame = transfer(k / 200)
    const { x, y, z, opened, heat, lower, across, reach } = frame
    near(z, sheet.z)
    assert.ok(opened >= 0 && opened <= 0.64)
    assert.ok(Math.hypot(x - prev.x, y - prev.y) < 0.012)
    if (across > 0 && across < 1) {
      assert.equal(reach, 1)
      assert.ok(y - 0.018 > 1.13)
    }
    if (lower > 0 && lower < 1) {
      near(opened, 0.64)
      assert.equal(reach, 1)
      assert.ok(x - 0.192 > 5.697 - opened - 0.4635)
      assert.ok(x + 0.192 < 5.697 - 0.55 - 0.067)
    }
    if (lower === 1) {
      near(x, 5.697 - opened - 0.21)
      near(y - 0.018, 0.494)
    }
    if (heat > 0) {
      near(opened, 0)
      near(reach, 0)
      near(lower, 1)
    }
    prev = frame
  }
})

test('Ein Abbruch während der Übergabe schließt den Ofen ohne Gutschrift, auch beim Laden', () => {
  for (const time of [0.2, 2.23, 3.8, 4.23, 4.91, 5.98, 6.23, 6.78, 7.5, 8.17, 10.8]) {
    const { actors, data, room } = reload(0.1)
    room.agenda = [0, 1].map(() => [
      { key: 'bake', recipe: 'gnocchi', together: true, elapsed: time },
    ])
    restoreAgenda(actors, room)
    const flow = routine(actors, () => [])
    const before = transfer(time)
    flow.cancel(actors[0].queue[0])
    room.agenda = captureAgenda(actors)
    restoreAgenda(actors, parse(JSON.stringify(data)).worlds.traum)
    for (const a of actors) {
      const { elapsed, progress, cancelled } = a.queue[0]
      assert.ok(cancelled)
      near(progress, elapsed / bakeDuration)
      const frame = transfer(elapsed)
      for (const key of ['x', 'y', 'opened', 'reach', 'heat']) near(frame[key], before[key])
    }
    const resumed = routine(actors, () => [], {
      followUp: () => assert.fail('Weitergekocht'),
      moment: () => assert.fail('Gutschrift'),
    })
    resumed.advance(4)
    assert.ok(actors.every((a) => a.queue.length === 0))
  }
})

test('Das heiße Blech kehrt auf demselben Weg zurück. Alte Backaufträge behalten ihre Zeit.', () => {
  const { room, data } = reload(0)
  const order = { key: 'bake', together: true, recipe: 'gnocchi', elapsed: 9.33 }
  const full = { ...order, unload: true }
  assert.equal(duration(order), 11)
  assert.equal(duration(full), 15)
  assert.equal(ovenTime(order), 9.33)
  for (let n = 0; n <= 1500; n++) {
    const time = n / 200
    const first = transfer(ovenTime({ ...full, elapsed: time }))
    const last = transfer(ovenTime({ ...full, elapsed: fullBake - time }))
    for (const key of ['opened', 'x', 'y', 'reach', 'heat', 'grip']) near(first[key], last[key])
  }
  for (const [a, b] of [
    [order, full],
    [{ ...full, key: 'prepare', elapsed: 1 }],
    [{ ...order, unload: false }],
    [{ ...full, elapsed: 15 }],
    [{ ...order, elapsed: 11 }],
  ]) {
    room.agenda = [[a], [b || a]]
    assert.throws(() => parse(JSON.stringify(data)))
  }
})

test('Abbruch vor oder nach dem Heizen ändert die aktuelle Pose nicht', () => {
  for (const time of [0.04, 3.8, 5.9, 7.19, 7.5, 8.96, 9.93, 10.33, 12.76, 14.95]) {
    const { actors, data, room } = reload(0)
    room.agenda = [0, 1].map(() => [
      { key: 'bake', recipe: 'crumble', unload: true, together: true, elapsed: time },
    ])
    restoreAgenda(actors, room)
    const actions = routine(actors, () => [])
    actions.cancel(actors[1].queue[0])
    room.agenda = captureAgenda(actors)
    restoreAgenda(actors, parse(JSON.stringify(data)).worlds.traum)
    for (const a of actors) {
      const current = a.queue[0]
      assert.equal(current.elapsed, time)
      assert.ok(current.cancelled && current.unload)
      near(current.progress, time / fullBake)
    }
    const flow = routine(actors, () => [], {
      followUp: () => assert.fail('Weitergekocht'),
      moment: () => assert.fail('Gutschrift'),
    })
    flow.advance(4)
    assert.ok(actors.every((a) => a.queue.length === 0))
  }
})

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
