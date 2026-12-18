import * as T from 'three'
import { box, canvas, group, moving, lights, glow, scene } from '../model.js'

// Same library frame and plank positions as the room. Keep its lighting on the
// existing master switch, without another point light or shadow pass.
export const led = { on: true }
export let anchor
export function walnutGrain() {
  const map = canvas((c, n) => {
    c.fillStyle = '#633c2b'
    c.fillRect(0, 0, n, n)
    for (let i = 0; i < 620; i++) {
      const y = (i * 73.47) % n
      c.beginPath()
      for (let x = 0; x <= n; x += 4)
        c.lineTo(x, y + Math.sin(x * 0.021 + y * 0.08) * 3 + Math.sin(x * 0.008 + i * 0.02) * 2)
      c.strokeStyle = i % 3 ? '#31130725' : '#ffc28a36'
      c.lineWidth = 0.4 + (i % 5) * 0.24
      c.stroke()
    }
  }, 512)
  return new T.MeshStandardMaterial({ map, roughness: 0.69 })
}

export function gameBay(parent, y) {
  lights.push(led)
  // Local origin is the centre of the bottom front edge of the games.
  anchor = moving(group(parent, 0.27, y - 0.3705, 0.407, 0, 'shelf'))
  anchor.name = 'Spieleregal'
  const liner = canvas((c, n) => {
    const grad = c.createLinearGradient(0, 0, 0, n)
    grad.addColorStop(0, '#ffb44c')
    grad.addColorStop(0.14, '#97512b')
    grad.addColorStop(0.53, '#432111')
    grad.addColorStop(1, '#29140b')
    c.fillStyle = grad
    c.fillRect(0, 0, n, n)
  }, 128)
  const back = new T.MeshBasicMaterial({ map: liner })
  box(anchor, 0, 0.169, -0.36, 1.214, 0.343, 0.006, back)
  const strip = glow(0xffdf92)
  box(anchor, 0, 0.33, -0.301, 1.185, 0.009, 0.028, strip, 0.004)
  moving(anchor, () => {
    strip.color.set(led.on ? 0xfff8d1 : 0x806553)
    back.color.setScalar(led.on ? 1 : 0.15)
  })
}

// Fade out the other compartments during the final part of the approach.
// Use the original world transforms and lights even in the close-up.
export function focusBay(camera) {
  const layer = 1
  const normal = camera.layers.mask
  const surround = new T.Group()
  anchor.add(surround)
  const grain = walnutGrain().map
  grain.wrapS = grain.wrapT = T.MirroredRepeatWrapping
  grain.repeat.set(10, 22)
  grain.offset.set(0.5, 0.31)
  const walnut = new T.MeshBasicMaterial({ map: grain, transparent: true, depthWrite: false })
  const trim = new T.MeshBasicMaterial({ color: 0x9d613e, transparent: true, depthWrite: false })
  const wood = new T.MeshBasicMaterial({ color: 0x603825, transparent: true, depthWrite: false })
  // Fill the view outside the opening, including very tall phone displays.
  const outline = new T.Shape()
  outline.moveTo(-8, -8)
  outline.lineTo(8, -8)
  outline.lineTo(8, 8)
  outline.lineTo(-8, 8)
  outline.closePath()
  const aperture = new T.Path()
  aperture.moveTo(-0.604, 0)
  aperture.lineTo(-0.604, 0.337)
  aperture.lineTo(0.604, 0.337)
  aperture.lineTo(0.604, 0)
  aperture.closePath()
  outline.holes.push(aperture)
  const frame = new T.ShapeGeometry(outline)
  const uv = frame.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 16, uv.getY(i) / 16)
  const surroundFace = new T.Mesh(frame, walnut)
  surroundFace.position.z = 0.075
  surround.add(surroundFace)
  for (const s of [-1, 1]) {
    // Raised rim and a fine warm highlight on the inner edge.
    box(
      surround,
      0,
      s === 1 ? 0.338 : -0.002,
      0.079,
      1.214,
      0.003,
      0.004,
      trim,
      0.001,
    ).renderOrder = 1
    box(
      surround,
      0,
      s === 1 ? 0.351 : -0.014,
      -0.145,
      1.22,
      0.028,
      0.446,
      wood,
      0.004,
    ).renderOrder = 0.5
    box(surround, s * 0.618, 0.168, -0.145, 0.028, 0.34, 0.446, wood, 0.004).renderOrder = 0.5
  }
  surround.visible = false
  anchor.traverse((o) => o.layers.enable(layer))
  scene.traverse((o) => {
    if (o.isLight) o.layers.enable(layer)
  })
  return (travel) => {
    const opacity = T.MathUtils.smoothstep(travel, 0.8, 1)
    if (travel === 1) camera.layers.set(layer)
    else camera.layers.mask = normal
    surround.visible = opacity > 0
    walnut.opacity = wood.opacity = trim.opacity = opacity
    walnut.color.setScalar(led.on ? 0.52 : 0.18)
  }
}
