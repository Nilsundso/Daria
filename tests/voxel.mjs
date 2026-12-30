import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  landscape,
  move,
  adjacentChunks,
  overlaps,
  ground,
  craft,
  blocks,
} from '../wohnung/welten/voxel.js'
import { parse, fresh } from '../wohnung/welten/save.js'

test('Deterministische Küste mit flachem Startgebiet, Wasser, Strand, Hügeln und Höhlen', () => {
  let cells = new Set(),
    diff = false,
    cave = false
  const world = landscape()
  for (let x = -92; x < 92; x += 3)
    for (let z = -92; z < 92; z += 3) {
      const y = ground(x, z)
      assert.equal(y, ground(x, z, 818))
      if (y !== ground(x, z, 12)) diff = true
      cells.add(world.get(x, y - 1, z))
      if (world.get(x, -2, z) === 11) cells.add(11)
      if (y > 3 && !world.get(x, -3, z)) cave = true
    }
  assert.ok(cave && diff && [4, 5, 11, 20].every((id) => cells.has(id)))
  assert.equal(ground(0, 7), 0)
})
test('Persönliche Gegenstände, geschützter Einstieg und Regal', () => {
  const w = landscape()
  for (const [x, y, z, action] of [
    [6, 2, -2, 'calendar'],
    [-8, 2, -5, 'album'],
    [-9, 1, -7, 'anniversary'],
    [-11, 2, 2, 'tv'],
    [-10, 1, 8, 'music'],
    [5, 0, 6, 'date'],
    [7, 1, 6, 'cooking'],
    [-9, 0, 4, 'games'],
    [1, 1, 0, 'door'],
    [7, 1, 14, 'craft'],
  ])
    assert.equal(w.action(x, y, z), action)
  assert.equal(w.write(-11, 2, 10, 2), false)
  assert.equal(w.write(0, 1, 7, 2), false)
  assert.equal(w.write(80, 46, 7, 2), false)
})
test('Bauen, Abbauen und Rückkehr zum Ausgangsblock im gespeicherten Stand', () => {
  const s = fresh(),
    w = landscape(s.worlds.block.changes)
  for (let i = 1; i < blocks.length; i++) {
    assert.ok(w.write(16, 2, -16, i))
    assert.equal(w.get(16, 2, -16), i)
  }
  const reloaded = landscape(parse(JSON.stringify(s)).worlds.block.changes)
  assert.equal(reloaded.get(16, 2, -16), blocks.length - 1)
  assert.ok(w.write(16, 2, -16, 0))
  assert.deepEqual(s.worlds.block.changes, {})
  assert.ok(w.write(6, 2, -2, 0))
  assert.equal(w.action(6, 2, -2), undefined)
  assert.ok(w.write(6, 2, -2, 20))
  assert.equal(w.action(6, 2, -2), 'calendar')
})
test('Grenzen bei positiven und negativen Chunk-Koordinaten', () => {
  assert.deepEqual([...adjacentChunks(-16, 15)].sort(), ['-1,0', '-1,1', '-2,0'])
  assert.deepEqual([...adjacentChunks(0, 0)].sort(), ['-1,0', '0,-1', '0,0'])
  assert.deepEqual([...adjacentChunks(-2, 4)], ['-1,0'])
})
test('Schwerkraft, Sprung, Yaw, Bewegung, Kollision, Flug und Landung', () => {
  const w = landscape(),
    p = { p: [0, 0, 3.55, 0], v: 0, fly: false, height: 1.88 }
  const tick = (keys, n) => {
    for (let i = 0; i < n; i++) move(w, p, new Set(keys), 1 / 60)
  }
  tick(['Space'], 8)
  assert.ok(p.p[1] > 0.2)
  tick([], 90)
  assert.equal(p.p[1], 0)
  tick(['KeyW'], 90)
  assert.ok(p.p[2] > 0.5 && p.p[2] < 0.76)
  p.p[3] = -Math.PI / 2
  tick(['KeyW'], 17)
  assert.ok(p.p[0] > 0.75)
  assert.ok(overlaps(p.p, [1, 1, 1]))
  assert.ok(!overlaps(p.p, [1, 5, 1]))
  p.fly = true
  tick(['Space'], 40)
  assert.ok(p.p[1] > 4)
  p.fly = false
  tick([], 120)
  assert.equal(p.p[1], 0)
})
test('Werkbank verbraucht nie mehr als den verfügbaren Vorrat', () => {
  const bag = { 13: 1 }
  assert.equal(craft(bag, 0), true)
  assert.equal(craft(bag, 0), false)
  assert.deepEqual(bag, { 13: 0, 1: 4 })
  assert.equal(craft(bag, 3), true)
  assert.equal(bag[24], 1)
})
import { selectable, collectable, solid, fire, transfer } from '../wohnung/welten/blocks.js'
test('Alle Funktionsblöcke lassen sich frei setzen, benutzen, speichern und abbauen', () => {
  const s = fresh(),
    w = landscape(s.worlds.block.changes)
  const actions = [
    'hatch',
    'chest',
    'oven',
    'lamp',
    'sign',
    'calendar',
    'album',
    'music',
    'tv',
    'shelf',
    'countdown',
    'date',
  ]
  assert.equal(blocks.filter((_, idx) => selectable(idx)).length, 35)
  for (const [i, name] of actions.entries()) {
    const pos = [14 + i, 2, 18]
    assert.ok(w.write(...pos, 26 + i))
    assert.equal(w.action(...pos), name)
    const saved = landscape(parse(JSON.stringify(s)).worlds.block.changes)
    assert.equal(saved.action(...pos), name)
    assert.ok(w.write(...pos, 0))
    assert.equal(w.action(...pos), undefined)
  }
  assert.equal(collectable(25), 26)
  assert.equal(collectable(23), 22)
  assert.ok(!solid(25) && solid(26))
  w.write(21, 0, 14, 26)
  assert.ok(w.obstructed(10.75, 0, 7.25))
  w.write(21, 0, 14, 25)
  assert.ok(!w.obstructed(10.75, 0, 7.25))
})
test('Mehrere Zellen wechseln gemeinsam oder gar nicht', () => {
  const changes = {},
    w = landscape(changes)
  assert.equal(
    w.writeAll([
      [9, 0, -4, 22],
      [-11, 1, 11, 22],
    ]),
    false,
  )
  assert.deepEqual(changes, {})
  assert.ok(
    w.writeAll([
      [15, 1, -1, 22],
      [16, 1, -1, 22],
    ]),
  )
  assert.ok(
    w.writeAll([
      [15, 1, -1, 23],
      [16, 1, -1, 23],
    ]),
  )
  assert.equal(w.get(15, 1, -1), 23)
  assert.equal(w.get(16, 1, -1), 23)
  assert.equal(
    w.writeAll([
      [15, 1, -1, 22],
      [16, 1, -1, 999],
    ]),
    false,
  )
  assert.equal(w.get(15, 1, -1), 23)
})
test('Ofen und Truhe verbuchen Holz, Material und Ergebnis ohne Überlauf', () => {
  const bag = { 1: 1, 13: 2, 2: 1, 3: 1, 5: 1 },
    stash = {}
  assert.equal(fire(bag, 8), false)
  for (const id of [0, 1, 2]) assert.ok(fire(bag, id))
  assert.deepEqual(bag, { 1: 0, 13: 0, 2: 0, 3: 0, 5: 0, 6: 1, 12: 1, 15: 1 })
  assert.ok(transfer(bag, stash, 6))
  assert.equal(transfer(bag, stash, 6), false)
  assert.equal(transfer(stash, bag, 6, 0), false)
  assert.equal(stash[6], 1)
  assert.ok(transfer(stash, bag, 6))
  assert.equal(bag[6], 1)
  stash[6] = 9999
  assert.equal(transfer(bag, stash, 6), false)
  assert.equal(bag[6], 1)
  const full = { 1: 1, 5: 1, 6: 9999 }
  assert.equal(fire(full, 0), false)
  assert.deepEqual(full, { 1: 1, 5: 1, 6: 9999 })
})
import { assignSlot } from '../wohnung/welten/blocks.js'
test('Schnellzugriff vertauscht bekannte Plätze und verwirft ungültige Zuordnungen', () => {
  const bar = [1, 2, 4, 6, 7, 10, 12, 8]
  assert.ok(assignSlot(bar, 35, 3))
  assert.ok(assignSlot(bar, 1, 3))
  assert.deepEqual(bar, [35, 2, 4, 1, 7, 10, 12, 8])
  assert.ok(assignSlot(bar, 36))
  assert.ok(assignSlot(bar, 4))
  assert.equal(assignSlot(bar, 25, 2), false)
  assert.equal(assignSlot(bar, 7, 8), false)
  assert.deepEqual(bar, [35, 2, 4, 1, 7, 10, 12, 36])
  const save = fresh(),
    island = save.worlds.block
  island.hotbar = bar
  island.selected = 36
  assert.deepEqual(parse(JSON.stringify(save)).worlds.block.hotbar, bar)
  island.hotbar[0] = 36
  assert.throws(() => parse(JSON.stringify(save)))
})
