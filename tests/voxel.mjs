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
  assert.equal(reloaded.get(16, 2, -16), 24)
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
