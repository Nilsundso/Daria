import * as T from 'three'
import { game, local, world } from './save.js'
import { scene, state, walls, rooms } from '../model.js'
import { $, button, main, dialog, toast, title } from '../interface.js'
import { personalMenu } from './personal.js'
import { panel, field } from './menu.js'
import { perspective, detailButton } from './perspective.js'
import { avatar } from './avatar.js'
import { portrait } from './portrait.js'
import { cuddleHands, danceHands, joinHands } from './contacts.js'
import { kitchen } from './kitchen.js'
import { kitchenAudio } from './kitchen-sound.js'
import { routine, turn, restoreAgenda } from './routine.js'
import { verbs, snacks, captureAgenda, seated, pairedOnly, duration } from './orders.js'
import { snackPose, prepareSnack, eaten } from './snack.js'
import { cinema } from './cinema.js'
import { approach } from './seating.js'
import { atBed, bedPose } from './bed.js'
import { walkingPose } from './gait.js'
import { dancePose, stepRoom } from './dance.js'
import { bakingPose } from './baking.js'
import { servingPose } from './serving.js'
import { portionPose } from './portion.js'
import { storeDinner, eatDinner, atTable, recipeTitle, baked } from './meals.js'
import { activity, walkable, seatAction, catalog, clearSpot, ovenClear } from './plan.js'

const needs = ['Satt', 'Energie', 'Hygiene', 'Spaß', 'Nähe', 'Blase']
const targets = {
  sofa: ['Sofa', 'sit', 'read', '+hug', '+hold', '+film', 'tv'],
  bed: ['Bett', 'sleep', '+sleep', 'rest', 'bedRead', '+cuddle', 'album', 'anniversary'],
  fridge: ['Kühlschrank', 'snack', 'drink', '+dine', 'cooking', 'date'],
  cooking: ['Küche', 'cook', '+cook', '+dine', 'cooking', 'date'],
  supper: ['Essen für zwei', '+dine', 'date', 'cooking'],
  tv: ['Fernseher', '+film', 'tv', 'camp', '+sit'],
  music: ['Plattenspieler', 'music', 'spotify', '+dance', '+hold'],
  nook: ['Lesesessel', 'nook', 'music', 'spotify', '+dance', '+hold'],
  pages: ['Unser Buch', 'nook', 'games', 'boards', 'shelf', '+play'],
  games: ['Spieletisch', 'games', 'boards', 'shelf', '+play'],
  plant: ['Gummibaum', 'water'],
  bath: ['Regendusche', 'wash', 'bath'],
  sink: ['Waschbecken', 'brush'],
  wc: ['Bad', 'wc'],
  cow: ['Kühe', 'pet', 'cow', 'quiz'],
  hippo: ['Nilpferde', 'pet', 'hippo', 'quiz'],
}
const pairedLabel = (k) =>
  k === 'film'
    ? 'Kino zu zweit'
    : k === 'cuddle'
    ? 'Zusammen im Bett kuscheln'
    : k === 'hold'
    ? verbs[k][0]
    : 'Zusammen ' + verbs[k][0].toLowerCase()
