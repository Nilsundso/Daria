import * as T from 'three'
import { game, local, world } from './save.js'
import { $, button, dialog, main, toast } from '../interface.js'
import { rooms, state } from '../model.js'
import { panel } from './menu.js'

// Keep the line of sight alongside the worktop. Looking over the
// characters' shoulders hides the bowls behind their heads.
const closeups = {
  sofa: {
    label: 'Sofa aus der Nähe',
    room: 1,
    elevation: 0.815,
    width: 5.2,
    height: 4.3,
  },
  bed: {
    label: 'Doppelbett aus der Nähe',
    room: 2,
    elevation: 1.135,
    width: 5.2,
    height: 5.38,
  },
  dance: {
    label: 'Tanz aus der Nähe',
    room: 3,
    center: [-2.2, 0.94, 5.6],
    yaw: 2.56,
    elevation: 0.56,
    width: 3.65,
    height: 4.32,
  },
  nook: {
    label: 'Lesesessel aus der Nähe',
    room: 3,
    center: [-4.52, 1.02, 5.87],
    yaw: 1.73,
    elevation: 0.36,
    width: 3.64,
    height: 3.74,
  },
  pages: {
    label: 'Buch auf dem Couchtisch',
    room: 1,
    elevation: 1.12,
    width: 1.64,
    height: 2.34,
  },
  music: {
    label: 'Plattenspieler aus der Nähe',
    record: true,
    room: 3,
    center: [-4.912, 0.77, 4.494],
    yaw: 1.027,
    elevation: 0.827,
    width: 1.61,
    height: 1.72,
  },
  cookbook: {
    label: 'Kochbuch aus der Nähe',
    room: 0,
    center: [5.66, 1.31, 6.29],
    yaw: -1.27,
    elevation: .88,
    width: 1.94,
    height: 2.43,
  },
  fridge: {
    label: 'Kühlschrank aus der Nähe',
    room: 0,
    center: [3.27, 1.295, 3.931],
    yaw: 1.33,
    elevation: 0.8,
    width: 2.45,
    height: 2.27,
  },
  cooking: {
    label: 'Herd von oben',
    room: 0,
    center: [5.17, 1.22, 5.349],
    yaw: 0,
    elevation: 1.135,
    width: 2.45,
    height: 2.48,
  },
  stations: {
    label: 'Beide Kochplätze',
    room: 0,
    center: [4.1, 0.99, 4.77],
    yaw: -0.62,
    elevation: 1.02,
    width: 5.18,
    height: 5.15,
  },
  oven: {
    label: 'Backofen von der Seite',
    room: 0,
    center: [4.84, 0.99, 5.31],
    yaw: -0.37,
    elevation: 0.61,
    width: 3.18,
    height: 2.75,
  },
  supper: {
    label: 'Esstisch aus der Nähe',
    room: 1,
    center: [0.17, 1.09, 5.84],
    yaw: -1.42,
    elevation: 0.63,
    width: 3.64,
    height: 2.5,
  },
}
export function detailButton(view, name) {
  if (name === 'cookbook' && world !== 'zuhause') return
  if ((name === 'nook' || name === 'pages') && world !== 'traum') return
  if (!local.people && (name === 'dance' || (name === 'bed' && world !== 'traum'))) return
  // With the characters hidden, frame the fridge magnets and the soup.
  // Leave the original side views intact for reaching and serving.
  const composition = world === 'zuhause' && !local.people && {
    fridge: { center: [3.05, 1.45, 3.78], yaw: .34, elevation: .49, width: 2.23, height: 3.96 },
    cooking: { center: [5.6, 1.18, 5.36], yaw: -1.11, elevation: 1.15, width: 2.98, height: 3.19 },
  }[name]
  const shot = { ...closeups[name], ...composition }
  button(main, shot.label, () => {
    dialog.close()
    const instant = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (name === 'sofa') {
      const { position, rotation } = rooms[1].sofa
      view.focus(shot.room, instant, {
        ...shot,
        center: [position.x, 0.84, position.z],
        yaw: rotation.y - Math.PI + 0.15,
      })
    } else if (name === 'bed') {
      const { position, rotation } = rooms[2].bed
      const angle = rotation.y
      const dream = world === 'traum'
      const front = dream ? 0.17 : 0.64
      view.focus(shot.room, instant, {
        ...shot,
        ...(dream && { elevation: local.people ? 0.94 : 0.79, width: 5.55, height: 5.93 }),
        center: [position.x + front * Math.sin(angle), 1.15, position.z + front * Math.cos(angle)],
        yaw: angle - (dream ? 0.24 : 0.56),
      })
    } else if (name === 'pages') {
      const { position, rotation } = rooms[1].coffee
      view.focus(shot.room, instant, {
        ...shot,
        center: [position.x, 0.65, position.z],
        yaw: rotation.y + 0.23,
      })
    } else view.focus(shot.room, instant, shot)
  })
}

