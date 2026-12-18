import * as T from 'three'
import { scene, rooms, walls, state } from './model.js'
import { loadPhotos } from './house.js'

// Seconds, x, z, heading from north, pitch. Keep headings continuous around 180°.
// Knots through the centres of the doors keep the walk clear of the frames.
const route = [
  [0, 3.35, -1.34, -52, -6],
  [2.4, 1.43, -1.46, -43, -5],
  [4, 1.36, -2.36, 5, -4],
  [5.9, 1.43, -3.65, 61, -2],
  [7.6, 1.23, -4.55, 7, -9],
  [9.6, 0.98, -6, 0, -8],
  [11.4, 1.13, -7.32, -17, -9],
  [13, 1.32, -7.92, -32, -9],
  [15.4, 1.42, -7.72, 74, -8],
  [17.6, 1.22, -7.04, 166, -6],
  [19.1, 1.01, -6, 184, -8],
  [21, 1.18, -4.72, 220, -6],
  [22.7, 0.71, -4.2, 264, -6],
  [23.8, 0, -4.16, 266, -6],
  [25.8, -1.64, -4.13, 236, -9],
  [28, -2.44, -4.16, 198, -9],
  [29.6, -2.56, -4.18, 189, -7],
  [32, -2.68, -4.12, 270, -8],
  [33.7, -2.6, -4.06, 312, -14],
  [35, -2.43, -4.12, 343, -9],
  [37, -1.98, -4.17, 437, -6],
  [39.6, 0, -4.19, 449, -5],
  [41.3, 1.26, -4.16, 488, -7],
  [42.6, 1.38, -3.57, 543, -7],
  [44, 1.09, -2.57, 546, -4],
  [47, 1.07, 0, 540, -6],
  [49.3, 1.07, 1.89, 580, -7],
  [51, 0.97, 3.42, 529, -10],
  [52.7, 1.58, 4.14, 464, -8],
  [54.1, 2.52, 4.22, 452, -7],
  [55.5, 3.57, 4.27, 471, -12],
  [57.2, 4.04, 4.83, 524, -12],
  [59.3, 4.06, 5.25, 599, -10],
  [61, 3.63, 4.56, 647, -6],
  [62.5, 2.56, 4.23, 636, -7],
  [64.3, 1.35, 4.18, 641, -8],
  [66, 0.02, 3.95, 649, -6],
  [68, -1.18, 4.44, 667, -7],
  [70.5, -2.53, 5.27, 685, -10],
  [72.5, -3.02, 5.35, 654, -12],
  [74.6, -3.19, 5.15, 622, 4],
  [76.5, -3.23, 5.18, 627, 10],
  [78.8, -2.77, 5.56, 548, -5],
  [80.8, -1.82, 6.51, 518, -7],
  [82.6, -1.49, 7.8, 530, -7],
  [85, -0.56, 9.42, 553, -8],
  [87.6, 0.02, 10.55, 511, -12],
  [90, 0.12, 11.05, 482, -12],
  [92, 0.16, 11.34, 476, -11],
]
const stops = [
  [0, 'Flur'],
  [9, 'Bad'],
  [22, 'Schlafzimmer'],
  [31, 'Gaming-Ecke'],
  [38, 'Durch den Flur'],
  [47, 'Essbereich'],
  [53, 'Küche'],
  [63, 'Wohnzimmer'],
  [72, 'Musik & Spieleregal'],
  [81, 'Terrasse'],
  [86, 'Garten'],
]
const duration = route.at(-1)[0]
const path = new T.CubicInterpolant(
  route.map((k) => k[0]),
  route.flatMap((k) => k.slice(1)),
  4,
)
const radians = T.MathUtils.degToRad
const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')

