import { $, main, button, dialog, show, toast, action } from '../interface.js'
import { worlds, worldOptions, world, levels, game, local, disk, parse } from './save.js'
import { state, lights, walls } from '../model.js'
import { season } from '../garden.js'

export function field(parent, label, options, value, change) {
  const row = document.createElement('label')
  row.className = 'row'
  row.textContent = label
  const select = document.createElement('select')
  options.forEach((text) => select.add(new Option(text)))
  select.selectedIndex = value
  select.onchange = () => change(select.selectedIndex)
  row.append(select)
  parent.append(row)
  return select
}
export function panel(heading, kind = '') {
  show(heading)
  dialog.classList.add('studio')
  main.dataset.panel = kind
}
function download() {
  const link = document.createElement('a')
  link.download = 'Zuhause-3-' + new Date().toISOString().slice(0, 10) + '.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify(game)], { type: 'application/json' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}
function navigate(id) {
  const u = new URL(location.href)
  u.searchParams.set('welt', id)
  u.hash = ''
  dialog.close()
  document.body.classList.add('depart')
  setTimeout(
    () => location.replace(u.href),
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260,
  )
}
export function initMenu(ctx) {
  const { view, camera, orbit, shelf, tour, mode } = ctx
  const doors = []
  for (const w of walls)
    w.g.traverse((o) => {
      if (o.userData.action?.door) doors.push(o.userData.action)
    })
  let leaving = false,
    lastError = ''
  game.last = world
  if (local.season !== -1) season(local.season)
  state.weather = local.weather
  view.time = local.sun
  if (mode.managesLighting) {
    // Older island saves also had a redundant copy in the shared array.
    // local.lamps is the last value deliberately saved for this island.
    local.lighting = []
  } else
    lights.forEach((v, i) => {
      v.on = local.lighting[i] ?? v.on
      if (v.design && local.lampDesign?.[i]) Object.assign(v.design, local.lampDesign[i])
    })
  doors.forEach((v, i) => (v.on = local.doors[i] ?? v.on))
  function capture() {
    local.weather = state.weather
    local.sun = view.time
    if (!mode.managesLighting) {
      local.lighting = lights.map((o) => o.on)
      local.lampDesign = lights.map((o) => (o.design ? { ...o.design } : null))
    }
    if (!tour.active) local.doors = doors.map((o) => o.on)
    if (!tour.active && !shelf.active)
      local.view = [
        ctx.room(),
        ...camera.position.toArray(),
        ...orbit.target.toArray(),
        camera.zoom,
      ]
    ctx.sound.capture()
    mode.capture?.()
  }
  function report(e) {
    const text = e.message?.startsWith('Speicher')
      ? e.message
      : 'Speichern nicht möglich. Bitte als Datei exportieren.'
    if (dialog.open) {
      let p = main.querySelector('.save-error')
      if (!p) {
        p = document.createElement('p')
        p.className = 'save-error'
        main.prepend(p)
      }
      p.textContent = text
    } else if (lastError !== text) toast(text)
    lastError = text
  }
  function save(slot = 'auto') {
    if (leaving) return false
    try {
      capture()
      disk.save(game, slot)
      lastError = ''
      return true
    } catch (e) {
      report(e)
      return false
    }
  }
  ctx.save = save
  function restore(data) {
    if (mode.leave && !mode.leave()) return
    if (!confirm('Den laufenden Spielstand durch diese Sicherung ersetzen?')) return
    try {
      disk.save(data, 'auto', true)
      leaving = true
      navigate(data.last)
    } catch (e) {
      report(e)
    }
  }
  function saves() {
    panel('Lokale Spielstände', 'saves')
    main.innerHTML =
      '<p>Die automatische Sicherung gilt für diesen Browser. Die Datei enthält Figuren, Einstellungen und Baufortschritt. Fotos und Musik bleiben an ihrem bisherigen Ort.</p>'
    for (const slot of ['1', '2', '3', 'backup']) {
      let saved
      try {
        saved = disk.read(slot)
      } catch {}
      const row = document.createElement('div')
      row.className = 'row'
      row.textContent =
        (slot === 'backup' ? 'Vorheriger Stand' : 'Platz ' + slot) +
        ' · ' +
        (saved ? new Date(saved.updated).toLocaleString('de-DE') : 'frei')
      const tools = document.createElement('div')
      if (slot !== 'backup')
        button(tools, 'Sichern', () => {
          if ((!saved || confirm('Platz ' + slot + ' überschreiben?')) && save(slot)) saves()
        })
      if (saved) button(tools, 'Laden', () => restore(saved))
      row.append(tools)
      main.append(row)
    }
    button(main, 'Datei exportieren', () => {
      capture()
      download()
    })
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async () => {
      try {
        const f = input.files[0]
        if (!f) return
        if (f.size > 2e6) throw Error()
        restore(parse(await f.text()))
      } catch {
        input.value = ''
        main.querySelector('p').textContent =
          'Diese Datei ist ungültig oder zu groß. Dein Spielstand bleibt erhalten.'
      }
    }
    button(main, 'Datei importieren', () => input.click())
    button(main, 'Zur Weltenauswahl', chooser)
  }
  function chooser() {
    panel('Unsere Welten', 'worlds')
    main.innerHTML = '<div class="landscapes"></div>'
    for (const [id, [name, tag, desc]] of Object.entries(worlds)) {
      const b = button($('.landscapes'), name, () => {
        if (world === id) return dialog.close()
        if (mode.leave && !mode.leave()) return
        if (!save()) return
        leaving = true
        navigate(id)
      })
      b.innerHTML =
        '<div class="landscape"><img src="docs/welten/' +
        id +
        '.jpg" alt=""></div><div><small>' +
        tag +
        '</small><strong>' +
        name +
        '</strong>' +
        desc +
        '</div>'
      if (id === world) b.setAttribute('aria-current', 'true')
    }
    const row = document.createElement('section')
    main.append(row)
    const keys = Object.keys(worlds)
    field(row, 'Startwelt', worldOptions, keys.indexOf(game.preferred), (i) => {
      game.preferred = keys[i]
      save()
    })
    field(row, 'Grafik in dieser Welt', levels, local.quality, (i) => {
      view.setQuality(i)
      save()
    })
    button(main, 'Figuren gestalten', () => ctx.editor())
    button(main, 'Spielstände', saves)
    button(main, 'Klang', ctx.sound.settings)
    button(main, 'App & Zugang', view.appInfo)
    button(main, 'Alle Funktionen', () => $('#tools [aria-label="Menü"]').click())
    if (lastError) report(Error(lastError))
  }
  view.addWorlds = (tools) => button(tools, 'Welten', chooser, 'worlds')
  document.querySelector('header h1').textContent = worlds[world][0]
  document.body.dataset.world = world
  ctx.chooser = chooser
  view.more = (settings) => {
    button(settings, 'Welten', chooser, 'worlds')
    button(settings, 'Figuren', () => ctx.editor())
    button(settings, 'Spielstände', saves)
    button(settings, 'App & Zugang', view.appInfo)
  }
  if (disk.problem) toast('Automatisches Speichern pausiert. Bitte den Spielstand prüfen.')
  setInterval(() => {
    if (!document.hidden) save()
  }, 15000)
  addEventListener('pagehide', () => save())
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) save()
  })
  addEventListener('keydown', (e) => {
    if (dialog.open || shelf.active || tour.active || e.ctrlKey || e.altKey || e.metaKey) return
    if (e.key === 'F2') {
      e.preventDefault()
      chooser()
    }
  })
  ctx.launch = (key) => {
    dialog.close()
    action(key)
  }
}
