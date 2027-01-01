import * as T from 'three'
import { rooms, scene, state, group, box, rod } from '../model.js'
import { button } from '../interface.js'
import { filmLength } from './orders.js'
import { turn } from './gait.js'
import { bounds } from './plan.js'
import { lake, ease } from './lake.js'

const { sin, cos, hypot, atan2, abs, min, max } = Math
const eye = new T.Vector3(),
  localTarget = new T.Vector3()
// A sofa can also be on the terrace, facing a wall or behind a room divider.
// Use a small folding screen in those cases, leaving the TV as the user set it.
function visibleTV(seat, target, furniture) {
  const [x, , z, yaw] = seat
  const dx = target.x - x,
    dz = target.z - z
  if (
    z < 0 ||
    z > 7.8 ||
    x >= 2 ||
    dx > -0.7 ||
    hypot(dx, dz) > 5.5 ||
    abs(turn(yaw, atan2(dx, dz))) > 0.78
  )
    return false
  return !furniture.some((f) => {
    if (![8, 9, 10, 14].includes(f.kind)) return false
    const [x0, z0, x1, z1] = bounds(f)
    const a = (x1 - x) / dx,
      b = (x0 - x) / dx
    if (a >= 1 || b <= 0) return false
    const u = z + max(0, a) * dz,
      v = z + min(1, b) * dz
    return min(u, v) <= z1 && max(u, v) >= z0
  })
}
function portable(a, b, mat) {
  const [x, , z, yaw] = a
  const g = group(
    scene,
    (x + b[0]) * 0.5 + 0.76 * sin(yaw),
    1.275,
    (z + b[2]) * 0.5 + 0.76 * cos(yaw),
    yaw + Math.PI,
    'tv',
  )
  g.name = 'Klappbildschirm'
  // The cantilever rests on the cushion between the seats. Its base stays
  // horizontal when the monitor is tilted towards the audience.
  box(g, 0, -0.427, 0.73, 0.11, 0.029, 0.298, 0x273340, 0.01)
  rod(g, [0, -0.427, 0.655], [0, -0.254, 0.655], 0.018, 0x323d49)
  rod(g, [0, -0.254, 0.655], [0, -0.254, 0.035], 0.018, 0x48555c)
  const panel = group(g, 0, -0.23, 0.04)
  panel.rotation.x = -0.19
  box(panel, 0, 0.23, 0, 0.79, 0.47, 0.045, 0x293340, 0.02)
  box(panel, 0, 0.23, 0.022, 0.746, 0.42, 0.004, mat)
  box(g, 0, -0.238, 0.04, 0.32, 0.034, 0.078, 0x48555c, 0.009)
  return g
}
export function cinema(bar, actors, obstacles, game, togglePause) {
  const tv = rooms[1].screen,
    original = tv.material
  let film
  const expand = button(bar, 'Großbild', () => {
    if (!film) return
    film.sync()
    film.modal.showModal()
  })
  expand.hidden = true
  function start() {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 432
    canvas.setAttribute('role', 'img')
    canvas.setAttribute(
      'aria-label',
      'Eine Kuh und ein Nilpferd sehen zu, wie Glühwürmchen ein Herz über dem See bilden.',
    )
    const texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    texture.generateMipmaps = false
    texture.minFilter = T.LinearFilter
    const mat = new T.MeshBasicMaterial({ map: texture, toneMapped: false })
    mat.name = 'Abend am See'
    const target = tv.getWorldPosition(new T.Vector3())
    const seats = actors.map((a) => a.queue[0].finish)
    const items = obstacles()
    let stand
    if (seats.every((p) => visibleTV(p, target, items))) {
      tv.material = mat
      tv.visible = true
    } else {
      stand = portable(...seats, mat)
      target.copy(stand.position)
    }
    const modal = document.createElement('dialog')
    modal.id = 'cinema'
    modal.setAttribute('aria-label', 'Abend am See')
    modal.append(canvas)
    const controls = document.createElement('div')
    modal.append(controls)
    const pause = button(controls, 'Pause', () => {
      togglePause()
      sync()
    })
    function sync() {
      const text = game.speed ? 'Pause' : 'Weiter'
      pause.textContent = text
      pause.setAttribute('aria-label', text)
      pause.title = text
    }
    button(controls, 'Zurück zum Sofa', () => modal.close())
    modal.addEventListener('keydown', (e) => e.stopPropagation())
    document.body.append(modal)
    expand.hidden = false
    return { modal, texture, mat, context: canvas.getContext('2d'), stand, target, sync, frame: -1 }
  }
  function stop() {
    if (!film) return
    if (film.modal.open) film.modal.close()
    film.modal.remove()
    expand.hidden = true
    film.stand?.removeFromParent()
    tv.material = original
    tv.visible = state.tv
    film.texture.dispose()
    film.mat.dispose()
    film = null
  }
  return function project(q) {
    if (q?.key !== 'film' || !q.started || q.cancelled) return stop()
    const time = q.elapsed - 2
    if (time < 0 || time >= filmLength) return stop()
    film ??= start()
    // Never update a paused frame or upload a 60 Hz texture for this 18 fps short.
    const frame = Math.floor(time * 18)
    if (film.frame !== frame) {
      lake(film.context, frame / 18)
      film.texture.needsUpdate = true
      film.frame = frame
    }
    const fade = ease(time, 0, 0.49) * (1 - ease(time, filmLength - 0.49, filmLength))
    const glance = ease(time, 12, 12.85) * (1 - ease(time, 15, 16))
    for (const { rig, i } of actors) {
      const head = rig.head
      head.getWorldPosition(eye)
      localTarget.copy(film.target).sub(eye)
      const yaw = turn(rig.root.rotation.y, atan2(localTarget.x, localTarget.z))
      const pitch = -atan2(localTarget.y, hypot(localTarget.x, localTarget.z))
      head.rotation.y += (yaw * (1 - glance) + (i ? -0.84 : 0.84) * glance - head.rotation.y) * fade
      head.rotation.x += (pitch * (1 - glance) - head.rotation.x) * fade
      if (rig.express) rig.express(time, 'hug', glance)
      else rig.smile.scale.x = 1 + 0.38 * glance
    }
  }
}
