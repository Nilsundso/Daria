import './geometry.mjs'
import assert from 'node:assert/strict'
const T = await import('three')
const { avatar } = await import('../../wohnung/welten/avatar.js')
const { character, worldOptions, resolveWorld } = await import('../../wohnung/welten/save.js')
assert.deepEqual(worldOptions, [
  'Unser Zuhause – Knetmodus (Klassik)',
  'Traumleben',
  'Blockabenteuer',
])
assert.equal(resolveWorld('?welt=zuhause', { preferred: 'traum' }), 'zuhause')

// Derive ratios from the short hairstyle and the distance to the floor, without
// including invisible props, shadows or the floor indicator in the height.
const box = new T.Box3()
const base = character(1)
const copy = structuredClone(base)
function heads(style) {
  const rig = avatar(base, style)
  rig.pose(0, 0, 0)
  rig.root.updateMatrixWorld(true)
  box.setFromObject(rig.head, true)
  const ratio = box.max.y / (box.max.y - box.min.y)
  rig.dispose()
  return ratio
}
const classic = heads('zuhause'),
  life = heads('traum')
assert.ok(classic < 4 && classic > 2)
assert.ok(life > 5.7 && life < 7.6)
assert.deepEqual(base, copy)

let variants = 0
for (const factor of [0.65, 1, 1.35]) {
  const shapes = new Set()
  for (let style = 0; style < 6; style++) {
    const p = Object.assign(character(1), {
      style,
      outfit: style % 5,
      beard: style % 3,
      glasses: style === 3,
    })
    for (const key of [
      'height',
      'build',
      'face',
      'eye',
      'brow',
      'nose',
      'lip',
      'ears',
      'shoulder',
      'legs',
      'muscle',
    ])
      p[key] = factor
    const saved = structuredClone(p)
    const rig = avatar(p, 'traum')
    rig.pose(1.47, 0.05, 0.6)
    rig.root.updateMatrixWorld(true)
    const meshes = []
    rig.root.traverse((o) => {
      if (!o.isMesh) return
      meshes.push(o)
      for (const field of Object.values(o.geometry.attributes))
        assert.ok(field.array.every(Number.isFinite))
      o.geometry.computeBoundingSphere()
      assert.ok(Number.isFinite(o.geometry.boundingSphere.radius))
    })
    const skin = rig.head.children.find((o) => o.isMesh)
    assert.ok(skin.material.vertexColors)
    assert.ok(new Set(skin.geometry.attributes.color.array).size > 500)
    box.setFromObject(rig.head, true)
    shapes.add([box.min.z, box.max.y, box.max.x].map((x) => x.toFixed(5)).join('/'))
    assert.ok(box.containsPoint(rig.smile.getWorldPosition(new T.Vector3())))
    let releases = 0
    for (const mesh of meshes) mesh.geometry.addEventListener('dispose', () => releases++)
    rig.dispose()
    assert.equal(releases, meshes.length)
    assert.deepEqual(p, saved)
    variants++
  }
  assert.equal(shapes.size, 6)
}
console.log({ classic, life, variants }, 'body heights in heads, finite meshes and cleanup OK')
