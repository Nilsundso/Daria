import assert from 'node:assert/strict'
import { $, all, at, command, ctx, dialog, id, local, game, render, T } from './setup.mjs'

const point = { clientX: 10, clientY: 15 }
const open = (object) => {
  assert.ok(ctx.interact(object, null, point))
  assert.equal($('main').dataset.panel, 'personal')
  assert.ok(all('main button').every((b) => b.title && !b.innerHTML.includes('undefined')))
}
const choose = (name) => command('main', name)
const album = () => {
  choose('Fotoalbum')
  assert.equal(all('.gallery img').length, 3)
  assert.ok(!document.querySelector('[data-panel="personal"]'))
  dialog.close()
}
const camera = () => [...ctx.camera.position.toArray(), ...ctx.orbit.target.toArray(), ctx.camera.zoom]
game.speed = 0
const before = camera()
open('music')
choose('Lieder wählen')
assert.equal(all('main button').length, 7)
assert.equal($('audio').hidden, false)
dialog.close()
open('tv')
choose('Filmideen')
const first = $('main p').textContent
choose('Andere Filmidee')
assert.notEqual($('main p').textContent, first)
dialog.close()
assert.deepEqual(camera(), before)

if (id !== 'block') {
  for (const people of [false, true]) {
    local.people = people
    ctx.refresh()
    if (people) {
      // Fill the current actor's queue without advancing the simulation.
      for (let n = 0; n < 8; n++) {
        ctx.interact('sofa')
        choose('Hinsetzen')
      }
    }
    assert.ok(ctx.save())
    const queue = JSON.stringify(local.agenda)
    if (people) assert.equal(local.agenda[0].length, 8)
    open('sofa')
    assert.equal(!!$('main [data-action="more"]'), people)
    album()
    open('bed')
    choose('18. August')
    assert.ok($('#count'))
    dialog.close()
    for (const key of ['fridge', 'cooking', 'date']) {
      open(key)
      choose('Kochideen')
      assert.equal(all('.idea-grid button').length, 12)
      dialog.close()
    }
    open('cow')
    choose('Tierquiz')
    assert.equal($('iframe').getAttribute('src'), 'tierwelt.html')
    dialog.close()
    open('games')
    choose('Spieleregal')
    assert.equal(all('.shelf-list button').length, 58)
    render(12)
    $('[data-go=back]').click()
    render(12)
    assert.ok(ctx.save())
    assert.equal(JSON.stringify(local.agenda), queue)
    if (people) {
      open('music')
      choose('Mit Figuren')
      assert.ok($('main [aria-label="Zusammen tanzen"]'))
      dialog.close()
    }
    command('#camera', 'Kamerawinkel')
    choose('Sofa aus der Nähe')
    render(20)
    const hit = (x, y, z) => {
      const v = new T.Vector3(x, y, z).project(ctx.camera)
      return at({ clientX: (1 + v.x) * innerWidth / 2, clientY: (1 - v.y) * innerHeight / 2 })
    }
    assert.equal(hit(-2.39, 1.21, 2.3), 'sofa')
    if (id === 'zuhause') {
      assert.equal(hit(-2.6, 1.18, .946), 'cow')
      assert.equal(hit(-2.6, 1.18, 3.646), 'hippo')
    }
  }
} else {
  for (const [xyz, action] of [
    [[-2.25, 3, 1.25], 'Entspannen'],
    [[-2.8, 3, -2.6], 'Schlafen'],
  ]) {
    const ray = new T.Raycaster(new T.Vector3(...xyz), new T.Vector3(0, -1, 0))
    const { scene } = await import('../../wohnung/model.js')
    const hit = ray.intersectObjects(scene.children.filter((o) => o.userData.voxel), false)[0]
    assert.ok(hit && ctx.interact(null, hit, point))
    assert.ok($('main [aria-label="' + action + '"]'))
    album()
  }
}
assert.equal(game.speed, 0)
console.log(id, 'Inhalte, unveränderte Pause, Objektmenüs und optionale Aktionen OK')
process.exit(0)