export function initLife(ctx) {
  const { mode, view, orbit, camera } = ctx
  const obstacles = () => local.furniture.concat(local.layout || [])
  const actors = local.positions.map((p, i) => ({
    i,
    queue: [],
    p: walkable(p[0], p[2], obstacles()) ? [p[0], 0, p[2], p[3]] : [-i, 0, 3.55, 0],
    rig: null,
  }))
  const surface = world === 'traum' ? 1.015 : 0.963
  const drawKitchen = kitchen(mode, surface)
  ctx.kitchenAudio = kitchenAudio(actors)
  const reserved = () => actors[0].queue.filter((q) => q.key === 'dine').length
  const dinnersLeft = () => (local.dinners || 0) - reserved()
  function taskName(q, index = 0) {
    const verb = verbs[q.key]?.[0] || 'Gehen'
    if (q.snack) return verb + ' · ' + snacks[q.snack]
    const title = recipeTitle(
      q.key === 'dine' || q.key === 'serve' ? atTable(local, index) : q.recipe,
    )
    return title ? verb + ' · ' + title : verb
  }
  const doors = []
  walls.forEach((w) =>
    w.g.traverse((m) => {
      if (m.userData.action?.door) doors.push(m.userData.action)
    }),
  )
  const flow = routine(actors, obstacles, {
    walk(a) {
      for (const door of doors)
        if (!door.on && Math.hypot(door.x - a.p[0], door.z - a.p[2]) < 1.16) door.on = true
    },
    step: () => ctx.sound.play('step'),
    blocked: (q) =>
      toast(
        q.key === 'serve'
          ? 'Weg versperrt · Die Mahlzeit bleibt am Tisch bereit.'
          : 'Der Weg ist versperrt.',
      ),
    begin(a, q) {
      if (q.key === 'wash') state.bath = true
      if (q.key === 'snackPrep') ctx.sound.play('door')
      if ((!q.sync || a.i === 0) && ['water', 'pet'].includes(q.key)) ctx.sound.play(q.key)
    },
    perform(a, q, dt) {
      if (['snackPrep', 'dine', 'serve', 'prepare', 'portion'].includes(q.key)) return
      const need = q.sync && q.key === 'cook' ? 3 : verbs[q.key][1]
      const amount =
        q.key === 'eat' && q.carrying
          ? duration(q) * (eaten(q.progress) - eaten(q.progress - dt / duration(q)))
          : dt
      game.needs[a.i][need] = Math.min(100, game.needs[a.i][need] + amount * 8)
    },
    end(a, q) {
      if (q.key === 'wash') state.bath = false
      state.shadows = true
    },
    followUp(q) {
      if (q.key === 'prepare') {
        const blocked = !ovenClear(obstacles())
        return actors.map((a) => ({
          ...activity(blocked ? 'cook' : 'bake', a.i),
          recipe: q.recipe,
          unload: !blocked,
          hob: blocked && !a.i,
        }))
      }
      if (!['cook', 'bake', 'portion'].includes(q.key)) return
      const items = obstacles()
      if (q.key !== 'portion') {
        const places = actors.map((a) => ({ ...activity('portion', a.i), recipe: q.recipe }))
        if (places.every(({ at }) => walkable(at[0], at[1], items))) return places
      }
      if (local.dinners) return
      const targets = actors.map((a) => activity('serve', a.i))
      // Older layouts may occupy the serving area. Keep their direct service.
      if (!targets.every(({ at }) => walkable(at[0], at[1], items))) return
      if (storeDinner(local, q.recipe)) return targets
    },
    moment(q) {
      game.bond = Math.min(99999, game.bond + 1)
      if (['cook', 'bake', 'portion'].includes(q.key)) {
        if (!storeDinner(local, q.recipe)) return toast('Kein Platz für weitere Mahlzeiten.')
        toast(
          (recipeTitle(q.recipe) || 'Essen für zwei') +
            (local.dinners === 1 ? ' · Am Esstisch serviert' : ' · Fertig für später'),
        )
      } else if (q.key === 'serve') {
        toast((recipeTitle(atTable(local)) || 'Essen für zwei') + ' · Am Esstisch serviert')
      } else if (q.key === 'dine') {
        if (!eatDinner(local)) return
        for (const n of game.needs) n[0] = Math.min(100, n[0] + 56)
      }
    },
  })
  let follow = false,
    idle = 15,
    groupId = 0
  const bar = document.createElement('section')
  bar.id = 'life'
  bar.className = 'play-ui'
  document.body.append(bar)
  const status = document.createElement('div')
  status.id = 'now'
  status.setAttribute('role', 'status')
  status.setAttribute('aria-atomic', 'true')
  let lastPercent = -1
  function command(label, fn) {
    const b = button(bar, label, fn)
    b.className = 'character'
    return b
  }
  const names = actors.map(({ i }) => command(game.avatars[i].name, () => choose(i)))
  const portraits = names.map((name) => {
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    name.prepend(canvas)
    return canvas
  })
  const clock = command('Tagesablauf', settings)
  const pause = command('Pause', () => {
    game.speed = game.speed ? 0 : 1
    refreshBar()
  })
  const project = cinema(bar, actors, obstacles, game, () => pause.click())
  bar.append(status)
  const tool = button($('#camera'), 'Figuren und Alltag', settings, 'people', false)
  function choose(i) {
    game.active = i
    refreshBar()
  }
  function refreshBar() {
    bar.hidden = !local.people
    tool.setAttribute('aria-pressed', String(local.people))
    for (const a of actors) {
      const person = game.avatars[a.i],
        name = names[a.i]
      name.querySelector('span').textContent = person.name
      name.title = person.name
      name.setAttribute('aria-label', person.name)
      name.setAttribute('aria-pressed', String(game.active === a.i))
      if (a.rig) a.rig.active.visible = a.i === game.active
    }
    pause.textContent = game.speed ? 'Ⅱ' : '▶'
    pause.title = game.speed ? 'Pause' : 'Weiter'
    pause.setAttribute('aria-label', pause.title)
    report()
  }
  function report() {
    const a = actors[game.active],
      first = a.queue[0]
    const time = [Math.trunc(game.minutes / 60), Math.floor(game.minutes % 60)]
      .map((n) => String(n).padStart(2, '0'))
      .join('∶')
    const feeling =
      game.energy && Math.min(...game.needs[a.i]) < 28 ? 'Pause gefällig?' : 'Zufrieden'
    const transient = {
      walk: first?.carrying
        ? 'Snack zum Sofa tragen'
        : first?.key === 'serve'
        ? 'Zum Esstisch'
        : 'Unterwegs',
      yield: 'Macht Platz',
      wait: first?.sync ? 'Wartet auf ' + game.avatars[1 - a.i].name : 'Wartet kurz',
      stop: 'Beendet Aktion',
    }
    const msg =
      (transient[a.status] || (first ? (first.started ? taskName(first) : 'Unterwegs') : feeling)) +
      (a.queue.length > 1 ? ' +' + (a.queue.length - 1) : '')
    if (status.dataset.phase !== a.status) status.dataset.phase = a.status
    const percent = first?.started ? Math.floor(first.progress * 100) : 0
    if (percent !== lastPercent) {
      status.style.setProperty('--completion', percent + '%')
      lastPercent = percent
    }
    if (status.textContent !== msg) {
      status.textContent = msg
      status.title = msg
    }
    if (clock.textContent !== time) clock.textContent = time
  }
  ctx.refresh = () => {
    for (const a of actors) {
      a.rig?.dispose()
      a.rig = null
      if (!local.people) continue
      portrait(portraits[a.i], game.avatars[a.i], world === 'zuhause')
      const rig = (a.rig = avatar(game.avatars[a.i], world, true))
      rig.root.userData.action = 'person' + a.i
      rig.root.position.fromArray(a.p)
      rig.root.rotation.y = a.p[3]
      scene.add(rig.root)
    }
    if (local.people) drawActors(0)
    else drawKitchen(actors, false)
    refreshBar()
  }
  function clear() {
    flow.clear()
    actors.forEach((a) => {
      moveChair(a.i)
      if (a.rig) {
        a.rig.root.position.fromArray(a.p)
        a.rig.root.rotation.y = a.p[3]
        a.rig.pose(0, 0, 0)
        snackPose(a.rig)
      }
    })
    state.bath = false
    rooms[2].tidyBed(0)
    rooms[2].quilts?.forEach((cover) => cover(0))
    rooms[2].pillows?.forEach((pillow) => pillow(0))
    project()
    rooms[0].fridge.set(0)
    drawKitchen(actors, local.people && !!local.dinners, atTable(local))
    refreshBar()
  }
  view.prepareRecipe = () =>
    local.people && !mode.editing
      ? (recipe) => push(baked(recipe) ? 'prepare' : 'cook', true, null, { recipe })
      : null
  function push(key, both = false, where, { recipe, snack } = {}) {
    if (baked(recipe) && !ovenClear(obstacles()))
      return toast('Bitte zuerst die Fläche vor dem Backofen freiräumen.')
    if (key === 'dine' && dinnersLeft() < 1) return toast('Das Essen ist schon eingeplant.')
    const sync = both ? ++groupId : null
    const chosen = both ? actors : [actors[game.active]]
    if (chosen.some((a) => a.queue.length >= 8)) return toast('Acht Aktionen warten bereits.')
    for (const a of chosen)
      a.queue.push({ ...activity(key, a.i, where, local.layout), sync, recipe, snack })
    dialog.close()
    if (recipe) toast(recipeTitle(recipe) + ' · Zum Tagesablauf hinzugefügt')
    if (snack) toast(snacks[snack] + ' · Zum Tagesablauf hinzugefügt')
    report()
  }
  function chooseSnack(back, returnTo) {
    panel('Snack für ' + game.avatars[game.active].name, 'actions')
    for (const [snack, label] of Object.entries(snacks))
      button(main, label, () => push('snackPrep', false, null, { snack }))
    button(main, back, returnTo)
  }
  function settings() {
    panel('Figuren und Alltag', 'life')
    button(main, 'Figuren gestalten', ctx.editor)
    button(main, local.people ? 'Figuren ausblenden' : 'Figuren einblenden', () => {
      mode.eyes(false)
      local.people = !local.people
      clear()
      ctx.refresh()
      ctx.save()
      dialog.close()
    })
    field(
      main,
      'Wände',
      ['Automatisch', 'Vollständig', 'Abgesenkt', 'Nur Sockel'],
      local.walls,
      (v) => {
        local.walls = v
        ctx.save()
      },
    )
    if (!local.people) return
    const who = actors[game.active]
    const label = document.createElement('h3')
    label.textContent = game.avatars[game.active].name + ' · ' + game.bond + ' gemeinsame Momente'
    main.append(label)
    field(
      main,
      'Zeit',
      ['Pause', 'Einfach', 'Doppelt', 'Vierfach'],
      [0, 1, 2, 4].indexOf(game.speed),
      (i) => {
        game.speed = [0, 1, 2, 4][i]
        refreshBar()
      },
    )
    field(
      main,
      'Eigene Entscheidungen',
      ['Aus', 'An'],
      +game.autonomy,
      (i) => (game.autonomy = !!i),
    )
    field(main, 'Bedürfnisse', ['Freies Spiel', 'Anzeigen'], +game.energy, (i) => {
      game.energy = !!i
      settings()
    })
    if (game.energy)
      needs.forEach((s, i) => {
        const row = document.createElement('label')
        row.className = 'row'
        row.textContent = s
        const meter = document.createElement('meter')
        meter.max = 100
        meter.value = game.needs[game.active][i]
        row.append(meter)
        main.append(row)
      })
    button(main, follow ? 'Kamera lösen' : 'Figur folgen', () => {
      if (mode.eye) mode.eyes(false)
      follow = !follow
      if (follow) {
        ctx.free()
        view.zoom(3 / camera.zoom)
      }
      dialog.close()
    })
    button(main, mode.eye ? 'Außenansicht' : 'Ich-Perspektive', () => {
      dialog.close()
      mode.eyes(!mode.eye)
    })
    const list = document.createElement('ol')
    list.className = 'routine'
    list.setAttribute('aria-label', 'Aktionen von ' + game.avatars[game.active].name)
    main.append(list)
    let serving = 0
    for (const [i, q] of who.queue.entries()) {
      const row = document.createElement('li')
      const label = document.createElement('span')
      const verb = taskName(q, serving)
      if (q.key === 'dine') serving++
      label.textContent = (q.sync ? 'Zu zweit · ' : '') + verb
      if (q.started) {
        const progress = document.createElement('progress')
        progress.max = 1
        progress.value = q.progress
        progress.setAttribute('aria-label', verb)
        label.append(progress)
      }
      row.append(label)
      const stop = button(row, q.cancelled ? 'Wird beendet' : 'Abbrechen', () => {
        flow.cancel(q)
        if (['serve', 'portion', 'eat', 'snackPrep'].includes(q.key)) drawActors(0)
        if (q.key === 'film' && q.started) project()
        settings()
        report()
      })
      stop.setAttribute('aria-label', i + 1 + '. ' + verb + ' abbrechen')
      stop.disabled = !!q.cancelled
      list.append(row)
    }
    if (!who.queue.length) {
      const hint = document.createElement('p')
      hint.textContent = 'Wähle eine Aktion oder tippe auf einen freien Platz.'
      main.append(hint)
    }
    button(main, 'Aktionen beenden', () => {
      clear()
      dialog.close()
    })
    if (dinnersLeft() > 0) {
      const supper = document.createElement('p')
      supper.textContent =
        dinnersLeft() === 1
          ? 'Eine Mahlzeit für zwei ist fertig.'
          : dinnersLeft() + ' Mahlzeiten für zwei sind fertig.'
      const next = recipeTitle(atTable(local, reserved()))
      if (next) supper.textContent += ' Als Nächstes gibt es ' + next + '.'
      main.append(supper)
      button(main, 'Zusammen essen', () => push('dine', true))
    }
    for (const k of Object.keys(verbs)) {
      if (pairedOnly(k) || (k === 'nook' && world !== 'traum')) continue
      button(main, verbs[k][0], () => {
        if (k === 'snackPrep') chooseSnack('Zurück zum Tagesablauf', settings)
        else push(k)
      })
    }
    for (const k of ['hold', 'dance', 'cook', 'film', 'hug', 'play', 'sleep', 'cuddle'])
      button(main, pairedLabel(k), () => push(k, true))
  }
  function seat(id) {
    const index = +id.slice(1),
      f = local.furniture[index],
      a = actors[game.active]
    panel(catalog[f.kind][0], 'seat')
    for (const k of ['sit', 'read', 'play'])
      button(main, verbs[k][0], () => {
        if (a.queue.length >= 8) return toast('Acht Aktionen warten bereits.')
        const action = seatAction(f, a.i, k, obstacles(), [a.p[0], a.p[2]])
        if (!action) {
          dialog.close()
          return toast('Der Zugang ist blockiert. Stelle das Möbel etwas freier.')
        }
        if (f.kind !== 2 && actors[1 - a.i].queue.some((q) => q.seat === index)) {
          dialog.close()
          return toast('Hier sitzt schon jemand.')
        }
        a.queue.push({ ...action, seat: index })
        dialog.close()
        report()
      })
    button(main, 'Umstellen', () => {
      dialog.close()
      mode.buildClick(id)
    })
  }
  function lamp(o) {
    panel('Lampe', 'lighting')
    button(main, o.on ? 'Ausschalten' : 'Einschalten', () => {
      o.on = !o.on
      ctx.sound.play('click')
      ctx.save()
      dialog.close()
    })
    for (const [text, k, type] of [
      ['Lichtfarbe', 'tint', 'color'],
      ['Helligkeit', 'level', 'range'],
    ]) {
      const row = document.createElement('label')
      row.className = 'row'
      row.textContent = text
      const input = document.createElement('input')
      input.type = type
      if (type === 'range') Object.assign(input, { min: 0, max: 2, step: 0.05 })
      input.value = o.design[k]
      input.oninput = () => {
        o.design[k] = type === 'range' ? input.valueAsNumber : input.value
        o.on = true
      }
      row.append(input)
      main.append(row)
    }
    button(main, 'Übernehmen', () => {
      ctx.save()
      dialog.close()
    })
  }
  function interact(id, hit, e) {
    if (id?.design && !mode.editing && world === 'traum') {
      lamp(id)
      return true
    }
    if (
      !mode.editing &&
      local.people &&
      /^f[0-9]+$/.test(id) &&
      local.furniture[+id.slice(1)].kind <= 2
    ) {
      seat(id)
      return true
    }
    if (mode.buildClick?.(id, hit, e)) return true
    // A real tap opens the personal choices. The follow-up without a
    // pointer goes straight to the existing simulation and camera controls.
    if (e && typeof id === 'string') {
      const more = local.people && targets[id] ? () => interact(id) : null
      if (personalMenu(ctx, id, e, more)) return true
    }
    if (!local.people) {
      const orig = {
        bed: 'anniversary',
        fridge: 'date',
        sofa: 'tv',
        nook: 'music',
        pages: 'games',
        plant: 'secret',
        wc: 'bath',
        sink: 'bath',
      }[id]
      if (orig) {
        ctx.launch(orig)
        return true
      }
      return false
    }
    if (id === 'person0' || id === 'person1') {
      choose(+id.slice(-1))
      settings()
      return true
    }
    if (targets[id]) {
      const [name, ...opts] = targets[id]
      panel(id === 'supper' ? recipeTitle(atTable(local)) || name : name, 'actions')
      if (id === 'pages') detailButton(view, 'pages')
      opts.forEach((k) => {
        const both = k.startsWith('+'),
          key = both ? k.slice(1) : k
        if (key === 'dine' && dinnersLeft() < 1) return
        if (key === 'snack')
          return button(main, 'Snack auswählen', () =>
            chooseSnack('Zurück zum Kühlschrank', () => interact('fridge')),
          )
        if (key === 'cooking' && id === 'cooking')
          return button(main, 'Rezept auswählen', () => ctx.launch(key))
        if (verbs[key])
          button(main, both ? pairedLabel(key) : verbs[key][0], () => push(key, both, id))
        else button(main, key === 'camp' ? 'Lagerfeuer' : title(key), () => ctx.launch(key))
      })
      if (['cooking', 'supper', 'fridge', 'music', 'bed'].includes(id)) detailButton(view, id)
      if (id === 'pages' || id === 'nook') detailButton(view, 'nook')
      if (id === 'music' || id === 'nook') detailButton(view, 'dance')
      if (id === 'games') detailButton(view, 'pages')
      if (id === 'cooking') {
        detailButton(view, 'oven')
        detailButton(view, 'stations')
      }
      return true
    }
    if (typeof id === 'number' && hit?.point.y < 0.2) {
      const { x, z } = hit.point,
        a = actors[game.active]
      if (!walkable(x, z, obstacles())) toast('Wähle eine freie Stelle.')
      else if (a.queue.length < 8) a.queue.push({ key: 'go', at: [x, z, 0] })
      return true
    }
    return false
  }
  ctx.interact = interact
  ctx.label = (id) =>
    id === 'person0' || id === 'person1'
      ? game.avatars[+id.slice(-1)].name
      : targets[id]?.[0] || mode.label?.(id)
  function moveChair(i, distance = 0) {
    const chair = rooms[1].chairs?.[i]
    if (chair) chair.position.z = (i ? 1 : -1) * (0.89 + distance)
  }
  function animate(a, dt, t) {
    const q = a.queue[0],
      p = a.p,
      root = a.rig.root
    const action = q?.started ? (q.key === 'nook' ? 'read' : q.key) : 'idle'
    const progress = q?.progress || 0
    // Breathing, gaze and hand contacts share the saved action clock.
    const poseTime = ['read', 'snackPrep', 'eat', 'dine', 'cook', 'prepare', 'bake', 'film'].includes(
      action,
    )
      ? q.elapsed
      : t
    if ((q || a.distance) && Math.floor(t * 8) !== Math.floor((t - dt) * 8)) state.shadows = true
    const oven = (action === 'cook' || action === 'bake') && a.i === 0 && baked(q.recipe) && !q.hob
    if (atBed(action)) {
      const m = a.rig.dimensions
      const frame = bedPose(p, q.finish, progress, m, a.i ? -1 : 1, action)
      root.position.set(frame.x, frame.height - m.upper - m.lower - m.ankle, frame.z)
      root.rotation.y = frame.yaw
      a.rig.pose(Math.min(q.elapsed, duration(q) - q.elapsed), dt, 0, action, progress, frame)
      return frame
    }
    if (action === 'dance') {
      q.space ??= stepRoom(q.sync ? actors.map((a) => a.p) : [p], obstacles())
      const m = a.rig.dimensions
      const frame = dancePose(p, q.at[2], progress, m, q.space)
      root.position.set(frame.x, frame.height - m.upper - m.lower - m.ankle, frame.z)
      root.rotation.y = frame.yaw
      a.dance = frame
      a.rig.pose(q.elapsed, dt, 0, action, progress, frame)
      return
    }
    if (action === 'serve' || action === 'portion') {
      const m = a.rig.dimensions
      const frame =
        action === 'portion'
          ? portionPose(p, a.i, progress, m)
          : servingPose(p, a.i, progress, m, surface)
      root.position.set(frame.x, frame.height - m.upper - m.lower - m.ankle, frame.z)
      root.rotation.y = frame.yaw
      a.rig.pose(q.elapsed, dt, 0, action, progress, frame)
      return
    }
    if (q?.started && q.finish && (oven || seated(action))) {
      const m = a.rig.dimensions
      const seatingTime =
        action === 'film' ? Math.min(0.5, q.elapsed / 7, (duration(q) - q.elapsed) / 7) : progress
      const frame = oven
        ? bakingPose(p, progress, m, q)
        : approach(p, q.finish, seatingTime, action === 'dine', m)
      moveChair(a.i, frame.chair)
      root.position.set(frame.x, frame.height - m.upper - m.lower - m.ankle, frame.z)
      root.rotation.y = frame.yaw
      a.rig.pose(poseTime, dt, 0, action, progress, frame)
      return
    }
    moveChair(a.i)
    if (action === 'snackPrep') {
      root.position.fromArray(p)
      prepareSnack(a.rig, q, rooms[0].fridge)
      return
    }
    if (a.track && (a.status === 'walk' || a.status === 'yield')) {
      const frame = walkingPose(a.track, a.rig.dimensions)
      root.position.fromArray(p)
      root.rotation.y = frame.yaw
      a.rig.pose(t, dt, dt ? a.distance / dt : 0, 'idle', 0, frame)
      return
    }
    const blend =
      q?.started && q.finish ? T.MathUtils.smoothstep(Math.min(progress, 1 - progress), 0, 0.19) : 0
    const yaw = blend ? p[3] + turn(p[3], q.finish[3]) * blend : p[3]
    root.position.fromArray(p)
    if (blend) {
      root.position.x += blend * (q.finish[0] - p[0])
      root.position.y += blend * (q.finish[1] - a.rig.support(q.key) - p[1])
      root.position.z += blend * (q.finish[2] - p[2])
    }
    if (dt) root.rotation.y += turn(root.rotation.y, yaw) * (1 - Math.exp(-dt * 13))
    else root.rotation.y = yaw
    a.rig.pose(poseTime, dt, 0, action, progress)
  }
  let elapsed = 0
  function drawActors(step) {
    let preparing = false,
      clearBed = 0,
      cuddle = 0
    for (const a of actors) {
      const bed = animate(a, step, elapsed)
      rooms[2].quilts?.[a.i](bed?.cover ?? 0, a.rig.dimensions)
      rooms[2].pillows?.[a.i](bed?.pillow ?? 0, a.queue[0]?.key)
      if (bed) {
        clearBed = Math.max(clearBed, bed.clear)
        if (a.queue[0].key === 'cuddle') cuddle = bed.weight
      }
      const q = a.queue[0]
      if (q?.key === 'snackPrep' && q.started) {
        preparing = true
      } else snackPose(a.rig, q)
    }
    const shared = actors[0].queue[0]
    rooms[2].tidyBed(clearBed, shared?.key === 'cuddle' && shared.started)
    if (cuddle) cuddleHands(actors[0].rig, actors[1].rig, cuddle)
    if (!preparing) rooms[0].fridge.set(0)
    drawKitchen(actors, !!local.dinners, atTable(local))
    project(shared)
    if (shared?.started && shared.sync && shared.key === 'dance') {
      const { weight, sway } = actors[0].dance
      danceHands(actors[0].rig, actors[1].rig, weight, sway)
    }
    if (shared?.started && shared.sync && (shared.key === 'hold' || shared.key === 'hug')) {
      const progress = Math.min(shared.progress, 1 - shared.progress)
      joinHands(
        actors[0].rig,
        actors[1].rig,
        T.MathUtils.smoothstep(progress, shared.key === 'hug' ? 0.175 : 0.13, 0.29),
        shared.key === 'hug',
      )
    }
  }
  ctx.relocate = () => {
    flow.invalidate()
    for (const a of actors) {
      const pos = clearSpot(a.p[0], a.p[2], obstacles(), actors[1 - a.i].p)
      if (!pos) continue
      a.p[0] = pos[0]
      a.p[2] = pos[1]
      a.rig?.root.position.fromArray(a.p)
    }
  }
  ctx.relocate()
  if (local.agenda) {
    groupId = restoreAgenda(actors, local)
    // Show an already active pose even while the clock is paused.
    // Restoring an action must not replay its sound or award another moment.
    if (actors.some((a) => a.queue[0]?.key === 'wash' && a.queue[0].started)) state.bath = true
  }
  ctx.cancelActions = clear
  ctx.step = (dt) => {
    if (!local.people || mode.editing || !Number.isFinite(dt) || dt <= 0) return
    if (!game.speed) return
    const step = dt * game.speed
    elapsed += step
    game.minutes = (game.minutes + step * 1.5) % 1440
    idle -= step
    for (const a of actors) {
      const values = game.needs[a.i]
      if (game.energy)
        values.forEach((n, i) => (values[i] = Math.max(0, n - step * (0.085 + 0.008 * i))))
      if (game.autonomy && idle <= 0 && !a.queue.length) {
        const hobby = [
          'wave',
          'dance',
          'read',
          'pet',
          'water',
          'sit',
          'play',
          'dance',
          'cook',
          'play',
        ][game.avatars[a.i].trait]
        const key =
          game.energy && Math.min(...values) < 36
            ? ['eat', 'sleep', 'wash', 'play', 'wave', 'wc'][values.indexOf(Math.min(...values))]
            : hobby
        a.queue.push(activity(key, a.i, null, local.layout))
      }
    }
    flow.advance(step)
    drawActors(step)
    if (idle < 0) idle = 25
    if (follow) {
      const d = new T.Vector3().copy(actors[game.active].rig.root.position)
      d.y = 1
      d.sub(orbit.target).multiplyScalar(Math.min(1, dt * 6))
      camera.position.add(d)
      orbit.target.add(d)
    }
    report()
  }
  orbit.addEventListener('start', () => (follow = false))
  ctx.stopFollowing = () => (follow = false)
  perspective(ctx, actors)
  mode.capture = () => {
    local.positions = actors.map((a) => {
      const position = [...a.p]
      // On bends the body already faces the next step, while the
      // route still faces the current grid edge. Restore the visible
      // heading so a paused tray doesn't rotate after a world switch.
      // Started actions reconstruct their poses from the arrival angle.
      if (a.rig && !a.queue[0]?.started && ['walk', 'yield', 'wait'].includes(a.status)) {
        position[3] = a.rig.root.rotation.y
      }
      return position
    })
    const agenda = captureAgenda(actors)
    if (agenda) local.agenda = agenda
    else delete local.agenda
  }
  ctx.people = () => actors.map((a) => a.p)
}
