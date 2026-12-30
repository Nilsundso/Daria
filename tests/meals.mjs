import { test } from 'node:test'
import assert from 'node:assert/strict'
import { recipeBook } from '../wohnung/ideas.js'
import { atTable, storeDinner, eatDinner, recipeTitle } from '../wohnung/welten/meals.js'
import { fresh, parse } from '../wohnung/welten/save.js'
import { captureAgenda } from '../wohnung/welten/orders.js'
import { restoreAgenda } from '../wohnung/welten/routine.js'

test('Alle zwölf Rezeptschlüssel überstehen Kochen, Speichern und Laden in beiden Wohnungen', () => {
  const keys = Object.keys(recipeBook)
  assert.equal(keys.length, 12)
  assert.equal(new Set(keys.map(recipeTitle)).size, 12)
  for (const world of ['traum', 'zuhause']) {
    const data = fresh()
    const room = data.worlds[world]
    room.people = true
    for (const recipe of keys) {
      room.agenda = [0, 1].map(() => [{ key: 'cook', together: true, elapsed: 2.1, recipe }])
      const state = parse(JSON.stringify(data)).worlds[world]
      const actors = state.positions.map((p, i) => ({ i, p }))
      restoreAgenda(actors, state)
      assert.deepEqual(captureAgenda(actors), room.agenda)
      assert.ok(storeDinner(room, actors[1].queue[0].recipe))
    }
    const stock = parse(JSON.stringify(data)).worlds[world]
    for (const recipe of keys) {
      assert.equal(atTable(stock), recipe)
      assert.ok(eatDinner(stock))
    }
    assert.equal(stock.dishes, undefined)
    assert.equal(stock.dinners, 0)
    assert.equal(eatDinner(stock), false)
  }
})

test('Unbenannte Mahlzeiten behalten ihre Reihenfolge, auch vor und zwischen Rezepten', () => {
  const data = fresh()
  const room = data.worlds.traum
  room.dinners = 2
  for (const id of ['lemon', undefined, 'pancakes']) storeDinner(room, id)
  assert.deepEqual(room.dishes, { 2: 'lemon', 4: 'pancakes' })
  const saved = parse(JSON.stringify(data)).worlds.traum
  for (const id of [undefined, undefined, 'lemon', undefined, 'pancakes']) {
    assert.equal(atTable(saved), id)
    assert.ok(eatDinner(saved))
  }
  assert.equal(saved.dinners, 0)
  assert.equal(saved.dishes, undefined)
  const full = { dinners: 99999 }
  assert.equal(storeDinner(full, 'dal'), false)
  assert.deepEqual(full, { dinners: 99999 })
})

test('Fremde Rezepte, widersprüchliche Paare, falsche Bestände und Insel-Essen ablehnen', () => {
  const data = fresh()
  const room = data.worlds.traum
  room.dinners = 2
  for (const dishes of [
    null,
    [],
    'dal',
    0,
    { 0: null },
    { 1: 'constructor' },
    { 0: ['dal'] },
    { 2: 'lemon' },
    { '00': 'dal' },
    { '-1': 'dal' },
    { '.5': 'dal' },
  ]) {
    room.dishes = dishes
    assert.throws(() => parse(JSON.stringify(data)))
  }
  delete room.dishes
  const cook = { key: 'cook', together: true, recipe: 'dal' }
  for (const wrong of [
    { ...cook, recipe: 'riCE' },
    { ...cook, recipe: 'rice' },
    { ...cook, recipe: null },
    { ...cook, recipe: ['dal'] },
    { ...cook, key: 'hold' },
    { ...cook, key: 'dine' },
    { key: 'cook', recipe: 'dal' },
  ]) {
    room.agenda = [[cook], [wrong]]
    assert.throws(() => parse(JSON.stringify(data)))
    room.agenda = [[wrong], [wrong]]
    if (wrong.recipe !== 'rice') assert.throws(() => parse(JSON.stringify(data)))
  }
  delete room.agenda
  data.worlds.block.dishes = { 0: 'dal' }
  assert.throws(() => parse(JSON.stringify(data)))
  delete data.worlds.block.dishes
  delete room.dinners
  room.dishes = { 0: 'dal' }
  assert.throws(() => parse(JSON.stringify(data)))
})
