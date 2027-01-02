import assert from 'node:assert/strict'
process.argv[2] = 'traum'
const { $, all, at, command, ctx, dialog, game, lights, listeners, local, render, T } =
  await import('./setup.mjs')
const { rooms } = await import('../../wohnung/model.js')
const { bed, workCorner } = rooms[2]
const start = bed.position.clone()
const angle = bed.rotation.y
const saved = () => [...ctx.camera.position.toArray(), ...ctx.orbit.target.toArray(), ctx.camera.zoom]
game.speed = 0
let checks = 0
function hit(pos, id) {
  const v = bed.localToWorld(new T.Vector3(...pos)).project(ctx.camera)
  assert.ok(Math.max(Math.abs(v.x), Math.abs(v.y)) < 1)
  const p = { clientX: (1 + v.x) * innerWidth / 2, clientY: (1 - v.y) * innerHeight / 2 }
  const picked = at(p)
  const info = [innerWidth, pos, id, picked, bed.rotation.y].join(' ')
  if (id === 'lamp') assert.ok(lights.includes(picked) && picked.design, info)
  else assert.equal(picked, id, info)
  checks++
  return [picked, p]
}
function select(pos, id) {
  const [picked, point] = hit(pos, id)
  if (!ctx.interact(picked, null, point)) ctx.launch(picked)
  assert.ok(dialog.open)
}
function shoot() {
  command('#camera', 'Kamerawinkel')
  command('main', 'Doppelbett aus der Nähe')
  render(3)
  assert.equal(ctx.room(), 2)
  const visible = Math.cos(bed.rotation.y - 0.24) >= 0
  assert.equal(workCorner.visible, visible)
  // Even a tap starts the orbit controller and releases the preset.
  ctx.orbit.dispatchEvent({ type: 'start' })
  render(2)
  assert.equal(workCorner.visible, visible)
}
const album = [0.573, 1.409, 0.41], letter = [-0.431, 1.338, 0.33]
const duvet = [0, 1.26, 0.04], lamp = (s) => [s * 2.17, 1.365, -1.05]
for (const people of [true, false]) {
  if (local.people !== people) {
    command('#camera', 'Figuren und Alltag')
    command('main', 'Figuren ausblenden')
  }
  for (const [innerWidth, innerHeight] of [[1100, 740], [390, 844], [844, 390], [320, 568]]) {
    Object.assign(globalThis, { innerWidth, innerHeight })
    for (const resize of listeners.get('resize')) resize()
    bed.position.copy(start)
    bed.rotation.y = angle
    ctx.view.focus(2, true)
    render(3)
    assert.ok(workCorner.visible)
    hit(album, 'album')
    hit(letter, 'anniversary')
    hit(duvet, 'bed')
    // Test the camera against all four orientations independently of collision
    // rules. The real placement tool and its saved result are tested in bed.mjs.
    for (const turn of [2, 0, 1, 3]) {
      bed.position.set(-2.87, 0, -2.49)
      bed.rotation.y = turn * Math.PI / 2
      shoot()
      const before = saved()
      select(album, 'album')
      assert.equal(all('.gallery img').length, 3)
      dialog.close()
      select(letter, 'anniversary')
      assert.ok($('#count'))
      dialog.close()
      select(duvet, 'bed')
      assert.equal(!!$('main [aria-label="Mit Figuren"]'), people)
      command('main', 'Date-Ideen')
      assert.ok($('.idea-grid button'))
      dialog.close()
      for (const s of [-1, 1]) {
        const [light] = hit(lamp(s), 'lamp')
        assert.ok(ctx.interact(light))
        command('main', 'Ausschalten')
        assert.ok(!light.on)
        assert.ok(ctx.interact(light))
        command('main', 'Einschalten')
        assert.ok(light.on)
      }
      hit([1.849, 0.823, -0.971], 'date')
      for (const label of ['Fotoalbum', '18. August', 'Date-Ideen']) {
        command('#actions', label)
        assert.ok(dialog.open)
        dialog.close()
      }
      assert.deepEqual(saved(), before)
    }
  }
}
bed.position.copy(start)
bed.rotation.y = angle
ctx.view.focus(4, true)
render(3)
assert.ok(workCorner.visible)
assert.equal(game.speed, 0)
console.log(checks, 'Treffer im Schlafzimmer, vier Drehungen, mit und ohne Figuren, Lampe und Rückweg OK')
