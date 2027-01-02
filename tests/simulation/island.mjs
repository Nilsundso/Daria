// Exercise the actual overview camera, pointer handler and saved voxel data.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { isMainThread, Worker } from 'node:worker_threads'
const media = ['calendar', 'album', 'music', 'tv', 'shelf', 'countdown', 'date']
const slots = [37, 32, 1, 21, 12, 31, 33, 6]
const edits = { '4,0,1': 0, '15,0,-12': 2 }
for (const i of media.keys()) edits[[i - 6, 0, 14].join()] = i + 31
if (isMainThread) {
  const { fresh, prefix } = await import('../../wohnung/welten/save.js')
  const game = fresh()
  game.speed = 0
  Object.assign(game.worlds.block, { changes: edits, hotbar: slots, selected: 32 })
  const page = { href: 'http://localhost/?welt=block', values: [[prefix + 'auto', JSON.stringify(game)]] }
  const instance = new Worker(new URL(import.meta.url), { workerData: { page } })
  const [status] = await once(instance, 'exit')
  assert.equal(status, 0)
} else {
  const { $, all, at, command, ctx, dialog, game, listeners, local, render, scene, T, prefix, seen, parse } =
    await import('./setup.mjs')
  const { camera, canvas, orbit } = ctx
  canvas.setPointerCapture = canvas.releasePointerCapture = () => {}
  const view = () => [...camera.position.toArray(), ...orbit.target.toArray(), camera.zoom]
  const compare = (before) =>
    assert.ok(view().every((v, i) => Math.abs(v - before[i]) < 0.00001), 'Kamera verstellt')
  render(26)
  const vegetation = scene.children.filter((m) => m.name === 'Uferbewuchs')
  assert.ok(vegetation.length > 0 && vegetation.every((m) => m.isInstancedMesh))
  const atlas = scene.children.find((m) => m.userData.voxel).material.map.image
  assert.equal(atlas.width, 256)
  const tile = (n) => atlas.getContext('2d').getImageData((n % 8) * 32 + 8, (n >> 3) * 32 + 8, 16, 16).data
  const motifs = new Set([1, 4, 5, 9, 11, 13, 31, 32, 38, 39].map((n) => Buffer.from(tile(n)).toString('base64')))
  assert.equal(motifs.size, 10)
  const { season } = await import('../../wohnung/garden.js')
  let disposed = 0
  for (const mesh of vegetation) mesh.addEventListener('dispose', () => disposed++)
  for (const value of [0, 1, 2, 3]) {
    season(value)
    render(26)
    const patches = scene.children.filter((m) => m.name === 'Uferbewuchs')
    assert.equal(patches.length, vegetation.length)
    assert.ok(patches.every((m) => !m.userData.voxel && m.count > 0))
  }
  assert.equal(disposed, vegetation.length)
  assert.deepEqual(local.changes, edits)
  assert.deepEqual(local.hotbar, slots)
  function project(pos) {
    const v = new T.Vector3(...pos).project(camera)
    assert.ok(Math.abs(v.x) < 1 && Math.abs(v.y) < 1)
    return { clientX: (1 + v.x) * innerWidth / 2, clientY: (1 - v.y) * innerHeight / 2 }
  }
  function tap(pos, id, pointerType) {
    const point = project(pos)
    assert.equal(at(point), id)
    if (pointerType === 'mouse') {
      canvas.dispatchEvent(Object.assign(new window.Event('pointermove'), { ...point, pointerType, pointerId: 7 }))
      render(1)
      assert.ok(!$('#tip').hidden && $('#tip').textContent, id)
    }
    for (const type of ['pointerdown', 'pointerup', 'click']) {
      canvas.dispatchEvent(Object.assign(new window.Event(type), {
        ...point, pointerType, pageX: point.clientX, pageY: point.clientY, pointerId: 7, button: 0,
      }))
    }
  }
  function check(id) {
    if (id === 'shelf') {
      render(14)
      assert.ok(ctx.shelf.active)
      assert.equal(all('.shelf-list button').length, 58)
      $('[data-go=back]').click()
      render(14)
      assert.ok(!ctx.shelf.active)
    } else {
      assert.ok(dialog.open, id)
      if (id === 'calendar') assert.ok($('main img') || $('main').textContent.includes('29. Februar'))
      if (id === 'album') assert.equal(all('.gallery img').length, 3)
      if (id === 'music') assert.equal(all('main button').length, 7)
      if (id === 'tv') assert.ok($('main [aria-label="Lagerfeuer-Videos"]'))
      if (id === 'countdown') assert.ok($('#count'))
      if (id === 'date' || id === 'cooking') {
        assert.equal(all('.idea-grid button').length, 12)
        assert.equal(!!$('.dish-picture'), id === 'cooking')
      }
      dialog.close()
    }
    assert.ok(!dialog.open && !ctx.mode.walking)
  }
  for (const [innerWidth, innerHeight, type] of [
    [1152, 768, 'mouse'], [390, 844, 'touch'], [320, 568, 'touch'], [844, 390, 'touch'],
  ]) {
    Object.assign(globalThis, { innerWidth, innerHeight })
    for (const resize of listeners.get('resize')) resize()
    ctx.view.focus(-1, true)
    render(3)
    const before = view()
    tap([-1.76, 1.5, 2.1], 'sofa', type)
    command('main', 'Fotoalbum')
    check('album')
    tap([-3.5, 1.5, -2.25], 'album', type)
    check('album')
    tap([-5.58, 2.92, 5.25], 'shelf', type)
    check('shelf')
    assert.equal(at(project([-5.42, 1.34, 5.25])), 'boards')
    for (const [i, id] of media.entries()) {
      tap([(i - 5.5) / 2, 0.5, 7.25], id, type)
      check(id)
      compare(before)
    }
    for (const [i, id] of [...media, 'cooking'].entries()) {
      command('#coast', 'Für uns')
      const choices = all('.island-links:first-child button')
      assert.equal(choices.length, 8)
      choices[i].click()
      check(id)
      compare(before)
    }
    for (const [label, room] of [['Sofa & Regal', 1], ['Am Wasser', 7]]) {
      command('#coast', 'Für uns')
      command('main', label)
      render(20)
      assert.equal(ctx.room(), room)
      if (room === 1) {
        assert.equal(at(project([-2, 1.5, 2.1])), 'sofa')
        tap([-1.76, 1.5, 2.1], 'sofa', type)
        command('main', 'Filmabend')
        check('tv')
        tap([-5.58, 2.92, 5.25], 'shelf', type)
        check('shelf')
      } else {
        tap([2.25, -0.07, 13.25], 'water', type)
        assert.ok($('main [aria-label="Angeln"]'))
        dialog.close()
      }
    }
    assert.ok(ctx.save())
    const stored = parse(seen.get(prefix + 'auto')).worlds.block
    assert.deepEqual(stored.changes, edits)
    assert.deepEqual(stored.hotbar, slots)
    assert.equal(stored.selected, 32)
    assert.equal(game.speed, 0)
  }
  console.log('Inselübersicht, sieben gespeicherte Blöcke, Direktzugriff, Kamera und Schnellplätze OK')
  process.exit(0)
}
