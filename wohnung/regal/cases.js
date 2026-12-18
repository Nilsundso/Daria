import * as T from 'three'
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js'
import { games, unit } from './collection.js'
import { anchor, led } from './furniture.js'
import { spines, cols, rows, clearDetail, loadDetail } from './textures.js'
import { state, box } from '../model.js'

const V = T.Vector3,
  half = Math.PI / 2
const plastic = new T.MeshStandardMaterial({ roughness: 0.36, metalness: 0.02 })
const ink = new T.MeshBasicMaterial({ map: spines })
const plane = new T.PlaneGeometry()
const unitBox = new RoundedBoxGeometry(105, 170, 11, 1, 1.9).scale(1 / 105, 1 / 170, 1 / 11)
const hidden = new T.Matrix4().makeScale(0, 0, 0)
const tmp = new T.Color()

function faceUV(geo, index) {
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(
      i,
      ((index % cols) + 0.006 + uv.getX(i) * 0.988) / cols,
      1 - (Math.floor(index / cols) + 0.002 + (1 - uv.getY(i)) * 0.996) / rows,
    )
  }
  uv.needsUpdate = true
}

// Idle cases share two draws. Use the same resting transforms for picking,
// hover, extraction and exact reinsertion. Scale only the selected LOD up.
export function cases() {
  const n = games.length
  const bodies = new T.InstancedMesh(unitBox, plastic, n)
  const geo = plane.clone()
  const offsets = games.flatMap((g) => [g.index % cols, rows - 1 - Math.floor(g.index / cols)])
  geo.setAttribute('tile', new T.InstancedBufferAttribute(new Float32Array(offsets), 2))
  const labels = ink.clone()
  labels.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute vec2 tile;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        '#include <uv_vertex>\n vMapUv = (tile + vec2(.006,.002) + uv*vec2(.988,.996))/vec2(' +
          cols +
          '.,' +
          rows +
          '.);',
      )
  }
  const faces = new T.InstancedMesh(geo, labels, n)
  for (const mesh of [bodies, faces]) {
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.userData.action = 'shelf'
    mesh.boundingSphere = new T.Sphere(new V(0, 0.15, -0.08), 0.72)
    anchor.add(mesh)
  }
  const slots = games.map((g) => {
    const position = new V(...g.home.position)
    const rotation = new T.Quaternion().setFromEuler(new T.Euler(...g.home.rotation))
    const matrix = new T.Matrix4().compose(position, rotation, new V(...g.home.scale))
    const body = matrix.clone().scale(new V(g.width * unit, g.height * unit, g.thickness * unit))
    const label = matrix
      .clone()
      .multiply(new T.Matrix4().makeTranslation((-g.width * unit) / 2 - 0.0001, 0, 0))
      .multiply(new T.Matrix4().makeRotationY(-half))
      .scale(new V((g.thickness - 1.6) * unit, (g.height - 5) * unit, 1))
    return { position, rotation, body, label, hover: 0, bright: 1, color: new T.Color(g.color) }
  })
  let chosen = -1,
    pointed = -1,
    matches = null
  const detail = detailedCase()
  bodies.name = 'Hüllen'
  faces.name = 'Rücken'
  detail.root.name = 'Ausgewählte Hülle'
  function update(i) {
    const s = slots[i]
    const hide = i === chosen
    const lift = 0.022 * s.hover
    for (const [mesh, matrix] of [
      [bodies, s.body],
      [faces, s.label],
    ]) {
      const m = matrix.clone()
      m.elements[14] += lift
      m.elements[13] += 0.003 * s.hover
      mesh.setMatrixAt(i, hide ? hidden : m)
      mesh.instanceMatrix.needsUpdate = true
    }
    const a = s.bright * (1 + s.hover * 0.24)
    faces.setColorAt(i, tmp.setScalar(a * (0.89 + 0.07 * Math.sin(i * 42))))
    bodies.setColorAt(i, tmp.copy(s.color).multiplyScalar(a * 0.71))
    faces.instanceColor.needsUpdate = bodies.instanceColor.needsUpdate = true
  }
  slots.forEach((s, i) => update(i))
  return {
    detail,
    slots,
    hit(ray) {
      return ray.intersectObject(bodies, false)[0]?.instanceId ?? -1
    },
    hover(i) {
      pointed = i
    },
    filter(set) {
      matches = set
    },
    lift(i, onSource) {
      chosen = i
      update(i)
      detail.show(games[i], onSource)
    },
    put() {
      const i = chosen
      chosen = -1
      detail.hide()
      slots[i].hover = 0
      update(i)
    },
    tick(dt) {
      const light = led.on ? 1 - state.night * 0.13 : 0.85 - state.night * 0.55
      labels.color.setRGB(light, light * 0.969, light * 0.913)
      ink.color.copy(labels.color)
      const k = 1 - Math.exp(-dt * 20)
      slots.forEach((s, i) => {
        const h = pointed === i && chosen < 0 ? 1 : 0
        const value = matches && !matches.has(i) && !h ? 0.29 : 1
        if (s.hover === h && s.bright === value) return
        s.hover = Math.abs(h - s.hover) < 0.005 ? h : T.MathUtils.lerp(s.hover, h, k)
        s.bright = Math.abs(value - s.bright) < 0.005 ? value : T.MathUtils.lerp(s.bright, value, k)
        if (chosen !== i) update(i)
      })
    },
  }
}

