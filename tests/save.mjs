import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, storage, resolveWorld, parse, prefix } from '../wohnung/welten/save.js'
const mock = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }
}
test('Startwelt, unabhängige Bauwerke und Figuren', () => {
  const data = mock(),
    disk = storage(() => data),
    s = disk.load()
  assert.equal(resolveWorld('', s), 'zuhause')
  s.preferred = 'traum'
  s.worlds.block.changes['-5,3,7'] = 5
  s.avatars[0].clothes[4].top = '#828282'
  disk.save(s)
  const t = storage(() => data).load()
  assert.equal(resolveWorld('?welt=constructor', t), 'traum')
  assert.equal(resolveWorld('?welt=block', t), 'block')
  assert.deepEqual(t.worlds.traum.changes, {})
  assert.equal(t.worlds.block.changes['-5,3,7'], 5)
  assert.equal(t.avatars[0].clothes[4].top, '#828282')
})
test('Import verwirft beschädigte oder unbekannte Daten', () => {
  for (const change of [
    (s) => s.version++,
    (s) => (s.worlds.block.changes.abc = 3),
    (s) => (s.avatars[0].hair = 'bad'),
    (s) => (s.minutes = -1),
    (s) => (s.avatars[1].outfit = 5),
  ]) {
    const s = fresh()
    change(s)
    assert.throws(() => parse(JSON.stringify(s)))
  }
})
test('Speicherplätze, Konflikt und Wiederherstellung', () => {
  const data = mock(),
    a = storage(() => data),
    b = storage(() => data)
  const s = a.load()
  b.load()
  a.save(s)
  a.save(s, '1')
  s.minutes = 888
  a.save(s)
  assert.throws(() => b.save(s))
  assert.equal(a.read('1').minutes, 570)
  data.setItem(prefix + 'auto', '{')
  const c = storage(() => data)
  assert.equal(c.load().minutes, 570)
  assert.equal(c.problem, true)
  assert.throws(() => c.save(s))
  c.save(s, 'auto', true)
  assert.equal(c.read('auto').minutes, 888)
})
test('kein Zugriff auf Browser-Speicher', () => {
  const x = storage(() => {
    throw Error('disabled')
  })
  assert.deepEqual(x.load(), fresh())
  assert.throws(() => x.save(fresh()))
})
test('Leerlauf überschreibt die letzte abweichende Sicherung nicht', () => {
  const data = mock(),
    d = storage(() => data),
    s = d.load()
  d.save(s)
  s.minutes = 900
  d.save(s)
  d.save(s)
  assert.equal(d.read('backup').minutes, 570)
  s.worlds.traum.lampDesign = [{ tint: '#123abc', level: 1.75 }]
  d.save(s)
  assert.equal(d.read('auto').worlds.traum.lampDesign[0].level, 1.75)
  s.worlds.traum.lampDesign[0].level = 21
  assert.throws(() => d.save(s))
  assert.equal(d.read('auto').worlds.traum.lampDesign[0].level, 1.75)
})
test('Import schützt Einstieg, Regal, Materialgrenzen und Wegweiser', () => {
  const data = fresh()
  const island = data.worlds.block
  island.changes = { '12,6,9': 30 }
  island.signs = { '12,6,9': 'Zum Wasser' }
  island.stash = { 5: 20 }
  island.bag = { 25: 7 }
  assert.deepEqual(parse(JSON.stringify(data)), data)
  const reject = (change) => {
    const candidate = structuredClone(data)
    change(candidate.worlds.block)
    assert.throws(() => parse(JSON.stringify(candidate)))
  }
  for (const key of ['-2,3,7', '-11,4,10', '501,1,1', '9,45,2', '1,-9,0', '0,0,05', '0.2,0,1'])
    reject((r) => (r.changes[key] = 1))
  for (const id of [23, 25, 38, 0, 1.3]) reject((r) => (r.selected = id))
  reject((r) => (r.stash[5] = -1))
  reject((r) => (r.stash[23] = 2))
  reject((r) => (r.signs['12,6,9'] = 'a'.repeat(65)))
  reject((r) => (r.changes['12,6,9'] = 3))
  delete island.stash
  delete island.signs
  assert.equal(parse(JSON.stringify(data)).worlds.block.bag[25], 7)
})
