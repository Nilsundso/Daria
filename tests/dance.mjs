import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activity, fits, walkable } from '../wohnung/welten/plan.js'
import { dancePose, stepRoom } from '../wohnung/welten/dance.js'
import { routine } from '../wohnung/welten/routine.js'
import { turn } from '../wohnung/welten/gait.js'

const m = { scale: 1, upper: 0.41, lower: 0.42, width: 0.107, ankle: 0.075 }
const targets = [0, 1].map((i) => activity('dance', i).at)
const anchors = targets.map(([x, z, yaw]) => [x, 0, z, yaw - Math.PI])
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' ≠ ' + b)

test('Drehung und acht spiegelgleiche Schritte haben immer ein festes Standbein', () => {
  const prior = []
  for (let n = 0; n <= 1400; n++) {
    const pair = anchors.map((p, i) => dancePose(p, targets[i][2], n / 1400, m))
    near(pair[0].z, pair[1].z)
    for (const [i, frame] of pair.entries()) {
      if (n === 0 || n === 1400) {
        near(turn(frame.yaw, n ? targets[i][2] : anchors[i][3]), 0)
        near(frame.z, anchors[i][2])
        near(frame.height, m.upper + m.lower + m.ankle)
        near(frame.weight, 0)
      }
      const planted = frame.feet.filter((f) => f.y === m.ankle)
      assert.ok(planted.length >= 1)
      if (n) {
        assert.ok(Math.abs(frame.z - prior[i].z) < 0.01)
        assert.ok(Math.abs(frame.height - prior[i].height) < 0.01)
        assert.ok(Math.abs(turn(frame.yaw, prior[i].yaw)) < 0.025)
        for (const [j, f] of frame.feet.entries()) {
          const last = prior[i].feet[j]
          if (f.y === m.ankle && last.y === m.ankle) {
            near(f.x, last.x)
            near(f.z, last.z)
            near(turn(f.yaw, last.yaw), 0)
          }
          if (n > 182) near(f.y, pair[1 - i].feet[1 - j].y)
        }
      }
      prior[i] = frame
    }
  }
})

test('Ein Hocker neben einem der Tanzplätze verkürzt beide Schritte', () => {
  const stool = { kind: 1, x: -2.6, z: 6.2, rot: 0 }
  assert.ok(fits(stool, []))
  assert.ok(anchors.every(([x, , z]) => walkable(x, z, [stool])))
  assert.equal(stepRoom(anchors, []), 0.24)
  const space = stepRoom(anchors, [stool])
  assert.equal(space, 0)
  for (const [i, p] of anchors.entries()) {
    const step = dancePose(p, targets[i][2], 0.38, m, space)
    near(step.z, p[2])
    assert.ok(step.feet.some((f) => f.y > m.ankle))
  }
})

test('Abbruch springt weder beim Eindrehen noch in der zweiten Tanzhälfte', () => {
  for (const time of [0.35, 2.8, 3.5, 6.55]) {
    const actors = anchors.map((p, i) => ({
      p: [...p], i, queue: [{ ...activity('dance', i), sync: 1 }, activity('wave', i)],
    }))
    const run = routine(actors, () => [], { moment: () => assert.fail('Abbruch zählt nicht') })
    run.advance(time)
    const times = () => actors.map((a) => a.queue[0].elapsed)
    const before = times()
    assert.ok(before.every((t) => t > 0))
    run.cancel(actors[1].queue[0])
    assert.deepEqual(times(), before)
    run.advance(0.01)
    times().forEach((t, i) => near(t, before[i] + (before[i] < 3.5 ? -0.02 : 0.02)))
    run.advance(2)
    assert.ok(actors.every((a) => a.queue[0].key === 'wave'))
  }
})
