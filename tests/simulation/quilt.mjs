import './geometry.mjs'
import assert from 'node:assert/strict'
import { bedPose } from '../../wohnung/welten/bed.js'
import { activity } from '../../wohnung/welten/plan.js'

const T = await import('three')
const { avatar } = await import('../../wohnung/welten/avatar.js')
const { character } = await import('../../wohnung/welten/save.js')
const { quilt } = await import('../../wohnung/welten/quilt.js')
const ray = new T.Raycaster()
ray.ray.direction.set(0, -1, 0)
const vertex = new T.Vector3()
let samples = 0
for (const index of [0, 1]) {
  const bed = new T.Group()
  const side = index ? -1 : 1
  const unfold = quilt(bed, side)
  const sheet = bed.children[0]
  const { finish } = activity('sleep', index, null, [{ kind: 14, x: 0, z: 0, rot: 0 }])
  for (const height of [0.75, 1, 1.25]) {
    const rig = avatar({ ...character(index), height, legs: height }, 'traum')
    const m = rig.dimensions
    const frame = bedPose([0, 0, 2, 0], finish, 0.5, m, side)
    rig.root.position.set(frame.x, frame.height - m.upper - m.lower - m.ankle, frame.z)
    rig.pose(7, 0, 0, 'sleep', 0.5, frame)
    rig.root.updateWorldMatrix(true, true)
    for (const foot of ['ankle-negative', 'ankle-positive']) {
      const shoe = rig.root.getObjectByName(foot).children.find((o) => o.isMesh)
      const tip = new T.Vector3(0, -Infinity, 0)
      for (let i = 0; i < shoe.geometry.attributes.position.count; i++) {
        shoe.getVertexPosition(i, vertex).applyMatrix4(shoe.matrixWorld)
        if (vertex.y > tip.y) tip.copy(vertex)
      }
      // Cast vertically through the highest point of the actual shoe mesh.
      // Test the lift during deployment as well as the fully unfolded state.
      ray.ray.origin.set(tip.x, 3, tip.z)
      for (let step = 0; step <= 20; step++) {
        unfold(step / 20, m)
        assert.equal(sheet.visible, step > 0)
        if (!step) continue
        const hits = ray.intersectObject(sheet, false)
        if (!hits.length && step < 10) continue
        assert.ok(hits.length)
        const gap = hits[0].point.y - tip.y
        assert.ok(gap > 0, JSON.stringify({ height, foot, step, gap }))
        samples++
      }
    }
    const before = sheet.geometry.attributes.position.array.slice()
    unfold(0)
    unfold(0.52, m)
    unfold(1, m)
    assert.deepEqual(sheet.geometry.attributes.position.array, before)
    rig.dispose()
  }
}
console.log(samples, 'covered shoe tips cleared the fabric during unfolding and after reload')