export function createTour(orbit) {
  const camera = new T.PerspectiveCamera(65, 1, 0.035, 65)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // The cutaway has no roof. Only the walking camera sees the underside.
  const ceiling = new T.Mesh(
    new T.PlaneGeometry(12.3, 18.8),
    new T.MeshStandardMaterial({ color: 0xfff4dd }),
  )
  ceiling.position.set(0.15, 3.11, -1.6)
  ceiling.rotation.x = Math.PI / 2
  ceiling.visible = false
  scene.add(ceiling)
  const controls = document.createElement('section')
  controls.id = 'tour'
  controls.hidden = true
  controls.setAttribute('aria-label', 'Wohnungstour')
  controls.innerHTML = `
    <div class="tour-head"><div><small>WOHNUNGSTOUR</small><strong aria-live="polite"></strong></div>
    <button data-exit aria-label="Tour beenden"><span>Beenden</span> ×</button></div>
    <div class="tour-bar">
    <button data-prev aria-label="Vorige Station">‹</button>
    <button data-play></button>
    <button data-next aria-label="Nächste Station">›</button>
    <input type="range" min="0" max="${duration}" step=".1" value="0" aria-label="Position der Tour">
    <span class="time"></span></div>`
  document.body.append(controls)
  const find = (s) => controls.querySelector(s)
  const seek = find('input'),
    play = find('[data-play]')
  const prev = find('[data-prev]'),
    next = find('[data-next]')
  let time = 0,
    running = false,
    active = false,
    restore,
    lastStop = -1,
    previous
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.fov = T.MathUtils.clamp(76 / camera.aspect ** 0.46, 55, 92)
    camera.updateProjectionMatrix()
  }
  function pause(paused) {
    running = !paused
    const icon = running
      ? 'M8 5v14M16 5v14'
      : time === duration
        ? 'M4 10a8 8 0 1 1 1 7M4 4v6h6'
        : 'M7 5v14l12-7Z'
    play.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}" fill="${!running && time < duration ? 'currentColor' : 'none'}"/></svg>`
    play.setAttribute(
      'aria-label',
      running ? 'Pause' : time === duration ? 'Tour wiederholen' : 'Abspielen',
    )
  }
  function jump(t) {
    time = T.MathUtils.clamp(t, 0, duration)
    const [x, z, yaw, pitch] = path.evaluate(time)
    camera.position.set(x, 1.64, z)
    camera.rotation.set(radians(pitch), -radians(yaw), 0, 'YXZ')
    const index = stops.findLastIndex(([start]) => time >= start)
    if (index !== lastStop) {
      lastStop = index
      find('strong').textContent = stops[index][1]
    }
    prev.disabled = time === 0
    next.disabled = index === stops.length - 1
    seek.value = time
    const display = clock(time) + ' / ' + clock(duration)
    if (find('.time').textContent !== display) {
      seek.setAttribute('aria-valuetext', stops[index][1] + ', ' + clock(time))
      find('.time').textContent = display
    }
    if (time === duration) pause(true)
  }
  function start() {
    if (active) return
    active = true
    previous = document.activeElement
    orbit.enabled = false
    const saved = []
    function change(obj, key, value) {
      if (!obj) return
      const old = obj[key]
      saved.push(() => {
        obj[key] = old
      })
      obj[key] = value
    }
    for (const { g, low, interior } of walls) {
      change(g, 'visible', true)
      change(low, 'visible', false)
      if (interior)
        g.traverse((o) => {
          if (!o.userData.action?.door) return
          change(o.userData.action, 'on', true)
          change(o.rotation, 'y', -1.49)
        })
    }
    for (const r of rooms) {
      change(r.furniture, 'visible', true)
      change(r.obstruction, 'visible', true)
    }
    restore = () => saved.forEach((fn) => fn())
    ceiling.visible = true
    state.shadows = true
    loadPhotos()
    resize()
    document.body.classList.add('touring')
    controls.hidden = false
    jump(0)
    pause(reduced.matches)
    play.focus({ preventScroll: true })
  }
  function exit() {
    if (!active) return
    active = false
    restore()
    restore = null
    ceiling.visible = false
    state.shadows = true
    orbit.enabled = true
    controls.hidden = true
    document.body.classList.remove('touring')
    previous?.focus({ preventScroll: true })
  }
  function toggle() {
    if (time === duration) jump(0)
    pause(running)
  }
  function skip(dir) {
    const dest =
      dir > 0 ? stops[lastStop + 1] : stops[time - stops[lastStop][0] > 2 ? lastStop : lastStop - 1]
    jump(dest?.[0] ?? (dir > 0 ? duration : 0))
    if (!running) pause(true)
  }
  prev.onclick = () => skip(-1)
  next.onclick = () => skip(1)
  play.onclick = toggle
  find('[data-exit]').onclick = exit
  seek.oninput = () => {
    jump(+seek.value)
    pause(true)
  }
  addEventListener('keydown', (e) => {
    if (!active || e.ctrlKey || e.altKey || e.metaKey) return
    if (e.key === 'Escape') exit()
    else if (e.code === 'Space' && !e.repeat) toggle()
    else if (e.target !== seek && ['ArrowLeft', 'ArrowRight'].includes(e.key))
      skip(e.key === 'ArrowRight' ? 1 : -1)
    else return
    e.preventDefault()
  })
  return {
    start,
    resize,
    camera,
    get active() {
      return active
    },
    update(dt) {
      if (running) jump(time + dt)
    },
  }
}
