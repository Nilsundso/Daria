import * as T from 'three'
import { dialog } from '../interface.js'

// Standard mapping only. A dead zone is essential on controllers with stick drift.
export function gamepad(ctx) {
  let was = []
  function poll(dt) {
    if (typeof navigator.getGamepads !== 'function') return
    let pad
    try {
      pad = Array.from(navigator.getGamepads()).find((p) => p?.mapping === 'standard')
    } catch {
      return
    }
    if (!pad) {
      was = []
      return
    }
    const held = pad.buttons.map((b) => b.pressed)
    const edge = (i) => held[i] && !was[i]
    const axis = (i) => (Math.abs(pad.axes[i] || 0) > 0.16 ? pad.axes[i] : 0)
    const x = axis(0),
      y = axis(1),
      vx = axis(2),
      vy = axis(3)
    const { orbit, camera, mode, view } = ctx
    const modal = dialog.open ? dialog : document.querySelector('#cinema[open]')
    if (modal) {
      const list = [...modal.querySelectorAll('button:not([disabled]),input,select')].filter(
        (o) => o.getClientRects().length,
      )
      const n = list.indexOf(document.activeElement)
      if (list.length) {
        if (edge(12) || edge(14)) list[(n + list.length - 1) % list.length].focus()
        if (edge(13) || edge(15)) list[(n + 1) % list.length].focus()
        if (edge(0)) list[n]?.click()
      }
      if (edge(1)) modal.close()
    } else if (!ctx.busy()) {
      if (edge(9)) ctx.chooser()
      else if (mode.walking) {
        mode.controller?.({ x, y, vx, vy, dt, held, edge })
      } else if (mode.eye) {
        mode.rotateHead(vx * dt * 2, vy * dt * 2)
        if (edge(1)) mode.eyes(false)
      } else {
        if (x || y || vx || vy) {
          ctx.free()
          ctx.stopFollowing?.()
          const target = orbit.target
          const v = camera.position.clone().sub(target)
          const spherical = new T.Spherical().setFromVector3(v)
          const delta = new T.Vector3(x, 0, y).applyAxisAngle(
            new T.Vector3(0, 1, 0),
            spherical.theta,
          )
          target.addScaledVector(delta, (dt * 6) / camera.zoom)
          spherical.theta -= vx * dt * 1.9
          spherical.phi = T.MathUtils.clamp(
            spherical.phi + vy * dt,
            orbit.minPolarAngle,
            orbit.maxPolarAngle,
          )
          camera.position.setFromSpherical(spherical).add(target)
        }
        if (held[6] || held[7]) view.zoom(Math.exp(dt * ((held[7] ? 1 : 0) - (held[6] ? 1 : 0))))
        if (edge(1)) view.focus(-1)
        if (edge(4) || edge(5)) view.focus((ctx.room() + 9 + (edge(5) ? 1 : -1)) % 9)
      }
    }
    was = held
  }
  return poll
}