function detailedCase() {
  const root = new T.Group()
  const frame = plastic.clone()
  const lip = new T.MeshStandardMaterial({ roughness: 0.48 })
  const panels = {}
  // Two rounded lips, a recessed closure, clasp and inset paper, in mm.
  const inside = new T.Group()
  root.add(inside)
  box(inside, -0.48, 0, 0, 0.04, 0.983, 0.98, frame, 0.016)
  box(inside, -0.008, 0, 0, 0.956, 0.97, 0.72, lip, 0.011)
  for (const y of [-0.36, 0, 0.36]) box(inside, 0.478, y, 0, 0.025, 0.085, 0.82, frame, 0.008)
  for (const s of [1, -1]) {
    const side = s === 1 ? 'front' : 'back'
    const panel = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2,
      }),
    )
    panel.rotation.y = s === 1 ? 0 : Math.PI
    panel.position.z = 0.504 * s
    panel.scale.set(0.965, 0.961, 1)
    panels[side] = panel
    inside.add(panel)
    const cover = new T.Mesh(
      new RoundedBoxGeometry(105, 170, 3, 2, 1.3).scale(1 / 105, 1 / 170, 0.29 / 3),
      frame,
    )
    cover.position.z = s * 0.355
    inside.add(cover)
  }
  const spine = new T.Mesh(plane.clone(), ink)
  spine.rotation.y = -half
  spine.position.x = -0.504
  inside.add(spine)
  // Low-opacity clear protective sleeve, with reflected light on curved edges.
  const foil = new T.Mesh(
    unitBox,
    new T.MeshPhongMaterial({
      transparent: true,
      depthWrite: false,
      opacity: 0.055,
      shininess: 48,
      specular: 0x624b3c,
    }),
  )
  foil.scale.set(1.004, 1.003, 1.012)
  foil.renderOrder = 5
  inside.add(foil)
  const veil = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({
      color: 0x160d0a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  )
  veil.scale.set(6, 6, 1)
  veil.position.set(0, 0.16, 0.093)
  veil.renderOrder = 2
  anchor.add(veil, root)
  root.visible = veil.visible = false
  return {
    root,
    veil,
    show(game, onSource) {
      const { width: w, height: h, thickness: d } = game
      inside.scale.set(w * unit, h * unit, d * unit)
      frame.color.set(game.color).multiplyScalar(0.78)
      lip.color.set(game.color).multiplyScalar(0.36)
      spine.scale.set((d - 1.6) / d, (h - 5) / h, 1)
      spine.geometry.attributes.uv.copy(plane.attributes.uv)
      faceUV(spine.geometry, game.index)
      root.visible = veil.visible = true
      loadDetail(game, (side, { map, source }) => {
        const mat = panels[side].material
        panels[side].name = side
        panels[side].visible = !!map
        mat.map = map
        mat.needsUpdate = true
        onSource(side, source)
      })
    },
    hide() {
      clearDetail()
      root.visible = veil.visible = false
      for (const m of Object.values(panels)) m.material.map = null
    },
  }
}
