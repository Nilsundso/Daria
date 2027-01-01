import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  activity,
  placementCheck,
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
    for (const key of 'sit read nook hug hold sleep eat cook dine dance pet water wash brush wc play wave drink hippo'.split(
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
test('Passende Möbel dürfen weder Türen noch Aktionsplätze versperren', () => {
  const post = (kind, x, z) => ({ kind, x, z, rot: 0 })
  for (const [f, text] of [
    [post(9, 1, 0.5), /Wohnzimmer/],
    [post(1, 0.95, -6.5), /Bad/],
    [post(5, -3.25, -3.9), /Bett/],
    [post(5, 1.4, -9.2), /Waschbecken/],
    [post(5, -1.42, 5.1), /Esstisch/],
    [post(5, 3.98, 5.3), /Backofen/],
  ]) {
    assert.ok(fits(f, []))
    assert.match(placementCheck([], f.kind)(f), text)
  }
  assert.equal(placementCheck([], 11)(post(11, 1, 0.5)), '')
  const lamp = post(5, -3.4, 5.7)
  assert.match(placementCheck([], 5, 'traum')(lamp), /Lesesessel/)
  assert.equal(placementCheck([], 5, 'zuhause')(lamp), '')
  const chair = placementCheck([], 0)
  for (let rot = 0; rot < 4; rot++) assert.equal(chair({ ...post(0, 0, 2), rot }), '')
})
test('Eingeschlossene Figuren und Sitzmöbel erkennen, den Durchgang durch einen Türbogen zulassen', () => {
  const wall = (x, z, rot = 0) => ({ kind: 9, x, z, rot })
  const person = [[0, 0, 3.3]]
  const objects = [wall(0, 2.3), wall(0, 4.3), wall(-1.1, 3.3, 1)]
  const last = wall(1.1, 3.3, 1)
  const door = { ...last, kind: 11 }
  const log = history(objects)
  assert.ok(fits(last, objects, person))
  assert.match(placementCheck(objects, 9)(last, person), /eingeschlossen/)
  assert.equal(placementCheck(objects, 11)(door, person), '')
  const stool = { kind: 1, x: 0, z: 3.3, rot: 0 }
  assert.match(placementCheck([...objects, stool], 9)(last), /Hocker/)
  assert.equal(placementCheck([...objects, stool], 11)(door), '')
  log.change(objects.concat(door))
  assert.match(placementCheck(log.undo(), 9)(last, person), /eingeschlossen/)
  assert.ok(route([0, 3.3], [1, 0], log.redo()))
})
test('Vorschau berücksichtigt neue Zugänge zu den drei beweglichen Bestandsmöbeln', () => {
  const items = []
  for (const f of [
    { kind: 12, x: -2.75, z: 9.25, rot: 0 },
    { kind: 14, x: -2.75, z: -2, rot: 2 },
    { kind: 13, x: -4, z: 2.25, rot: 0 },
  ]) {
    assert.equal(placementCheck(items, f.kind)(f), '')
    items.push(f)
  }
  const sofa = activity('sit', 0, null, items)
  const lamp = { kind: 5, x: sofa.at[0], z: sofa.at[1], rot: 0 }
  assert.ok(fits(lamp, items))
  const validate = placementCheck(items, 5)
  assert.match(validate(lamp), /Terrasse/)
  // At z=8.25 the terrace threshold is clear but the seat approach isn't.
  lamp.z = 8.25
  assert.ok(fits(lamp, items))
  assert.match(validate(lamp), /Wohnsofa/)
})