// The personal camera occupies the actor's eye position. Its own body is
// hidden in this pass. Tours and the shelf own their cameras independently.
export function perspective(ctx, actors) {
  const { mode, view, canvas, orbit } = ctx
  const head = new T.PerspectiveCamera(73, innerWidth / innerHeight, 0.055, 80)
  const release = mode.release
  const pos = new T.Vector3()
  let yaw = 0,
    pitch = -0.12,
    drag
  function eyes(on) {
    if (on && mode.editing) return toast('Beende zuerst das Einrichten.')
    ctx.stopFollowing?.()
    mode.eye = on
    mode.camera = on ? head : null
    orbit.enabled = !on
    yaw = 0
    pitch = -0.12
    drag = null
    if (on) {
      ctx.free()
      ctx.hideHint()
    }
    for (const a of actors) if (a.rig) a.rig.root.visible = true
    document.body.classList.toggle('eye', on)
    state.shadows = true
    if (on) update()
  }
  function update() {
    if (!mode.eye) return
    for (const a of actors) {
      if (a.rig) a.rig.root.visible = a.i !== game.active
    }
    const a = actors[game.active]
    if (!a.rig) {
      eyes(false)
      return
    }
    const root = a.rig.root
    a.rig.head.getWorldPosition(pos)
    head.position.copy(pos)
    head.rotation.set(pitch, root.rotation.y + Math.PI + yaw, 0, 'YXZ')
    head.updateMatrixWorld()
  }
  function rotate(dx, dy) {
    yaw -= dx
    pitch = T.MathUtils.clamp(pitch - dy, -1.23, 1.23)
    update()
  }
  mode.release = () => {
    eyes(false)
    release?.()
  }
  mode.focus = () => {
    if (mode.eye) eyes(false)
  }
  mode.resize = () => {
    head.aspect = innerWidth / innerHeight
    head.updateProjectionMatrix()
  }
  mode.update = update
  mode.rotateHead = rotate
  mode.eyes = eyes
  canvas.addEventListener('pointerdown', (e) => {
    if (mode.eye && !ctx.busy()) {
      drag = e
      canvas.setPointerCapture(e.pointerId)
    }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.pointerId !== e.pointerId || ctx.busy()) return
    rotate((e.clientX - drag.clientX) * 0.006, (e.clientY - drag.clientY) * 0.006)
    drag = e
  })
  canvas.addEventListener('lostpointercapture', () => (drag = null))
  addEventListener('keydown', (e) => {
    if (!mode.eye || ctx.busy()) return
    if (e.key === 'Escape') {
      e.preventDefault()
      eyes(false)
    }
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      rotate(
        e.key === 'ArrowRight' ? 0.09 : e.key === 'ArrowLeft' ? -0.09 : 0,
        e.key === 'ArrowUp' ? -0.08 : e.key === 'ArrowDown' ? 0.08 : 0,
      )
    }
  })
  button(
    $('#camera'),
    'Kamerawinkel',
    () => {
      if (mode.eye) return eyes(false)
      panel('Kamerawinkel', 'angles')
      for (const [name, yaw, polar] of [
        ['Isometrisch', Math.PI / 4, Math.acos(1 / Math.sqrt(3))],
        ['Vogelperspektive', 0, 0.085],
        ['Augenhöhe', Math.PI * 0.41, 1.365],
      ]) {
        button(main, name, () => {
          dialog.close()
          view.orient(yaw, polar)
        })
      }
      if (!mode.editing) for (const name of Object.keys(closeups)) detailButton(view, name)
      if (local.people)
        button(main, 'Ich-Perspektive', () => {
          dialog.close()
          eyes(true)
        })
    },
    'compass',
    false,
  )
}
