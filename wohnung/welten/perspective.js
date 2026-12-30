import * as T from 'three'
import { game, local } from './save.js'
import { $, button, dialog, main, toast } from '../interface.js'
import { state } from '../model.js'
import { panel } from './menu.js'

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
