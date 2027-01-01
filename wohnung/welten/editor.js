import * as T from 'three'
import { avatar } from './avatar.js'
import { $, main, button, dialog } from '../interface.js'
import { game, character, world, worlds, worldOptions, traits, outfits } from './save.js'
import { panel, field } from './menu.js'

export function editor(ctx) {
  panel('Figuren gestalten', 'editor')
  const drafts = structuredClone(game.avatars)
  let who = game.active,
    page = 0,
    angle = 0.27,
    style = world,
    closeup = false,
    expression = 0,
    repaint,
    rig
  main.innerHTML =
    '<div class="studio-stage"><canvas aria-label="3D-Vorschau zum Drehen"></canvas><div></div></div><div class="customize"><div class="choices"></div><div class="sections"></div><div class="controls"></div><div class="confirm"></div></div>'
  const canvas = $('.studio-stage canvas'),
    area = $('.controls')
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.05, 30)
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(1.7, devicePixelRatio))
  const sun = new T.DirectionalLight(0xffedcd, 2.4)
  sun.position.set(3, 5, 4)
  const fill = new T.HemisphereLight(0xfffaff, 0xffd6c6, 1.8)
  const rim = new T.DirectionalLight(0xdce9ff, 2.45)
  rim.position.set(-3, 3, -4)
  scene.add(sun, fill, rim)
  function cancelRepaint() {
    if (repaint !== undefined) cancelAnimationFrame(repaint)
    repaint = undefined
  }
  function update() {
    cancelRepaint()
    const life = style === 'traum'
    canvas.parentElement.classList.toggle('daylight', life)
    sun.position.set(life ? -3 : 3, 5, life ? 6 : 4)
    sun.color.setHex(life ? 0xfff3e7 : 0xffedcd)
    sun.intensity = life ? 1.88 : 2.4
    fill.intensity = life ? 2 : 1.8
    rim.visible = life
    rig?.dispose()
    rig = avatar(drafts[who], style)
    scene.add(rig.root)
  }
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h || !rig) return
    renderer.setSize(w, h, false)
    const s = rig.root.scale.x
    // Frame the actual head joint. In Traumleben the face is smaller and
    // the legs are longer than in the other two rigs.
    const life = style === 'traum'
    const height = rig.torso.parent.position.y + rig.head.position.y
    const y = s * (closeup ? height - (life ? 0.041 : 0) : height * 0.57)
    const z =
      s *
      (life
        ? Math.max(closeup ? 0.889 : 3.84, ((closeup ? 0.815 : 1.94) * h) / w)
        : Math.max(closeup ? 1.86 : 4.35, ((closeup ? 1.55 : 2.33) * h) / w))
    camera.position.set(0, y + (life && closeup ? 0.028 : 0.105), z)
    camera.aspect = w / h
    camera.lookAt(0, y, 0)
    camera.updateProjectionMatrix()
    rig.root.rotation.y = angle
    rig.pose(1.3, 0, 0)
    if (life && expression) rig.express(1.3, ['idle', 'wave', 'read', 'sleep'][expression], 1)
    renderer.render(scene, camera)
  }
  let drag
  canvas.onpointerdown = (e) => {
    drag = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (drag !== undefined) {
      angle += (e.clientX - drag) * 0.016
      drag = e.clientX
      draw()
    }
  }
  canvas.onlostpointercapture = () => (drag = undefined)
  const tools = $('.studio-stage div')
  button(tools, 'Drehen', () => {
    angle += Math.PI / 4
    draw()
  })
  button(tools, 'Gesicht', (e) => {
    closeup = !closeup
    e.currentTarget.textContent = closeup ? 'Ganzkörper' : 'Gesicht'
    draw()
  })
  const keys = Object.keys(worlds)
  field(tools, 'Stil', worldOptions, keys.indexOf(style), (v) => {
    style = keys[v]
    refresh()
  })
  function refresh(rebuild = true) {
    const c = drafts[who],
      o = c.clothes[c.outfit]
    area.replaceChildren()
    const tabs = (selector, names, index, set) => {
      const row = $(selector)
      row.replaceChildren()
      names.forEach((v, i) =>
        button(row, v, () => {
          set(i)
          area.scrollTop = 0
          refresh(selector === '.choices')
        }).setAttribute('aria-pressed', String(index === i)),
      )
    }
    tabs(
      '.choices',
      drafts.map((d) => d.name),
      who,
      (v) => (who = v),
    )
    tabs('.sections', ['Profil', 'Gesicht', 'Haare', 'Körper', 'Outfits'], page, (v) => (page = v))
    function add(label, k, type, base = c) {
      const row = document.createElement('label')
      row.className = 'row'
      row.textContent = label
      const input = document.createElement('input')
      input.type = type
      if (type === 'range') Object.assign(input, { min: 0.75, max: 1.25, step: 0.01 })
      if (type === 'text') input.maxLength = 24
      if (type === 'checkbox') input.checked = base[k]
      else input.value = base[k] ?? 1
      input.oninput = () => {
        base[k] =
          type === 'range' ? input.valueAsNumber : type === 'checkbox' ? input.checked : input.value
        if (type === 'text') return
        // Coalesce rapid pointer changes into a single geometry rebuild per frame.
        cancelRepaint()
        repaint = requestAnimationFrame(() => {
          repaint = undefined
          update()
          draw()
        })
      }
      const reset = button(row, 'Zurücksetzen · ' + label, () => {
        const d = character(who)
        base[k] = base === c ? d[k] : d.clothes[c.outfit][k]
        refresh()
      })
      reset.textContent = '↺'
      row.insertBefore(input, reset)
      area.append(row)
    }
    function option(label, k, options, base = c) {
      field(area, label, options, base[k] ?? 0, (v) => {
        base[k] = v
        refresh()
      })
    }
    if (!page) {
      add('Name', 'name', 'text')
      option('Persönlichkeit', 'trait', traits)
      add('Hautfarbe', 'skin', 'color')
      add('Brille', 'glasses', 'checkbox')
      const tip = document.createElement('p')
      tip.textContent = 'Frei erfundene Startfiguren. Ziehe zum Drehen über die Vorschau.'
      area.append(tip)
    } else if (page === 1) {
      if (style === 'traum')
        field(area, 'Mimik testen', ['Entspannt', 'Fröhlich', 'Konzentriert', 'Schlafend'], expression, (v) => {
          expression = v
          draw()
        })
      add('Augenfarbe', 'eyes', 'color')
      for (const [k, l] of Object.entries({
        face: 'Gesichtsbreite',
        ...(style === 'traum' && { jaw: 'Kiefer', cheek: 'Wangen' }),
        eye: 'Augen',
        ...(style === 'traum' && { tilt: 'Augenwinkel' }),
        brow: 'Brauen',
        nose: 'Nase',
        ...(style === 'traum' && { mouth: 'Mundbreite' }),
        lip: 'Lippen',
        ears: 'Ohren',
      }))
        add(l, k, 'range')
      add('Sommersprossen', 'freckles', 'checkbox')
      add('Rouge', 'blush', 'checkbox')
      if (style === 'traum')
        option('Make-up', 'makeup', ['Ohne', 'Rosenholz', 'Koralle', 'Beere'])
    } else if (page === 2) {
      option('Frisur', 'style', ['Kurz', 'Lang', 'Bob', 'Dutt', 'Doppelzopf', 'Locken'])
      add('Haarfarbe', 'hair', 'color')
      option('Bart', 'beard', ['Ohne', 'Schnurrbart', 'Vollbart'])
    } else if (page === 3) {
      for (const [k, l] of Object.entries({
        height: 'Größe',
        build: 'Körperbau',
        shoulder: 'Schultern',
        legs: 'Beinlänge',
        muscle: 'Oberarme',
      }))
        add(l, k, 'range')
    } else {
      option('Outfit', 'outfit', outfits)
      option(
        'Schnitt',
        'cut',
        ['Shirt', 'Sportset', 'Festlich', 'Schlafanzug', 'Jacke mit Schal'],
        o,
      )
      if (style === 'traum' && o.cut === 0)
        option('Motiv', 'print', ['Abendsonne', 'Bergnacht', 'Ohne'], o)
      add('Rock', 'skirt', 'checkbox', o)
      add('Oberteil', 'top', 'color', o)
      add(o.skirt ? 'Rockfarbe' : 'Hose', 'pants', 'color', o)
      add('Schuhe', 'shoe', 'color', o)
      add('Schmuck', 'pendant', 'checkbox', o)
    }
    if (rebuild) {
      update()
      draw()
    }
  }
  button($('.confirm'), 'Zufall', () => {
    const c = drafts[who],
      o = c.clothes[c.outfit]
    const pick = (a) => a[Math.floor(Math.random() * a.length)]
    c.style = pick([0, 1, 2, 3, 4, 5])
    c.hair = pick(['#e7b169', '#68372c', '#933637', '#342330', '#78497e'])
    for (const k of ['top', 'pants'])
      o[k] = pick(['#319489', '#c36a49', '#834685', '#283656', '#daa865', '#eff0da'])
    refresh()
  })
  button($('.confirm'), 'Zurücksetzen', () => {
    drafts[who] = character(who)
    refresh()
  })
  button($('.confirm'), 'Übernehmen', () => {
    drafts.forEach((c, i) => (c.name = c.name.trim() || character(i).name))
    game.avatars = drafts
    game.active = who
    ctx.refresh()
    ctx.save()
    dialog.close()
  }).className = 'active'
  const resize = new ResizeObserver(draw)
  resize.observe(canvas)
  dialog.addEventListener(
    'close',
    () => {
      cancelRepaint()
      resize.disconnect()
      rig?.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
    { once: true },
  )
  refresh()
}
