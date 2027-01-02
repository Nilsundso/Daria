import assert from 'node:assert/strict'
import { recipeBook } from '../../wohnung/ideas.js'
process.argv[2] = 'zuhause'
const { $, all, at, command, ctx, dialog, game, listeners, local, render, scene, T } =
  await import('./setup.mjs')

const { camera, canvas, orbit } = ctx
const view = () => [...camera.position.toArray(), ...orbit.target.toArray(), camera.zoom]
const fridge = [2.74, 1.66, 3.95]
const stove = [5.66, 1.37, 5.349]
const book = [5.69, 1.36, 6.45]
const pot = scene.getObjectByName('Knettopf')
assert.ok(pot.visible && !local.people)
canvas.setPointerCapture = canvas.releasePointerCapture = () => {}
function tap(pos, id) {
  const v = new T.Vector3(...pos).project(camera)
  assert.ok(Math.abs(v.x) < 1 && Math.abs(v.y) < 1)
  const clientX = (1 + v.x) * innerWidth / 2
  const clientY = (1 - v.y) * innerHeight / 2
  assert.equal(at({ clientX, clientY }), id)
  for (const type of ['pointerdown', 'pointerup', 'click']) {
    // At 844 × 390 rounding down can move the ray from the door to the calendar.
    const value = type === 'click' ? Math.floor : (x) => x
    canvas.dispatchEvent(Object.assign(new window.Event(type), {
      clientX: value(clientX), clientY: value(clientY), pointerType: 'touch',
      pageX: clientX, pageY: clientY, pointerId: 7, button: 0,
    }))
  }
  assert.ok(dialog.open)
}
function closeup(label) {
  command('#camera', 'Kamerawinkel')
  command('main', label)
  render(3)
}
for (const [innerWidth, innerHeight] of [[1250,800],[390,844],[320,568],[844,390]]) {
  Object.assign(globalThis, { innerWidth, innerHeight })
  for (const resize of listeners.get('resize')) resize()
  ctx.view.focus(0, true)
  render(3)
  const before = view()
  for (const [point, id] of [[fridge, 'fridge'], [stove, 'cooking'], [book, 'cookbook']]) {
    tap(point, id)
    if (point !== book) {
      assert.equal($('main').dataset.panel, 'personal')
      command('main', 'Date-Ideen')
      assert.ok($('.idea-grid button') && !$('.dish-picture'))
      dialog.close()
      tap(point, id)
      command('main', 'Kochideen')
    }
    assert.equal(all('.idea-grid .dish-picture').length, 12)
    all('.idea-grid button')[10].click()
    assert.equal($('article h3').textContent, 'Bananen-Pancakes')
    assert.ok(!$('.prepare'))
    $('.back').click()
    assert.equal(all('.idea-grid button').length, 12)
    dialog.close()
    assert.deepEqual(view(), before)
  }
  closeup('Kühlschrank aus der Nähe')
  tap([2.553, 2.01, 3.98], 'anniversary')
  assert.match($('#count').textContent, /18\. August/)
  dialog.close()
  tap([2.964, 1.184, 3.995], 'secret')
  assert.equal($('h2').textContent, 'Ein Herz gefunden!')
  dialog.close()
  for (const [pos, id, label] of [
    [[2.962, 2.064, 4.01], 'cow', 'Kühe'],
    [[2.531, 1.454, 4.01], 'hippo', 'Nilpferde'],
  ]) {
    tap(pos, id)
    assert.ok($('main [aria-label="Tierquiz"]'))
    command('main', label)
    assert.equal($('iframe').getAttribute('src'), 'tierwelt.html')
    dialog.close()
  }
  closeup('Kochbuch aus der Nähe')
  tap(book, 'cookbook')
  assert.equal(all('.idea-grid button').length, 12)
  dialog.close()
}

// Each filtered preview and detail uses the same tile from the generated sheet.
const ids = ['lemon', 'wraps', 'peanut', 'gnocchi', 'flatbread', 'sweetPotato',
  'dal', 'rice', 'leek', 'crumble', 'pancakes', 'raspberry']
assert.deepEqual(Object.keys(recipeBook), ids, 'Regenerate the sheet with tools/rezeptbilder.js')
tap(book, 'cookbook')
const picture = (card) => card.querySelector('.dish-picture').getAttribute('style')
const styles = all('.idea-grid button').map(picture)
assert.equal(new Set(styles).size, ids.length)
for (const [index, id] of ids.entries()) {
  const { category, title } = recipeBook[id]
  all('.filters button').find((b) => b.textContent === category).click()
  const card = all('.idea-grid button').find((b) => b.querySelector('strong').textContent === title)
  assert.equal(picture(card), styles[index])
  card.click()
  assert.equal(picture($('article')), styles[index])
  assert.equal(all('article li').length, 3)
  $('.back').click()
  assert.equal(all('.idea-grid button').length, 3)
}
dialog.close()
command('#camera', 'Figuren und Alltag')
command('main', 'Figuren einblenden')
game.speed = 1
for (const index of [0, 3]) {
  tap(book, 'cookbook')
  all('.idea-grid button')[index].click()
  command('main', 'Dieses Rezept zusammen kochen')
  for (let i = 0; i < 300 && pot.visible; i++) ctx.step(.1)
  assert.ok(!pot.visible)
  ctx.cancelActions()
  ctx.step(.1)
  assert.ok(pot.visible)
}
console.log('Knetküche · vier Größen, Kalender, Herz, Kochbuch, zwölf Bildpaare und freier Herd OK')
