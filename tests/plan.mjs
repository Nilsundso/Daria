import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  activity,
  route,
  walkable,
  catalog,
  bounds,
  fits,
  history,
  seatAction,
} from '../wohnung/welten/plan.js'

test('Beide Figuren erreichen alle Aktionsplätze einschließlich Bad, Bett und Tiere', () => {
  for (let i = 0; i < 2; i++) {
    for (const key of 'sit read hug sleep eat cook dance pet water wash brush wc play wave drink hippo'.split(
      ' ',
    )) {
      const { at } = activity(key === 'hippo' ? 'pet' : key, i, key)
      const steps = route([-i, 3.55], at)
      assert.ok(steps, key + ' ' + i)
      assert.ok(steps.every(([x, z]) => walkable(x, z)))
      assert.deepEqual(
        steps.at(-1),
        at.slice(0, 2).map((v) => Math.round(v * 5) / 5),
      )
    }
  }
})
test('Umweg um Möbel und Ablehnung blockierter Ziele', () => {
  const desk = { kind: 4, x: 0, z: 2, rot: 0 }
  assert.equal(route([0, 3.6], [0, 2], [desk]), null)
  assert.equal(route([0, 3.6], [37, 2]), null)
  const steps = route([0, 3.6], [0, 1], [desk])
  assert.ok(steps.length >= 3)
  assert.ok(steps.every(([x, z]) => walkable(x, z, [desk])))
})
test('Katalogobjekte, Drehung, freie Tür und Kollision mit Personen', () => {
  for (const [kind, [, w, d]] of catalog.entries()) {
    const item = { kind, x: 0, z: 3, rot: 1 }
    const [, z, x] = bounds(item)
    assert.equal(x, d / 2)
    assert.equal(z, 3 - w / 2)
    assert.ok(!fits(item, [{ ...item }]))
    assert.ok(!fits(item, [], [[0, 0, 3]]))
    assert.ok(!fits({ ...item, z: 18 }, []))
  }
  assert.ok(fits({ kind: 1, x: 0, z: 3, rot: 0 }, []))
  assert.ok(walkable(0, 3, [{ kind: 11, x: 0, z: 3, rot: 0 }]))
})
test('Änderungen sind unabhängig, ein neuer Schritt verwirft Wiederholen', () => {
  const log = history([]),
    a = [{ x: 1 }]
  log.change(a)
  a[0].x = 3
  log.change(a)
  assert.deepEqual(log.undo(), [{ x: 1 }])
  assert.deepEqual(log.redo(), [{ x: 3 }])
  log.undo()
  log.change([])
  assert.deepEqual(log.redo(), [])
})
test('Neue Sitzmöbel bleiben in jeder Drehung benutzbar', () => {
  const chair = { kind: 0, x: 0, z: 2, rot: 0 }
  for (let turn = 0; turn < 4; turn++) {
    chair.rot = turn
    const a = seatAction(chair, 0, 'read', [chair], [0, 3.55])
    assert.ok(a)
    assert.equal(a.finish[3], (turn * Math.PI) / 2)
    assert.ok(walkable(a.at[0], a.at[1], [chair]))
  }
})
test('Sofa und Doppelbett verschieben ihre Laufziele und geben den alten Platz frei', () => {
  const couch = { kind: 12, x: -2.75, z: 9.25, rot: 0 }
  const bed = { kind: 14, x: -2.75, z: -2, rot: 2 }
  const items = [couch, bed]
  for (const f of items) assert.ok(fits(f, items))
  assert.ok(walkable(-2.39, 2.29, items))
  assert.ok(!walkable(couch.x, couch.z, items))
  assert.ok(!walkable(-0.74, -0.91, items))
  for (let i = 0; i < 2; i++)
    for (const type of ['sleep', 'sit']) {
      const q = activity(type, i, null, items)
      const f = type === 'sit' ? couch : bed
      assert.ok(route([-i, 3.55], q.at, items))
      assert.ok(Math.hypot(q.finish[0] - f.x, q.finish[2] - f.z) < 0.95)
    }
})
