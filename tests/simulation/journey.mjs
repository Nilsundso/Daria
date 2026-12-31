// Re-create the JS realm for each document. Keep only the URL chosen by the
// application and the browser's storage, including a representative V2 key.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { writeFileSync } from 'node:fs'

const route = [
  'zuhause',
  'traum',
  'block',
  'traum',
  'block',
  'zuhause',
  'traum',
  'block',
  'traum',
  'block',
  'traum',
  'block',
]
const names = { zuhause: 'Unser Zuhause', traum: 'Traumleben', block: 'Blockabenteuer' }
if (process.argv[2] !== '--journey') {
  let snapshot = { href: 'http://localhost/Daria/?test=1#focus', values: [['fav:Probe', '1']] }
  for (let step = 0; step < route.length; step++) {
    const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--journey'], {
      input: JSON.stringify({ ...snapshot, step }),
      encoding: 'utf8',
      timeout: 45000,
    })
    assert.equal(child.status, 0, child.error?.message || child.stderr)
    snapshot = JSON.parse(child.stdout)
  }
  console.log('Weltenfolge', route.join(' → '), 'OK')
} else {
  const {
    $,
    all,
    state,
    listeners,
    url,
    seen,
    destination,
    id,
    command,
    key,
    render,
    scene,
    ctx,
    game,
    local,
    prefix,
    parse,
    action,
    dialog,
    T,
  } = await import('./setup.mjs')
  const { step } = state
  let observed = state.observed
  function cinemaFrame() {
    const stand = scene.getObjectByName('Klappbildschirm')
    assert.ok(stand && stand.position.z > 7.8)
    const canvas = $('#cinema canvas')
    assert.ok(
      stand.getObjectsByProperty('isMesh', true).some((o) => o.material?.map?.image === canvas),
    )
    return canvas.getContext('2d').canvas.toBuffer('image/png').toString('base64')
  }
  function bitePosition() {
    const piece = scene.getObjectByName('Bissen-0')
    assert.ok(piece.visible && piece.parent.visible)
    return piece.getWorldPosition(new T.Vector3()).toArray()
  }
  const choose = (el, idx) => {
    el.selectedIndex = idx
    el.onchange()
  }
  const edit = (el, value) => {
    el.value = value
    el.oninput()
  }
  const autosave = () => parse(seen.get(prefix + 'auto'))
  const queue = () => command('#life', 'Tagesablauf')
  function until(check) {
    for (let i = 0; i < 240 && !check(); i++) render()
    assert.ok(check(), $('#now').textContent)
  }
  assert.equal(id, route[step])
  assert.equal(seen.get('fav:Probe'), '1')
  assert.equal(url.pathname, '/Daria/')
  assert.equal(url.searchParams.get('test'), '1')
  if (step > 0) {
    assert.equal(url.hash, '')
    assert.equal(game.preferred, 'traum')
    assert.equal(game.avatars[0].name, 'Stern')
    assert.equal(game.avatars[0].outfit, 4)
    assert.equal(game.avatars[0].clothes[4].top, '#754caf')
    assert.deepEqual(game.bookmark, [4, 92])
    assert.equal(game.worlds.zuhause.quality, 3)
    assert.equal(game.worlds.zuhause.people, false)
    assert.deepEqual(game.worlds.zuhause.layout, [])
    assert.deepEqual(game.worlds.traum.changes, {})
    assert.deepEqual(game.worlds.block.furniture, [])
    if (step >= 2) {
      const sofa = game.worlds.traum.layout[0]
      assert.equal(sofa.kind, 12)
      assert.equal(sofa.x, -2.75)
      assert.equal(sofa.z, 9.25)
      assert.equal(sofa.rot, 0) // quarter turn at home, then three more
    }
    if (step >= 3) {
      assert.deepEqual(Object.values(game.worlds.block.changes), [2])
      assert.equal(game.worlds.block.selected, 2)
      assert.deepEqual(game.worlds.block.hotbar, [1, 7, 4, 6, 2, 10, 12, 8])
      assert.equal(game.worlds.block.third, true)
      assert.equal(game.worlds.block.quality, 1)
    }
  }
  if (step === 0) {
    key('F2')
    choose(all('main select')[0], 1)
    choose(all('main select')[1], 3)
    command('main', 'Figuren gestalten')
    edit($('.controls input[type=text]'), 'Stern')
    command('.sections', 'Outfits')
    choose($('.controls select'), 4)
    edit($('.controls input[type=color]'), '#754caf')
    command('.confirm', 'Übernehmen')
    action('music')
    const audio = $('audio')
    audio.play = () => Promise.resolve()
    command('main', '♫ Lied 5')
    audio.currentTime = 92
    dialog.close()
  } else if (step === 1) {
    command('#camera', 'Einrichten')
    command('#builder', 'Wohnsofa')
    for (let j = 0; j < 3; j++) command('#builder', 'Drehen')
    const pos = new T.Vector3(-2.75, 0, 9.25).project(ctx.camera)
    ctx.interact(1, null, {
      clientX: ((1 + pos.x) * innerWidth) / 2,
      clientY: ((1 - pos.y) * innerHeight) / 2,
    })
    command('#builder', 'Fertig')
    assert.equal(local.layout.length, 1)
    queue()
    command('main', 'Händchen halten')
    until(() => $('#now').dataset.phase === 'active')
    render(25)
    command('#life', 'Pause')
    ctx.interact('cooking')
    command('main', 'Zusammen kochen')
    assert.ok(ctx.save())
    const saved = autosave().worlds.traum.agenda
    assert.equal(saved[0][0].key, 'hold')
    assert.equal(saved[1][1].key, 'cook')
    assert.ok(saved[0][0].elapsed > 2 && saved[0][0].elapsed < 3)
  } else if (step === 2) {
    assert.equal(local.agenda, undefined)
    assert.equal(game.bond, 0)
    key('F2')
    choose(all('main select')[1], 1)
    dialog.close()
    command('#coast', 'Erkunden')
    render(3)
    key('KeyI')
    choose($('.stock select'), 5)
    command('.cargo', 'Schiefer')
    render(2)
    key('KeyE')
    render(3)
    key('KeyV')
    render(2)
    key('Escape')
    key('F2')
    command('main', 'Spielstände')
    command('main', 'Sichern')
    assert.deepEqual(Object.values(parse(seen.get(prefix + '1')).worlds.block.changes), [2])
    dialog.close()
  } else if (step === 3) {
    const expected = parse(seen.get(prefix + '1')).worlds.traum.agenda
    assert.equal(game.speed, 0)
    assert.equal($('#now').dataset.phase, 'active')
    assert.match($('#now').textContent, /Händchen halten/)
    render(80)
    assert.ok(ctx.save())
    assert.deepEqual(autosave().worlds.traum.agenda, expected)
    queue()
    assert.equal(all('.routine li').length, 2)
    assert.equal($('.routine progress').value, expected[0][0].elapsed / 7)
    dialog.close()
    command('#life', 'Weiter')
    until(() => game.bond === 1)
    until(() => $('#now').textContent === 'Kochen')
    render(18)
    assert.equal(game.bond, 1)
    // Interrupt one paired action and start another with a fresh pair ID.
    queue()
    command('.routine', '1. Kochen abbrechen')
    dialog.close()
    until(() => $('#now').dataset.phase === 'idle')
    assert.equal(game.bond, 1)
    assert.ok(ctx.save())
    assert.equal(autosave().worlds.traum.agenda, undefined)
    // Restored arrangement has to match the actual positions used by the mesh.
    command('#camera', 'Einrichten')
    command('#builder', 'Ausgangszustand')
    assert.equal(local.layout.length, 0)
    command('#builder', 'Rückgängig')
    assert.equal(local.layout.length, 1)
    command('#builder', 'Fertig')
    ctx.interact('cooking')
    command('main', 'Rezept auswählen')
    all('.idea-grid button')
      .find((b) => b.textContent.includes('Gnocchi vom Blech'))
      .click()
    command('main', 'Dieses Rezept zusammen kochen')
    until(() => $('#now').textContent === 'Backen · Gnocchi vom Blech')
    assert.ok(ctx.save())
    assert.equal(autosave().worlds.traum.agenda[1][0].recipe, 'gnocchi')
    until(() => $('#now').textContent === 'Anrichten · Gnocchi vom Blech')
    assert.ok(ctx.save())
    assert.equal(autosave().worlds.traum.agenda[1][0].key, 'portion')
    assert.ok(!local.dinners && game.bond === 1)
    until(() => game.bond === 2)
    assert.equal(local.dinners, 1)
    assert.deepEqual(local.dishes, { 0: 'gnocchi' })
    queue()
    command('main', 'Zusammen kuscheln')
    until(() => $('#now').dataset.phase === 'active')
    render(22)
    ctx.interact('supper')
    command('main', 'Zusammen essen')
    assert.ok(ctx.save())
    assert.equal(autosave().worlds.traum.agenda[1][0].key, 'hug')
    assert.equal(autosave().worlds.traum.agenda[0][1].key, 'dine')
  } else if (step === 4) {
    assert.equal(game.bond, 2)
    assert.equal(local.dinners, undefined)
    command('#coast', 'Erkunden')
    assert.equal(all('#hotbar button')[4].getAttribute('aria-label'), 'Schiefer')
    assert.ok($('#coast [aria-label="Ich-Sicht"]'))
    key('Escape')
    action('music')
    assert.ok($('main [aria-label="Lied 5 fortsetzen · 1:32"]'))
    dialog.close()
  } else if (step === 5) {
    assert.equal(local.agenda, undefined)
    assert.equal(local.dinners, undefined)
    assert.equal(game.bond, 2)
    // Enter the base URL without an explicit world, as on a new visit.
    for (const fn of listeners.get('pagehide')) fn()
    assert.equal(autosave().last, 'zuhause')
  } else if (step === 6) {
    assert.equal(url.searchParams.has('welt'), false)
    assert.equal($('#now').textContent, 'Kuscheln +1')
    assert.equal(local.dinners, 1)
    assert.deepEqual(local.dishes, { 0: 'gnocchi' })
    assert.ok(scene.getObjectByName('Essen für zwei').visible)
    until(() => game.bond === 3)
    until(() => $('#now').textContent === 'Essen · Gnocchi vom Blech')
    assert.ok(ctx.save())
    const time = 7 * (0.28 + 0.138 * 0.445)
    ctx.step((time - local.agenda[0][0].elapsed) / game.speed)
    command('#life', 'Pause')
    observed = bitePosition()
    render(8)
    assert.deepEqual(bitePosition(), observed)
  } else if (step === 7) {
    assert.equal(game.bond, 3)
    assert.equal(game.speed, 0)
    assert.equal(game.worlds.traum.agenda[0][0].key, 'dine')
    assert.equal(local.dishes, undefined)
  } else if (step === 8) {
    assert.equal(game.speed, 0)
    assert.equal(game.bond, 3)
    assert.equal(local.dinners, 1)
    assert.ok(new T.Vector3(...observed).distanceTo(new T.Vector3(...bitePosition())) < 1e-6)
    command('#life', 'Weiter')
    until(() => game.bond === 4)
    assert.equal(local.dinners, 0)
    assert.equal(local.dishes, undefined)
    assert.ok(!scene.getObjectByName('Essen für zwei').visible)
    assert.equal($('#now').dataset.phase, 'idle')
    assert.ok(ctx.interact('sofa'))
    command('main', 'Kino zu zweit')
    until(() => $('#now').textContent === 'Filmabend')
    ctx.step(14.55)
    command('#life', 'Pause')
    observed = cinemaFrame()
    assert.ok(ctx.save())
    assert.equal(local.agenda[0][0].key, 'film')
  } else if (step === 9) {
    assert.equal(game.speed, 0)
    assert.equal(game.worlds.traum.agenda[1][0].key, 'film')
    assert.equal($('#cinema'), null)
  } else if (step === 10) {
    assert.equal(game.speed, 0)
    assert.equal(game.bond, 4)
    assert.ok(observed === cinemaFrame(), 'Geändertes Filmbild nach dem Weltenwechsel')
    command('#life', 'Weiter')
    until(() => game.bond === 5)
    assert.ok(!scene.getObjectByName('Klappbildschirm') && !$('#cinema'))
    observed = null
    key('F2')
    choose(all('main select')[1], 2)
    command('main', 'Spielstände')
    command('main', 'Laden')
  } else {
    assert.equal(game.bond, 0)
    assert.equal(game.speed, 0)
    assert.equal(game.worlds.traum.agenda[0][0].key, 'hold')
    assert.equal(parse(seen.get(prefix + 'backup')).bond, 5)
    assert.equal(local.selected, 2)
    assert.equal(game.worlds.traum.quality, 0)
    assert.equal(parse(seen.get(prefix + 'backup')).worlds.traum.quality, 2)
  }
  let href = url.href
  if (step < route.length - 1 && step !== 5) {
    if (step !== 10) {
      key('F2')
      command('.landscapes', names[route[step + 1]])
    }
    href = await Promise.race([
      destination,
      new Promise((_, reject) => setTimeout(() => reject(Error('Kein Wechsel bei ' + step)), 1200)),
    ])
    const before = seen.get(prefix + 'auto')
    for (const fn of listeners.get('pagehide')) fn()
    assert.equal(seen.get(prefix + 'auto'), before)
    assert.equal(autosave().last, step === 10 ? 'block' : id)
  } else if (step === 5) {
    const next = new URL(href)
    next.searchParams.delete('welt')
    href = next.href
  }
  writeFileSync(1, JSON.stringify({ href, values: [...seen], observed }))
  process.exit(0)
}
