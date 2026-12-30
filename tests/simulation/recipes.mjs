import assert from 'node:assert/strict'
import { recipeBook } from '../../wohnung/ideas.js'
process.argv[2] ??= 'traum'
const { ctx, command, game, local, dialog, $, all, id, scene, seen, prefix, parse } = await import(
  './setup.mjs'
)
const state = () => {
  assert.ok(ctx.save())
  return parse(seen.get(prefix + 'auto')).worlds[id]
}
const wait = (check) => {
  for (let n = 0; n < 200 && !check(); n++) ctx.step(0.16)
  assert.ok(check(), $('#now').textContent)
}
function select(recipe) {
  const { category, title } = recipeBook[recipe]
  assert.ok(ctx.interact('cooking'))
  command('main', 'Rezept auswählen')
  assert.equal(all('.idea-grid button').length, 12)
  all('.filters button')
    .find((b) => b.textContent === category)
    .click()
  assert.equal(all('.idea-grid button').length, 3)
  all('.idea-grid button')
    .find((b) => b.textContent.includes(title))
    .click()
  assert.equal($('article h3').textContent, title)
  assert.equal(all('article li').length, 3)
  command('main', 'Dieses Rezept zusammen kochen')
  assert.equal(dialog.open, false)
}
if (!local.people) {
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
function dine() {
  assert.ok(ctx.interact('supper'))
  command('main', 'Zusammen essen')
}
select('lemon')
wait(() => $('#now').dataset.phase === 'active')
ctx.step(2)
command('#life', 'Tagesablauf')
command('.routine', '1. Kochen · Zitronen-Spaghetti abbrechen')
dialog.close()
wait(() => $('#now').dataset.phase === 'idle')
assert.equal(game.bond, 0)
assert.equal(local.dinners, undefined)
assert.equal(local.dishes, undefined)

const entries = Object.entries(recipeBook)
for (const [i, [key, { title }]] of entries.entries()) {
  select(key)
  const { agenda } = state()
  assert.ok(agenda.every((queue) => queue[0].recipe === key))
  wait(() => $('#now').textContent === 'Kochen · ' + title)
  ctx.step(2.1)
  assert.ok(state().agenda.every((queue) => queue[0].elapsed >= 2))
  wait(() => game.bond === i + 1)
  assert.equal(state().dishes[i], key)
  assert.equal(local.dinners, i + 1)
}
dine()
dine()
command('#life', 'Tagesablauf')
assert.ok($('.routine').textContent.includes('Knusprige Bohnen-Wraps'))
command('.routine', '1. Essen · Zitronen-Spaghetti abbrechen')
assert.ok($('.routine').textContent.includes('Zitronen-Spaghetti'))
dialog.close()
for (const [i, [key, { title }]] of entries.entries()) {
  if (i) dine()
  wait(() => $('#now').textContent === 'Essen · ' + title)
  assert.equal(state().dishes[0], key)
  assert.ok(scene.getObjectByName('Essen für zwei').visible)
  ctx.step(2.5)
  wait(() => game.bond === entries.length + i + 1)
  assert.equal(local.dinners, entries.length - i - 1)
}
assert.equal(state().dishes, undefined)
assert.equal(state().agenda, undefined)
assert.ok(!scene.getObjectByName('Essen für zwei').visible)
console.log(id, '12 filtered recipes, paired queues, cooking, cancellation and FIFO serving OK')
