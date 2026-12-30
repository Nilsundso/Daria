import * as T from 'three'
import { game, local, world } from './save.js'
import { scene, state, walls } from '../model.js'
import { $, button, main, dialog, toast, title } from '../interface.js'
import { panel, field } from './menu.js'
import { perspective } from './perspective.js'
import { avatar } from './avatar.js'
import { activity, route, walkable, seatAction, catalog, clearSpot } from './plan.js'

const needs = ['Satt', 'Energie', 'Hygiene', 'Spaß', 'Nähe', 'Blase']
const verbs = {
  sit: ['Hinsetzen', 1],
  read: ['Lesen', 3],
  hug: ['Kuscheln', 4],
  sleep: ['Schlafen', 1],
  eat: ['Snack essen', 0],
  cook: ['Kochen', 0],
  dance: ['Tanzen', 3],
  pet: ['Streicheln', 4],
  water: ['Gießen', 3],
  wash: ['Duschen', 2],
  brush: ['Zähne putzen', 2],
  wc: ['Toilette benutzen', 5],
  play: ['Spielen', 3],
  wave: ['Winken', 4],
  drink: ['Trinken', 0],
}
const targets = {
  sofa: ['Sofa', 'sit', 'read', '+hug', 'tv'],
  bed: ['Bett', 'sleep', '+sleep', 'album', 'anniversary'],
  fridge: ['Kühlschrank', 'eat', 'drink', 'cooking'],
  cooking: ['Küche', 'cook', '+cook', 'cooking', 'date'],
  tv: ['Fernseher', 'tv', 'camp', '+sit'],
  music: ['Plattenspieler', 'music', 'spotify', '+dance'],
  games: ['Spieletisch', 'games', 'boards', 'shelf', '+play'],
  plant: ['Gummibaum', 'water'],
  bath: ['Regendusche', 'wash', 'bath'],
  sink: ['Waschbecken', 'brush'],
  wc: ['Bad', 'wc'],
  cow: ['Kühe', 'pet', 'cow', 'quiz'],
  hippo: ['Nilpferde', 'pet', 'hippo', 'quiz'],
}
export function initLife(ctx) {
  const { mode, view, orbit, camera } = ctx
  const obstacles = () => local.furniture.concat(local.layout || [])
  const actors = local.positions.map((p, i) => ({
    i,
    queue: [],
    p: walkable(p[0], p[2], obstacles()) ? [p[0], 0, p[2], p[3]] : [-i, 0, 3.55, 0],
    rig: null,
  }))
  const doors = []
  walls.forEach((w) =>
    w.g.traverse((m) => {
      if (m.userData.action?.door) doors.push(m.userData.action)
    }),
  )
  let follow = false,
    idle = 15,
    groupId = 0
  const bar = document.createElement('section')
  bar.id = 'life'
  bar.className = 'play-ui'
  document.body.append(bar)
  const status = document.createElement('div')
  status.id = 'now'
  function command(label, fn) {
    const b = button(bar, label, fn)
    b.className = 'character'
    return b
  }
  const names = actors.map(({ i }) => command(game.avatars[i].name, () => choose(i)))
  const clock = command('Tagesablauf', settings)
  const pause = command('Pause', () => {
    game.speed = game.speed ? 0 : 1
    refreshBar()
  })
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
      name.textContent = person.name
      name.title = person.name
      name.setAttribute('aria-label', person.name)
      name.style.setProperty('--swatch', person.clothes[person.outfit].top)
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
    const msg = first
      ? (first.path?.length ? 'Unterwegs' : verbs[first.key]?.[0] || 'Gehen') +
        (a.queue.length > 1 ? ' +' + (a.queue.length - 1) : '')
      : feeling
    if (status.textContent !== msg) status.textContent = msg
    if (clock.textContent !== time) clock.textContent = time
  }
  ctx.refresh = () => {
    for (const a of actors) {
      a.rig?.dispose()
      a.rig = null
      if (!local.people) continue
      const rig = (a.rig = avatar(game.avatars[a.i], world, true))
      rig.root.userData.action = 'person' + a.i
      rig.root.position.fromArray(a.p)
      rig.root.rotation.y = a.p[3]
      scene.add(rig.root)
    }
    refreshBar()
  }
  function clear() {
    actors.forEach((a) => {
      a.queue = []
      if (a.rig) {
        a.rig.root.position.fromArray(a.p)
        a.rig.pose(0, 0, 0)
      }
    })
    state.bath = false
    refreshBar()
  }
  function push(key, both = false, where) {
    const sync = both ? ++groupId : null
    const chosen = both ? actors : [actors[game.active]]
    if (chosen.some((a) => a.queue.length >= 8)) return toast('Acht Aktionen warten bereits.')
    for (const a of chosen) a.queue.push({ ...activity(key, a.i, where, local.layout), sync })
    dialog.close()
    report()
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
    button(main, 'Aktionen beenden', () => {
      clear()
      dialog.close()
    })
    const list = document.createElement('p')
    list.textContent =
      who.queue.map((q) => verbs[q.key]?.[0] || 'Gehen').join(' → ') ||
      'Wähle eine Aktion oder tippe auf einen freien Platz.'
    main.append(list)
    for (const k of Object.keys(verbs)) button(main, verbs[k][0], () => push(k))
    for (const k of ['dance', 'cook', 'hug', 'play', 'sleep'])
      button(main, 'Zusammen ' + verbs[k][0].toLowerCase(), () => push(k, true))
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
    if (!local.people) {
      const orig = {
        bed: 'anniversary',
        fridge: 'date',
        sofa: 'tv',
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
      panel(name, 'actions')
      opts.forEach((k) => {
        const both = k.startsWith('+'),
          key = both ? k.slice(1) : k
        if (verbs[key])
          button(main, both ? 'Zusammen ' + verbs[key][0].toLowerCase() : verbs[key][0], () =>
            push(key, both, id),
          )
        else button(main, key === 'camp' ? 'Lagerfeuer' : title(key), () => ctx.launch(key))
      })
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
  function tick(a, dt, t) {
    const q = a.queue[0],
      p = a.p,
      root = a.rig.root
    let speed = 0,
      pose = 'idle',
      progress = 0,
      loc = p
    if (q) {
      if (!q.path) {
        q.path = route([p[0], p[2]], q.at, obstacles())
        if (!q.path) {
          if (q.sync) actors.forEach((b) => (b.queue = b.queue.filter((j) => j.sync !== q.sync)))
          else a.queue.shift()
          toast('Der Weg ist versperrt.')
          return
        }
      }
      if (q.path.length) {
        speed = 1.85
        const [x, z] = q.path[0],
          dx = x - p[0],
          dz = z - p[2]
        const d = Math.hypot(dx, dz),
          step = Math.min(speed * dt, d)
        if (d > 0) {
          p[0] += (dx * step) / d
          p[2] += (dz * step) / d
          p[3] = Math.atan2(dx, dz)
          q.distance = (q.distance || 0) + step
          if (q.distance > 0.68) {
            ctx.sound.play('step')
            q.distance = 0
          }
        }
        if (d <= step + 0.0001) q.path.shift()
        for (const door of doors)
          if (Math.hypot(door.x - p[0], door.z - p[2]) < 1.16) door.on = true
      } else if (q.key === 'go') a.queue.shift()
      else {
        const peer = actors[1 - a.i].queue[0]
        if (!q.sync || q.started || (peer?.sync === q.sync && peer.path?.length === 0)) {
          if (q.sync && !q.started) peer.started = true
          q.started = true
          p[3] = q.at[2]
          const duration = q.key === 'sleep' ? 14 : 7
          q.elapsed = (q.elapsed || 0) + dt
          progress = Math.min(q.elapsed / duration, 1)
          pose = q.key
          if (q.finish) {
            const blend = T.MathUtils.smoothstep(Math.min(progress, 1 - progress), 0, 0.19)
            loc = p.map((n, i) => T.MathUtils.lerp(n, q.finish[i], blend))
          }
          if (pose === 'wash') state.bath = progress < 1
          if (!q.sound) {
            q.sound = true
            if (['cook', 'water', 'pet'].includes(pose)) ctx.sound.play(pose)
          }
          const need = verbs[pose][1]
          game.needs[a.i][need] = Math.min(100, game.needs[a.i][need] + dt * 8)
          if (progress === 1) {
            if (q.sync && a.i === 0) game.bond = Math.min(99999, game.bond + 1)
            a.queue.shift()
          }
        }
      }
    }
    if (q && Math.floor(t * 8) !== Math.floor((t - dt) * 8)) state.shadows = true
    root.position.fromArray(loc)
    root.rotation.y +=
      Math.atan2(Math.sin(loc[3] - root.rotation.y), Math.cos(loc[3] - root.rotation.y)) *
      Math.min(1, dt * 11)
    a.rig.pose(t, dt, speed, pose, progress)
  }
  let elapsed = 0
  ctx.relocate = () => {
    for (const a of actors) {
      const pos = clearSpot(a.p[0], a.p[2], obstacles(), actors[1 - a.i].p)
      if (!pos) continue
      a.p[0] = pos[0]
      a.p[2] = pos[1]
      a.rig?.root.position.fromArray(a.p)
    }
  }
  ctx.relocate()
  ctx.cancelActions = clear
  ctx.step = (dt) => {
    if (!local.people || mode.editing) return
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
      tick(a, step, elapsed)
    }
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
  mode.capture = () => (local.positions = actors.map((a) => [...a.p]))
  ctx.people = () => actors.map((a) => a.p)
}
