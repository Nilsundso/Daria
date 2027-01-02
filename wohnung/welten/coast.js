import * as T from 'three'
import { scene, state, lights, pick } from '../model.js'
import { $, button, toast, main, dialog, title } from '../interface.js'
import { local, game } from './save.js'
import { panel, field as choice } from './menu.js'
import { personalMenu } from './personal.js'
import { link } from './paired.js'
import { avatar } from './avatar.js'
import { farm, library } from './farm.js'
import { tiles } from './chunks.js'
import { swatch } from './pixels.js'
import { selectable, collectable, assignSlot } from './blocks.js'
import { workshop } from './workshop.js'
import { blocks, unit, landscape, move, cell, overlaps, craft, recipes } from './voxel.js'

const V = T.Vector3
function pointOf(hit) {
  // Every triangle belongs to exactly one block. Its centre also identifies
  // that block for clicks on seams where the ray lies on two grid planes.
  const { a, b, c, normal } = hit.face
  const position = hit.object.geometry.attributes.position
  return [0, 1, 2].map((axis) => {
    const mean = (position.getComponent(a, axis) + position.getComponent(b, axis) +
      position.getComponent(c, axis)) / 3
    return cell(mean - normal.getComponent(axis) * 0.002)
  })
}
const home = (i) => [-i, 0, i ? 3.25 : 3.55, 0]
const tints = {
  door: 'Tür bewegen',
  lamp: 'Laternen schalten',
  craft: 'Werkbank',
  sofa: 'Sofa',
  anniversary: 'Bett',
  cooking: 'Kochideen',
  music: 'Plattenspieler',
  album: 'Fotoalbum',
  date: 'Date-Ideen',
  games: 'Spieletisch',
  countdown: '18. August',
  water: 'Am Wasser',
  sign: 'Wegweiser',
  oven: 'Backofen',
  hatch: 'Falltür',
  chest: 'Vorratstruhe',
  tv: 'Heimkino',
  calendar: 'Fotokalender',
  bath: 'Dusche',
  spotify: 'Spotify',
  secret: 'Herz',
  pc: 'PC',
  ps5: 'PlayStation',
  switch: 'Switch',
  switch2: 'Switch 2',
}
export function createCoast() {
  const collaborative = new URLSearchParams(globalThis.location?.search).get('lokal') === '1'
  const edits = { ...local.changes },
    field = landscape(edits)
  const hot = (local.hotbar ??= [1, 2, 4, 6, 7, 10, 12, 8])
  assignSlot(hot, local.selected)
  local.stash ??= {}
  local.signs ??= {}
  let session, tools, targetName
  const playing = () => session?.seat >= 0
  const lantern = { on: local.lamps },
    chunks = tiles(field, edits, lantern)
  const camera = new T.PerspectiveCamera(68, 1, 0.036, 80)
  const fog = new T.Fog(0xcbe5dd, 12, 26)
  const actors = local.positions.map((p) => ({
    p: [...p],
    v: 0,
    moving: 0,
    fly: local.flight,
    height: 1.88,
  }))
  const index = () => (playing() ? session.seat : game.active)
  const active = () => actors[index()]
  let pets,
    screen,
    pitch = local.pitch ?? -0.11,
    third = local.third ?? false,
    mode = 'use',
    drag,
    renderUI,
    ctx
  const keys = new Set()
  let pad = null
  const outline = new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry(0.507, 0.507, 0.507)),
    new T.LineBasicMaterial({ color: 0xfff0a3 }),
  )
  outline.visible = false
  const ray = new T.Raycaster()
  // One switch for every island lantern. The room server owns the shared
  // value. Its transient state must not enter the apartment's lighting array.
  function toggleLights() {
    if (playing()) {
      if (!session.lights()) toast('Bauraum getrennt.')
      return
    }
    lantern.on = !lantern.on
    ctx.sound.play('click')
    ctx.save()
  }
  const api = {
    managesLighting: true,
    walking: false,
    controller({ x, y, vx, vy, dt, held, edge }) {
      pad = new Set()
      if (x < -0.25) pad.add('KeyA')
      if (x > 0.25) pad.add('KeyD')
      if (y < -0.25) pad.add('KeyW')
      if (y > 0.25) pad.add('KeyS')
      if (held[0]) pad.add('Space')
      if (held[10]) pad.add('KeyR')
      if (held[6]) pad.add('ShiftLeft')
      active().p[3] = T.MathUtils.euclideanModulo(active().p[3] - vx * dt * 2.7, Math.PI * 2)
      pitch = T.MathUtils.clamp(pitch - vy * dt * 2, -1.5, 1.5)
      if (edge(1)) walk(false)
      else if (edge(2)) inventory()
      else if (edge(3)) fly()
      else if (edge(7)) use(aim(), mode)
      else if (edge(5) || edge(4))
        select(hot[(hot.indexOf(local.selected) + (edge(5) ? 1 : 7)) % 8])
    },
    build() {
      lights.push(lantern)
      screen = library()
      pets = farm()
    },
    preview() {
      chunks.center(0, 0, 3, true)
    },
    resize() {
      camera.aspect = innerWidth / innerHeight
      camera.updateProjectionMatrix()
    },
    capture() {
      local.pitch = pitch
      local.third = third
      if (playing()) return
      local.changes = { ...edits }
      local.positions = actors.map((a) => [...a.p])
      local.lamps = lantern.on
    },
    release() {
      if (api.walking) walk(false)
    },
    leave() {
      return (
        !playing() ||
        confirm(
          'Bauraum verlassen? Sichere gewünschte Änderungen vorher über „Bauwerk übernehmen“.',
        )
      )
    },
    focus() {
      api.release()
    },
    // Chunks contain many objects. A room name is only a fallback for
    // unassigned cells. The hit and its precise face still go to use().
    identify(hit) {
      if (!hit.object.userData.voxel) return
      const pos = pointOf(hit)
      return field.action(...pos) ?? (field.get(...pos) === 11 ? 'water' : undefined)
    },
    mount(context) {
      ctx = context
      ctx.view.toggleLights = toggleLights
      tools = workshop(ctx, local)
      scene.add(outline)
      api.resize()
      chunks.center(0, 0, 1, true)
      ctx.refresh = () => {
        actors.forEach((a, i) => {
          a.rig?.dispose()
          a.rig = avatar(game.avatars[i], 'block', true)
          const { height, legs } = game.avatars[i]
          a.height = (1.19 + 0.73 * legs) * height
          if (field.obstructed(...a.p.slice(0, 3), a.height) || a.p[1] < -4.1) a.p = home(i)
          a.rig.root.userData.action = 'person' + i
          scene.add(a.rig.root)
        })
        renderUI()
      }
      ctx.interact = interact
      ctx.label = (id) =>
        /^pet\d$/.test(id)
          ? petName(+id.at(-1))
          : /^person[01]$/.test(id)
          ? game.avatars[+id.at(-1)].name
          : tints[id]
      controls()
      setupInput()
    },
    update(dt, t) {
      const a = active()
      if (local.quality !== 1) chunks.ripple(t)
      restTime = api.walking ? 0 : Math.max(0, restTime - dt)
      if (api.walking) {
        move(field, a, pad?.size ? new Set([...keys, ...pad]) : keys, Math.min(dt, 0.1))
        pad = null
        const [x, y, z, yaw] = a.p
        if (a.moving && !a.fly && t >= a.nextStep) {
          ctx.sound.play('step')
          a.nextStep = t + 0.36
        }
        camera.position.set(x, y + a.height * 0.88 - (keys.has('ShiftLeft') ? 0.26 : 0), z)
        camera.rotation.set(pitch, yaw, 0, 'YXZ')
        if (third) {
          const dir = camera.getWorldDirection(new V()).negate()
          for (let s = 0; s < 32; s++) {
            const to = camera.position.clone().addScaledVector(dir, 0.1)
            if (field.obstructed(to.x, to.y, to.z, 0.17)) break
            camera.position.copy(to)
          }
        }
        camera.updateMatrixWorld()
        const hit = aim()
        outline.visible = !!hit?.object.userData.voxel
        let name = ''
        if (outline.visible) {
          const pos = pointOf(hit)
          outline.position.set(...pos.map((c) => (c + 0.5) * unit))
          const id = field.get(...pos),
            action = field.action(...pos)
          name =
            (id === 30 && !playing() && local.signs[pos.join()]) ||
            (action && !blocks[id][2] ? tints[action] : '') ||
            blocks[id][0]
        }
        if (targetName.textContent !== name) targetName.textContent = name
        fog.color.set(0xd2ebe1).lerp(new T.Color(0x243650), state.night)
      }
      session?.update(a.p, t)
      const radius = [3, 2, 3, 4, 5][local.quality]
      chunks.center(api.walking ? a.p[0] : 0, api.walking ? a.p[2] : 0, radius)
      screen.color.set(state.tv ? 0x5ba8b7 : 0x303141)
      for (const b of actors) {
        const { root, pose } = b.rig
        root.visible =
          (!playing() || b === a || session.players === 2) && (b !== a || !api.walking || third)
        const p = restTime && b.rest ? b.rest : b.p
        root.position.fromArray(p)
        root.rotation.y = Math.PI + p[3]
        b.rig.active.visible = a === b
        const action =
          restTime && b.rest
            ? b.action
            : b === a && api.walking && Math.abs(b.v) > 0.4
            ? 'jump'
            : 'idle'
        if (root.visible)
          pose(
            t,
            dt,
            b === a ? (api.walking ? b.moving : 0) : playing() ? b.moving : 0,
            action,
            0.5,
          )
      }
    },
  }
  function walk(on) {
    api.walking = on
    api.camera = on ? camera : null
    ctx.orbit.enabled = !on
    scene.fog = on ? fog : null
    document.body.classList.toggle('walking', on)
    outline.visible = false
    keys.clear()
    drag = null
    pad = null
    if (on) {
      ctx.free()
      active().nextStep = 0
    } else {
      mode = 'use'
      targetName.textContent = ''
      chunks.center(0, 0, 1, true)
    }
    renderUI()
  }
  function aim() {
    ray.setFromCamera({ x: 0, y: 0 }, camera)
    ray.far = third ? 8.2 : 5.25
    const list = []
    scene.traverseVisible((o) => {
      if (o.isMesh && o.material.depthWrite) list.push(o)
    })
    const eye = new V().fromArray(active().p)
    eye.y += 1.55
    return ray
      .intersectObjects(list, false)
      .find((h) => pick(h) !== 'person' + index() && h.point.distanceTo(eye) < 5.25)
  }
  function select(id, slot = -1) {
    if (!assignSlot(hot, id, slot)) return
    local.selected = id
    mode = 'place'
    renderUI()
  }
  function changePerson(i) {
    if (playing()) return roomMenu()
    game.active = i
    actors.forEach((a) => {
      a.moving = 0
      a.nextStep = 0
    })
    renderUI()
    ctx.save()
  }
  function fly() {
    local.flight = !local.flight
    actors.forEach((a) => {
      a.fly = local.flight
      a.v = 0
    })
    renderUI()
  }
  function petName(i) {
    return local.pets[i] || pets[i].name
  }
  function petMenu(i) {
    const pet = pets[i]
    panel(petName(i), 'animal')
    const row = document.createElement('label')
    row.textContent = pet.name + ' · Name'
    row.className = 'row'
    const input = document.createElement('input')
    input.type = 'text'
    input.value = petName(i)
    input.maxLength = 24
    row.append(input)
    main.append(row)
    button(main, 'Name übernehmen', () => {
      local.pets[i] = input.value.trim()
      ctx.save()
      petMenu(i)
    })
    for (const text of ['Füttern', 'Streicheln'])
      button(main, text, () => {
        pet.joy = 3
        ctx.sound.play('pet')
        dialog.close()
        toast(petName(i) + (text === 'Füttern' ? ' knabbert zufrieden.' : ' freut sich!'))
      })
    if (i < 2) button(main, 'Tierfotos', () => ctx.launch(i ? 'hippo' : 'cow'))
    button(main, 'Tierquiz', () => ctx.launch('quiz'))
  }
  function openContent(action) {
    ctx.launch(action === 'countdown' ? 'anniversary' : action)
  }
  function shortcuts() {
    panel('Für uns', 'island')
    const grid = document.createElement('div')
    grid.className = 'island-links'
    main.append(grid)
    for (let id = 31; id <= 37; id++) {
      const action = blocks[id][2]
      const label = action === 'calendar' ? 'Fotokalender' : title(action) || tints[action]
      swatch(button(grid, label, () => openContent(action)), id)
    }
    swatch(button(grid, title('cooking'), () => ctx.launch('cooking')), 28)
    const heading = document.createElement('h3')
    heading.textContent = 'Auf der Insel'
    main.append(heading)
    const views = document.createElement('div')
    views.className = 'island-links'
    main.append(views)
    for (const [label, room, center, width, height, yaw, elevation, icon] of [
      ['Sofa & Regal', 1, [-3.8, 1, 3.75], 8.3, 8.8, 1.04, 0.79, 'living'],
      ['Am Wasser', 7, [1.5, 0.72, 17.8], 24, 14, 0.55, 0.75, 'compass'],
    ]) {
      button(views, label, () => {
        dialog.close()
        ctx.view.focus(room, false, { center, width, height, yaw, elevation })
      }, icon)
    }
    grid.querySelector('button').focus({ preventScroll: true })
  }
  function inventory() {
    panel('Kreativvorrat', 'inventory')
    main.innerHTML =
      '<p>Im Kreativmodus kannst du unbegrenzt bauen. Die Zahlen zeigen, was du für Werkbank, Truhe und Ofen gesammelt hast.</p><div class="stock"><label class="row">Suche<input type="search" placeholder="Material oder Gegenstand"></label></div><div class="cargo"></div><p class="missing" hidden>Kein Treffer im Vorrat.</p><h3>Werkbank</h3>'
    const holder = $('.cargo')
    let slot = -1
    choice(
      $('.stock'),
      'Schnellzugriff',
      ['Automatisch', ...hot.map((n, i) => i + 1 + ' · ' + blocks[n][0])],
      0,
      (v) => (slot = v - 1),
    )
    const search = $('.stock input')
    const normalize = (text) =>
      text
        .toLocaleLowerCase('de-DE')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
    const matches = []
    search.oninput = () => {
      const q = normalize(search.value)
      let count = 0,
        items = false
      for (const [id, b] of matches) {
        const show = normalize(blocks[id][0]).includes(q)
        b.hidden = !show
        if (show) count++
        if (show && id >= 22) items = true
      }
      holder.querySelector('h3').hidden = !items
      $('.missing').hidden = !!count
    }
    for (let i = 1; i < blocks.length; i++) {
      if (!selectable(i)) continue
      if (i === 22) {
        const heading = document.createElement('h3')
        heading.textContent = 'Einrichtung und persönliche Inhalte'
        holder.append(heading)
      }
      const b = button(holder, blocks[i][0] + (local.bag[i] ? ' · ' + local.bag[i] : ''), () => {
        select(i, slot)
        dialog.close()
        if (!api.walking) walk(true)
        ctx.save()
      })
      matches.push([i, b])
      swatch(b, i)
      b.setAttribute('aria-label', blocks[i][0])
      b.setAttribute('aria-pressed', String(local.selected === i))
    }
    recipes.forEach(([result, ingredient, qty, count], i) => {
      const b = button(
        main,
        qty + ' × ' + blocks[ingredient][0] + ' → ' + count + ' × ' + blocks[result][0],
        () => {
          if (craft(local.bag, i)) {
            ctx.sound.play('place')
            ctx.save()
            inventory()
          }
        },
      )
      b.disabled = (local.bag[ingredient] || 0) < qty
    })
    button(main, 'Steuerung', help)
  }
  function help() {
    panel('Auf der Insel', 'help')
    main.innerHTML =
      '<p>Wechsle zu „Erkunden“. Ziehe zum Umschauen und richte das Fadenkreuz auf dein Ziel. Tippe auf die Szene oder drücke E, um das gewählte Werkzeug zu verwenden.</p><p>WASD bewegt deine Figur. Halte R zum Rennen oder Umschalt zum Schleichen. Die Leertaste lässt dich springen. Im Flug geht es mit Leertaste aufwärts und mit Umschalt abwärts.</p><p>Mit 1 bis 8 wählst du Steine, I öffnet den Vorrat, F schaltet den Flug um, V die Perspektive. Rechtsklick baut einen Block ab. Esc kehrt zur Übersicht zurück.</p><p>Auf dem Touchscreen kannst du die Richtungstasten gedrückt halten. Der Bauplatz direkt am Einstieg und das Spieleregal sind geschützt.</p>'
    const direct = document.createElement('p')
    direct.textContent = 'In der Übersicht öffnet ein Tipp aufs Sofa die Filmauswahl. Tippe auf das Regal für eure Spiele oder auf „Für uns“ für alle sieben persönlichen Blöcke.'
    main.prepend(direct)
    const items = document.createElement('p')
    items.textContent =
      'Platziere Objektblöcke aus dem Vorrat. Wechsle dann zu Benutzen. Zum Beispiel öffnet die Spielekiste euer Regal, der Backofen verarbeitet Sand, Erde oder Schiefer. Der Lichtschalter steuert alle Laternen.'
    main.append(items)
    const controller = document.createElement('p')
    controller.textContent =
      'Mit Standard-Controller bewegst du dich links und schaust rechts. A springt, Y schaltet den Flug um, X öffnet den Vorrat. RT nutzt dein Werkzeug, die Schultertasten wechseln den Stein. Mit B kommst du zurück.'
    main.append(controller)
    button(main, 'Zum Eingang', () => {
      active().p = home(index())
      active().v = 0
      pitch = -0.11
      dialog.close()
      walk(true)
    })
    button(main, 'Vorrat', inventory)
    button(main, 'Spieleregal', () => ctx.launch('shelf'))
  }
  function collect(id) {
    const item = collectable(id)
    local.bag[item] = Math.min(9999, (local.bag[item] || 0) + 1)
  }
  function alter(pos, id) {
    if (id && actors.some((a) => overlaps(a.p, pos, a.height)))
      return toast('Hier steht eine Figur.')
    if (playing()) {
      if (!session.change([[...pos, id]])) toast('Keine Verbindung zum Bauraum.')
      return
    }
    const before = field.get(...pos)
    if (!field.write(...pos, id))
      return toast('Diese Stelle ist geschützt oder die Baugrenze ist erreicht.')
    if (!id && before) collect(before)
    if (before === 30) delete local.signs[pos.join()]
    chunks.edit([pos])
    ctx.sound.play(id ? 'place' : 'dig')
    ctx.save()
  }
  function use(hit, tool, point) {
    if (!hit) return toast('Gehe etwas näher an dein Ziel.')
    if (!hit.object.userData.voxel) return interactObject(pick(hit), point)
    const pos = pointOf(hit)
    const [x, y, z] = pos
    if (tool === 'dig') return alter(pos, 0)
    if (tool === 'place') {
      const at = pos.map((n, i) => n + Math.round(hit.face.normal.getComponent(i)))
      if (field.get(...at)) return toast('Hier ist bereits ein Block.')
      return alter(at, local.selected)
    }
    const key = field.action(...pos)
    // Use mode only. Building and digging have already returned above.
    if (key === 'sofa' || key === 'anniversary') {
      const sofa = key === 'sofa'
      return personalMenu(ctx, sofa ? 'sofa' : 'bed', point,
        playing() ? null : () => rest(sofa), sofa ? 'Entspannen' : 'Schlafen')
    }
    // Placed media blocks and the shortcuts share the same one-tap commands.
    const id = field.get(...pos)
    if (id >= 31 && id <= 37) return openContent(key)
    if (personalMenu(ctx, key, point)) return
    if (key === 'sign') return tools.sign(pos, playing())
    if (key === 'chest') return tools.chest()
    if (key === 'oven') return tools.oven()
    if (key === 'hatch') {
      const next = field.get(...pos) === 26 ? 25 : 26
      if (next === 26 && actors.some((a) => overlaps(a.p, pos, a.height)))
        return toast('Die Luke ist belegt.')
      if (playing()) {
        if (!api.walking) return toast('Wechsle zum Erkunden, um die Luke zu bewegen.')
        if (!session.change([[...pos, next]])) toast('Bauraum getrennt.')
        return
      }
      if (!field.write(...pos, next)) return toast('Die Baugrenze ist erreicht.')
      chunks.edit([pos])
      ctx.sound.play('door')
      ctx.save()
      return
    }
    if (key === 'door') {
      const id = field.get(x, y, z),
        list = [],
        found = new Set()
      const queue = [pos]
      for (let i = 0; i < queue.length && list.length < 32; i++) {
        const [a, b, c] = queue[i],
          k = [a, b, c].join()
        if (found.has(k) || field.get(a, b, c) !== id) continue
        found.add(k)
        list.push([a, b, c])
        queue.push(
          [a, b + 1, c],
          [a, b - 1, c],
          [a + 1, b, c],
          [a - 1, b, c],
          [a, b, c + 1],
          [a, b, c - 1],
        )
      }
      if (id === 23 && list.some((p) => actors.some((a) => overlaps(a.p, p, a.height))))
        return toast('Der Durchgang ist belegt.')
      if (playing()) {
        if (!api.walking) return toast('Wechsle zum Erkunden, um Türen zu bewegen.')
        if (!session.change(list.map((p) => [...p, id === 22 ? 23 : 22])))
          toast('Bauraum getrennt.')
        return
      }
      if (!field.writeAll(list.map((p) => [...p, id === 22 ? 23 : 22])))
        return toast('Der Durchgang kann hier nicht verändert werden.')
      chunks.edit(list)
      ctx.sound.play('door')
      ctx.save()
    } else if (key === 'lamp') {
      toggleLights()
    } else if (key === 'craft') inventory()
    else if (key) ctx.launch(key)
    else if (field.get(...pos) === 11) {
      panel('Am Wasser', 'actions')
      button(main, 'Angeln', () => {
        local.bag[25] = Math.min(9999, (local.bag[25] || 0) + 1)
        dialog.close()
        ctx.sound.play('water')
        ctx.save()
        toast('Fisch gefangen und wieder freigelassen · ' + local.bag[25])
      })
    } else toast(blocks[field.get(...pos)][0] + ' · Wähle Bauen oder Abbauen.')
  }
  let restTime = 0
  function rest(sofa) {
    for (const [i, p] of actors.entries()) {
      p.rest = null
      const at =
        sofa
          ? [-2.56, 0.5, 1.55 + i * 1.22, 1.57]
          : [-3.9 + i * 1.4, 0.42, -1.7, Math.PI]
      if (field.obstructed(at[0], sofa ? 0.5 : 1, at[2], p.height)) continue
      p.rest = at
      p.action = sofa ? 'sit' : 'sleep'
    }
    dialog.close()
    walk(false)
    ctx.view.focus(sofa ? 1 : 2)
    restTime = 6
  }
  function interactObject(id, point) {
    if (personalMenu(ctx, id, point)) return
    if (/^pet\d$/.test(id)) petMenu(+id.at(-1))
    else if (/^person[01]$/.test(id)) changePerson(+id.at(-1))
    else if (id != null && typeof id !== 'number') ctx.launch(id)
  }
  function interact(id, hit, point) {
    if (api.walking) {
      use(aim(), mode, point)
      return true
    }
    if (hit?.object.userData.voxel) {
      if (!api.identify(hit)) return false
      use(hit, 'use', point)
      return true
    }
    if (typeof id === 'string') {
      interactObject(id, point)
      return true
    }
    return false
  }
  function connect() {
    if (!ctx.save()) return
    dialog.close()
    session = link({
      url: location.href,
      world: { tiles: edits, lights: lantern.on },
      onState({ status, players }) {
        if (status === 'joined' && players)
          toast(players === 2 ? 'Beide Plätze belegt. Viel Spaß!' : 'Du bist allein im Raum.')
        if (status === 'full') toast('Beide Plätze sind bereits belegt.')
        if (status === 'lost' || status === 'failed')
          toast('Keine Verbindung. Öffne den Bauraum, um fortzufahren.')
        renderUI()
      },
      onChange(m) {
        if (m.type === 'ready') {
          for (const k of Object.keys(edits)) delete edits[k]
          Object.assign(edits, m.tiles)
          chunks.reset()
          lantern.on = m.lights
          actors.forEach((a, i) => {
            a.p = home(i)
            a.v = 0
            a.moving = 0
          })
          walk(true)
        } else if (m.type === 'players') {
          for (const [i, p] of Object.entries(m.positions)) {
            if (+i !== index()) actors[i].p = p
          }
        } else if (m.type === 'pose') {
          const b = actors[m.seat]
          b.moving = Math.min(5, Math.hypot(m.p[0] - b.p[0], m.p[2] - b.p[2]) * 12)
          b.p = m.p
        } else if (m.type === 'edit') {
          const [x, y, z, tile] = m.cells[0]
          const before = field.get(x, y, z)
          if (!field.writeAll(m.cells))
            return toast('Die gemeinsame Änderung konnte nicht übernommen werden.')
          if (!tile && before && m.seat === index()) collect(before)
          chunks.edit(m.cells)
          if (field.obstructed(...active().p.slice(0, 3), active().height))
            active().p = home(index())
          ctx.sound.play(tile ? 'place' : 'dig')
        } else if (m.type === 'light') lantern.on = m.on
      },
    })
    session.start()
  }
  function roomMenu() {
    panel('Zu zweit auf der Insel', 'room')
    if (!playing()) {
      main.innerHTML =
        '<p>Die erste Person bringt ihren Inselstand mit und steuert Figur 1. Die zweite Person spielt Figur 2. Der lokale Server teilt Blöcke, Türen, Laternen und eure Positionen. Personenbezogene Einstellungen und Bilder bleiben außerhalb der Spielnachrichten.</p><p>Bevor beide gehen, sichert eure gemeinsame Insel über „Bauwerk übernehmen“. Der Raum selbst behält keine Kopie.</p>'
      if (session?.status === 'pending')
        button(main, 'Verbindungsaufbau abbrechen', () => {
          session.close()
          dialog.close()
        })
      else button(main, 'Raum betreten', connect)
    } else {
      const info = document.createElement('p')
      info.textContent =
        (session.status === 'lost'
          ? 'Verbindung verloren'
          : session.players + ' von 2 Plätzen belegt') +
        ' · Du spielst Figur ' +
        (index() + 1) +
        '. Die gemeinsame Insel ersetzt deinen lokalen Baufortschritt nur auf Wunsch.'
      main.append(info)
      button(main, 'Bauwerk übernehmen', () => {
        if (!confirm('Den lokalen Inselbau durch die gemeinsame Version ersetzen?')) return
        const previous = local.changes,
          old = local.lamps
        const signs = local.signs
        local.changes = { ...edits }
        local.signs = Object.fromEntries(Object.entries(signs).filter(([k]) => edits[k] === 30))
        local.lamps = lantern.on
        if (!ctx.save()) {
          local.signs = signs
          local.changes = previous
          local.lamps = old
          return
        }
        dialog.close()
        toast('Gemeinsames Bauwerk lokal gespeichert.')
      })
      button(main, 'Zum eigenen Spiel zurück', () => {
        if (
          !confirm(
            'Raum verlassen? Nicht übernommene gemeinsame Änderungen gehen für dich verloren.',
          )
        )
          return
        session.close()
        location.reload()
      })
    }
  }
  function controls() {
    const make = (id) => {
      const el = document.createElement('section')
      el.className = 'play-ui'
      el.id = id
      document.body.append(el)
      return el
    }
    const bar = make('coast'),
      hotbar = make('hotbar'),
      pad = make('pad'),
      sight = make('sight')
    targetName = make('targetName')
    sight.textContent = '+'
    const directions = [
      ['↑', 'KeyW'],
      ['←', 'KeyA'],
      ['↓', 'KeyS'],
      ['→', 'KeyD'],
      ['Sprung', 'Space'],
      ['⇣', 'ShiftLeft'],
    ]
    for (const [label, key] of directions) {
      const b = button(pad, label, () => {})
      b.onpointerdown = (e) => {
        e.preventDefault()
        b.setPointerCapture(e.pointerId)
        keys.add(key)
      }
      b.onlostpointercapture = b.onpointercancel = b.onpointerup = () => keys.delete(key)
    }
    renderUI = () => {
      const on = api.walking
      hotbar.hidden = pad.hidden = sight.hidden = targetName.hidden = !on
      hotbar.replaceChildren()
      bar.replaceChildren()
      if (!on) swatch(button(bar, 'Für uns', shortcuts), 36)
      button(bar, on ? 'Übersicht' : 'Erkunden', () => walk(!on), 'compass')
      if (on) {
        for (const [id, name] of [
          ['use', 'Benutzen'],
          ['place', 'Bauen'],
          ['dig', 'Abbauen'],
        ])
          button(bar, name, () => {
            mode = id
            renderUI()
          }).setAttribute('aria-pressed', String(mode === id))
        button(bar, 'Flug', fly).setAttribute('aria-pressed', String(local.flight))
        button(bar, third ? 'Ich-Sicht' : 'Verfolgen', () => {
          third = !third
          renderUI()
        })
        hot.forEach((id, i) => {
          const b = button(hotbar, '' + (i + 1), () => select(id))
          b.title = blocks[id][0]
          b.setAttribute('aria-label', blocks[id][0])
          b.setAttribute('aria-pressed', String(local.selected === id))
          swatch(b, id)
        })
      }
      button(bar, 'Vorrat', inventory)
      const who = button(bar, game.avatars[index()].name, () => changePerson(1 - index()))
      who.title = playing() ? 'Platz im Raum' : 'Figur wechseln'
      if (collaborative)
        button(
          bar,
          session?.status === 'joined'
            ? 'Raum · ' + session.players + '/2'
            : playing()
            ? 'Getrennt'
            : 'Zu zweit',
          roomMenu,
        )
      button(bar, 'Hilfe', help)
      if (on) {
        const text = document.createElement('small')
        text.textContent = blocks[local.selected][0]
        bar.append(text)
      }
    }
  }
  function setupInput() {
    const canvas = ctx.canvas
    function release() {
      keys.clear()
      drag = null
    }
    addEventListener('blur', release)
    document.addEventListener('visibilitychange', release)
    addEventListener('keyup', (e) => keys.delete(e.code))
    addEventListener('keydown', (e) => {
      if (ctx.busy() || e.altKey || e.ctrlKey || e.metaKey || !api.walking) return
      if (
        ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyR', 'ShiftLeft', 'ShiftRight', 'Space'].includes(
          e.code,
        )
      ) {
        keys.add(e.code)
        e.preventDefault()
      }
      if (e.repeat) return
      if (e.code === 'Escape') {
        e.preventDefault()
        walk(false)
      }
      if (e.code === 'KeyF') fly()
      if (e.code === 'KeyV') {
        third = !third
        renderUI()
      }
      if (e.code === 'KeyI') inventory()
      if (e.code === 'KeyE') use(aim(), mode)
      if (/^Digit[1-8]$/.test(e.code)) select(hot[Number(e.code.at(-1)) - 1])
    })
    canvas.addEventListener('pointerdown', (e) => {
      if (!api.walking || ctx.busy()) return
      canvas.setPointerCapture(e.pointerId)
      drag = e
    })
    canvas.addEventListener('pointermove', (e) => {
      if (drag?.pointerId !== e.pointerId || ctx.busy()) return
      active().p[3] = T.MathUtils.euclideanModulo(
        active().p[3] - (e.clientX - drag.clientX) * 0.006,
        Math.PI * 2,
      )
      pitch = T.MathUtils.clamp(pitch - (e.clientY - drag.clientY) * 0.005, -1.5, 1.5)
      drag = e
    })
    canvas.addEventListener('lostpointercapture', () => (drag = null))
    canvas.addEventListener('contextmenu', (e) => {
      if (!api.walking || ctx.busy()) return
      e.preventDefault()
      use(aim(), 'dig')
    })
  }
  return api
}
