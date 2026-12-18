import { show } from '../interface.js'
import * as T from 'three'
import { games, width, unit } from './collection.js'
import { anchor, focusBay } from './furniture.js'
import { cases } from './cases.js'
import { controls } from './ui.js'

const V = T.Vector3,
  Q = T.Quaternion
const { clamp, lerp, smoothstep } = T.MathUtils
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const angle = (y) => new Q().setFromAxisAngle(new V(0, 1, 0), y)
const home = new Q(),
  pitch = 0.035
const front = new Q().setFromAxisAngle(new V(1, 0, 0), -pitch)
const tickSize = (seconds) => (reduced.matches ? 1 : seconds)
const hold = 0.36

export function createShelf(camera, orbit, canvas) {
  const row = cases(),
    { root, veil } = row.detail
  const focus = focusBay(camera)
  const ray = new T.Raycaster()
  const ui = controls({ command, pick, filter })
  const touches = new Map(),
    spin = new Q(),
    target = new Q()
  const speed = new T.Vector2(),
    pan = new T.Vector2()
  const snapshots = {}
  let active = false,
    closing = false,
    travel = 0,
    selected = -1,
    wanted = -1,
    out = 0
  let pointed = -1,
    matches = games,
    drag,
    pinch,
    snapping = false
  let center = 0,
    goalX = 0,
    zoom = 1,
    goalZoom = 1,
    magnify = 1,
    desired = 1
  let height,
    caseHeight,
    startLift = 0
  const origin = anchor.getWorldPosition(new V())
  const nearDirection = new V(Math.cos(pitch), Math.sin(pitch), 0)
  const detail = () => selected !== -1
  const aspect = () => innerWidth / innerHeight
  function measure() {
    // Leave room for controls even in landscape. Recompute on orientation change.
    const short = innerHeight <= 510
    const usable = clamp(
      1 - (short ? 166 : innerWidth <= 530 ? 256 : 210) / innerHeight,
      0.38,
      0.82,
    )
    height = Math.max(0.366 / usable, (width + 0.145) / aspect())
    if (detail()) {
      const g = games[selected]
      caseHeight = Math.max(
        (g.height * unit) / usable,
        (g.width * unit) / (aspect() * Math.max(0.5, 1 - 126 / innerWidth)),
      )
    }
  }
  function point(i) {
    pointed = i
    row.hover(i)
    ui.point(i)
    canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'
  }
  function filter(list) {
    matches = list
    row.filter(list.length === games.length ? null : new Set(list.map((g) => g.index)))
    point(-1)
    if (!list.length || list.length === games.length) {
      goalX = 0
      goalZoom = 1
    } else {
      const left = list[0].home.position[0],
        right = list.at(-1).home.position[0]
      goalX = (left + right) / 2
      goalZoom = clamp(height / Math.max(0.44, (right - left + 0.14) / aspect()), 1, height / 0.32)
    }
  }
  function pick(i) {
    if (i < 0 || closing || wanted === i) return
    wanted = i
    point(-1)
    if (!detail() && travel === 1) take()
  }
  function take() {
    selected = wanted
    out = 0
    magnify = desired = 1
    pan.set(0, 0)
    speed.set(0, 0)
    // Present the front at a slight angle to show the spine and plastic edges.
    spin.setFromEuler(new T.Euler(-0.064, 0.32, -0.035, 'YXZ'))
    snapping = false
    ui.mode(games[selected])
    measure()
    const slot = row.slots[selected]
    startLift = slot.hover
    root.position.copy(slot.position)
    root.position.z += 0.022 * startLift
    root.position.y += 0.003 * startLift
    root.quaternion.copy(slot.rotation)
    veil.material.opacity = 0
    row.lift(selected, ui.source)
  }
  function step(dir) {
    if (!detail()) {
      if (!matches.length) return
      const at = matches.findIndex((g) => g.index === pointed)
      const g =
        matches[
          (at < 0 ? (dir > 0 ? 0 : matches.length - 1) : at + dir + matches.length) % matches.length
        ]
      point(g.index)
      goalX = g.home.position[0]
      goalZoom = Math.max(goalZoom, height / 0.47)
      return
    }
    wanted = ((wanted < 0 ? selected : wanted) + dir + games.length) % games.length
  }
  function scale(f) {
    if (detail()) {
      desired = clamp(desired * f, 0.7, 4.4)
      if (desired <= 1) pan.set(0, 0)
    } else {
      goalZoom = clamp(goalZoom * f, 1, height / 0.293)
      if (pointed >= 0 && f > 1) goalX = games[pointed].home.position[0]
      if (goalZoom === 1) goalX = 0
    }
  }
  function command(op) {
    if (!active || closing) return
    if (op === 'back') {
      if (detail()) wanted = -1
      else {
        wanted = -1
        closing = true
        point(-1)
        row.filter(null)
        touches.clear()
      }
      return
    }
    if (op === 'help') {
      show(
        'Spieleregal',
        `
        <p><b>Im Regal</b><br>Ziehe die Reihe zur Seite oder wähle eine Konsole. Tippe auf eine Hülle oder suche oben nach dem Titel.</p>
        <p><b>In der Hand</b><br>Ziehe die Hülle zum Drehen. Zum Zoomen nutze zwei Finger, das Mausrad oder die Tasten + und −. Verschiebe den Ausschnitt mit zwei Fingern oder mit Umschalt und Ziehen.</p>
        <p><b>Spiel wechseln</b><br>Wische über den Titel oder nutze die Pfeile.</p>
        <p><b>Tastatur</b><br>Mit ← und → auswählen, mit Eingabe herausnehmen, mit W, A, S und D drehen. 0 setzt die Ansicht zurück. Esc führt einen Schritt zurück.</p>`,
      )
    }
    if (op === 'left' || op === 'right') step(op === 'left' ? -1 : 1)
    if (op === 'zoomIn' || op === 'zoomOut') scale(op === 'zoomIn' ? 1.28 : 1 / 1.28)
    if (detail() && ['front', 'backside', 'spine', 'reset'].includes(op)) {
      speed.set(0, 0)
      target.copy(angle(op === 'backside' ? Math.PI : op === 'spine' ? Math.PI / 2 : 0))
      snapping = true
      pan.set(0, 0)
      if (op === 'reset') desired = 1
    } else if (op === 'reset') filter(matches)
  }
  function turn(dx, dy) {
    snapping = false
    spin.premultiply(new Q().setFromEuler(new T.Euler(dy, dx, 0, 'YXZ'))).normalize()
  }
  function animate(dt) {
    if (!detail()) return
    const dir = wanted === selected ? 1 : -1
    out = clamp(out + dir * tickSize(dt / (dir === 1 ? 0.97 : 0.81)), 0, 1)
    if (!out && dir < 0) {
      row.put()
      selected = -1
      if (wanted >= 0) {
        take()
        if (reduced.matches) return animate(dt)
      } else ui.mode(null)
      return
    }
    const ease = reduced.matches ? 1 : 1 - Math.exp(-dt * 13)
    magnify = lerp(magnify, desired, ease)
    if (snapping) spin.slerp(target, ease)
    else if (!touches.size && !reduced.matches && speed.lengthSq() > 0.00001) {
      turn(speed.x * dt, speed.y * dt)
      speed.multiplyScalar(Math.exp(-dt * 8))
    }
    const g = games[selected],
      slot = row.slots[selected]
    // First translate along the slot normal until the trailing edge has
    // cleared both neighbours and the shelf lip. Reverse this path to return.
    const lift = smoothstep(out, 0, 0.49),
      present = smoothstep(out, 0.49, 1)
    root.position.copy(slot.position)
    if (dir < 0) startLift = 0
    root.position.z = lerp(slot.position.z + 0.022 * startLift, hold, lift)
    root.position.y += lerp(0.003 * startLift, 0.006, lift)
    root.quaternion.copy(slot.rotation).slerp(front, present)
    root.quaternion.multiply(home.clone().slerp(spin, smoothstep(out, 0.76, 1)))
    veil.material.opacity = present * 0.69
    // A zoomed-in cover can be panned using two fingers or Shift+drag.
    const view = caseHeight / magnify
    pan.x = clamp(pan.x, -g.width * unit * 0.49, g.width * unit * 0.49)
    pan.y = clamp(pan.y, -g.height * unit * 0.49, g.height * unit * 0.49)
    return {
      x: slot.position.x + pan.x,
      y: root.position.y + pan.y,
      z: hold,
      view,
      mix: smoothstep(out, 0.22, 1),
    }
  }
  function update(dt) {
    row.tick(reduced.matches ? 1 : dt)
    if (!active) return
    travel = clamp(travel + (closing ? -1 : 1) * tickSize(dt / 1.06), 0, 1)
    focus(travel)
    const { position, look, near, direction, span } = snapshots
    if (closing && travel === 0) {
      orbit.target.copy(look)
      camera.position.copy(position)
      camera.zoom = (2 * camera.top) / span
      camera.near = near
      camera.updateProjectionMatrix()
      orbit.enabled = true
      orbit.update()
      active = false
      ui.close()
      return
    }
    const k = reduced.matches ? 1 : 1 - Math.exp(-dt * 12)
    zoom = lerp(zoom, goalZoom, k)
    goalX = clamp(goalX, -width * 0.5, width * 0.5)
    center = lerp(center, goalX, k)
    if (travel === 1 && !detail() && wanted >= 0) take()
    const d = animate(dt)
    const mix = d?.mix ?? 0
    const cart = new V(lerp(center, d?.x ?? 0, mix), lerp(0.151, d?.y ?? 0, mix), hold * mix)
    const dest = cart.applyQuaternion(anchor.getWorldQuaternion(new Q())).add(origin)
    const t = smoothstep(travel, 0, 1)
    orbit.target.copy(look).lerp(dest, t)
    const dir = direction.clone().lerp(nearDirection, t).normalize()
    camera.position.copy(orbit.target).addScaledVector(dir, 40)
    camera.lookAt(orbit.target)
    const extent = lerp(height / zoom, d?.view ?? 1, mix)
    // Keep the side buttons clear of the end games in narrow windows.
    ui.panel.classList.toggle(
      'compact-row',
      !detail() &&
        (extent > 0.77 || (aspect() < 0.9 && extent >= 0.53 && innerHeight > 700)) &&
        innerWidth < 1040,
    )
    camera.zoom = (2 * camera.top) / Math.exp(lerp(Math.log(span), Math.log(extent), t))
    // Cut away furniture on the camera side only at close range.
    camera.near = lerp(near, 39.12, smoothstep(travel, 0.38, 0.92))
    camera.updateProjectionMatrix()
  }
  function open() {
    if (active) return
    active = true
    closing = false
    travel = 0
    center = goalX = 0
    zoom = goalZoom = 1
    orbit.enabled = false
    Object.assign(snapshots, {
      position: camera.position.clone(),
      look: orbit.target.clone(),
      near: camera.near,
      direction: camera.position.clone().sub(orbit.target).normalize(),
      span: (camera.top * 2) / camera.zoom,
    })
    measure()
    ui.open()
    if (aspect() < 0.9) {
      // Make spines easy to tap on phones. “Alle” still frames the complete row.
      const visibleHeight = Math.max(0.54, 0.25 / aspect())
      zoom = goalZoom = height / visibleHeight
      center = goalX = (visibleHeight * aspect() - width) / 2 - 0.012
    }
  }
  function hit(e) {
    ray.setFromCamera(
      { x: (2 * e.clientX) / innerWidth - 1, y: 1 - (2 * e.clientY) / innerHeight },
      camera,
    )
    return row.hit(ray)
  }
  const xy = (e) => new T.Vector2(e.clientX, e.clientY)
  const distance = () => [...touches.values()][0].distanceTo([...touches.values()][1])
  function pointer(e) {
    if (!active) return
    e.stopImmediatePropagation()
    if (closing || travel < 1) return
    const p = xy(e),
      id = e.pointerId
    if (e.type === 'pointerdown') {
      if (e.button !== 0) return
      ui.cancelSearch()
      canvas.setPointerCapture(id)
      touches.set(id, p)
      speed.set(0, 0)
      drag = touches.size === 1 ? { start: p, tap: true, time: e.timeStamp } : null
      if (touches.size === 2) pinch = distance()
      if (!detail()) point(hit(e))
      return
    }
    if (e.type === 'pointerleave' && !touches.has(id)) {
      if (!detail()) point(-1)
      return
    }
    if (e.type === 'pointermove') {
      if (!touches.has(id)) {
        if (!detail() && e.pointerType === 'mouse' && !touches.size) point(hit(e))
        return
      }
      const delta = p.clone().sub(touches.get(id))
      touches.set(id, p)
      const factor = (2 * camera.top) / (camera.zoom * innerHeight)
      if (touches.size === 2) {
        const d = distance()
        if (pinch > 1 && d > 1) scale(d / pinch)
        pinch = d
        if (detail()) pan.add(new T.Vector2(-delta.x, delta.y).multiplyScalar(factor / 2))
        else goalX -= (delta.x * factor) / 2
      } else if (drag) {
        if (drag.start.distanceTo(p) > 5) drag.tap = false
        if (!drag.tap) {
          if (!detail()) {
            point(-1)
            goalX -= delta.x * factor
          } else if (e.shiftKey) pan.add(new T.Vector2(-delta.x, delta.y).multiplyScalar(factor))
          else {
            const a = delta.multiplyScalar(5 / Math.min(innerHeight, innerWidth))
            turn(a.x, a.y)
            speed
              .copy(a)
              .multiplyScalar(1000 / Math.max(12, e.timeStamp - drag.time))
              .clampLength(0, 4)
          }
        }
        drag.time = e.timeStamp
      }
      return
    }
    if (!touches.delete(id)) return
    if (drag && e.type === 'pointerup') {
      if (!detail() && drag.tap) pick(hit(e))
      if (e.timeStamp - drag.time > 90) speed.set(0, 0)
    }
    drag = null
  }
  for (const name of [
    'pointerdown',
    'pointermove',
    'pointerup',
    'pointercancel',
    'pointerleave',
    'lostpointercapture',
  ])
    canvas.addEventListener(name, pointer, true)
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!active) return
      e.preventDefault()
      e.stopImmediatePropagation()
      if (!detail() && Math.abs(e.deltaX) > Math.abs(e.deltaY))
        goalX += (e.deltaX * height) / zoom / innerHeight
      else scale(Math.exp(-clamp(e.deltaY, -180, 180) * 0.002))
    },
    { capture: true, passive: false },
  )
  addEventListener('keydown', (e) => {
    if (!active || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey)
      return
    if (e.key === 'Escape') {
      e.preventDefault()
      if (!ui.cancelSearch()) command('back')
      return
    }
    if (ui.searching()) return
    const op = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      '+': 'zoomIn',
      '=': 'zoomIn',
      '-': 'zoomOut',
      0: 'reset',
    }[e.key]
    if (op) {
      e.preventDefault()
      command(op)
    }
    if (e.key === 'Enter' && !detail() && pointed >= 0 && document.activeElement === ui.panel) {
      e.preventDefault()
      pick(pointed)
    }
    if (!detail() && (op === 'left' || op === 'right')) {
      ui.panel.tabIndex = -1
      ui.panel.focus()
    }
    if (detail() && ['a', 'd', 'w', 's'].includes(e.key))
      turn({ a: -0.24, d: 0.24 }[e.key] || 0, { w: -0.24, s: 0.24 }[e.key] || 0)
  })
  function resize(destination) {
    // Restore the room with the same framing as a regular resize outside the shelf.
    snapshots.position.copy(destination.target).add(destination.offset)
    snapshots.look.copy(destination.target)
    snapshots.direction.copy(destination.offset).normalize()
    snapshots.span = (2 * camera.top) / destination.zoom
    measure()
    filter(matches)
  }
  return {
    open,
    update,
    resize,
    get active() {
      return active
    },
  }
}
