import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route, walkingPose, turn } from '../wohnung/welten/gait.js'
import { activity, walkingGrid } from '../wohnung/welten/plan.js'
import { planWalks } from '../wohnung/welten/walking.js'
import { routine } from '../wohnung/welten/routine.js'

const grid = walkingGrid()
const places = ['dine', 'sit', 'water', 'brush', 'sleep', 'cook', 'dance', 'pet', 'hold', 'wc']
function build(scale, legs) {
  return {
    scale,
    width: 0.107 * scale * 1.25,
    upper: 0.372 * scale * legs,
    lower: 0.357 * scale * legs,
    ankle: 0.075 * scale,
  }
}
const proportions = [build(0.615, 0.75), build(0.615, 1.25), build(1.25, 0.75), build(1.25, 1.25)]
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z, p.y - q.y)
const sample = (walk, m, d) => {
  walk.distance = d
  return walkingPose(walk, m)
}
test('Anlauf, Stand- und Schwungfuß über Kurven, kurze Rückwege und Endpunkte', (t) => {
  let samples = 0,
    transfers = 0,
    pathsTested = 0
  for (const from of places)
    for (const to of places) {
      if (from === to) continue
      const starts = [0, 1].map((i) => activity(from, i).at.slice(0, 2))
      const targets = [0, 1].map((i) => activity(to, i).at)
      const { paths } = planWalks(grid, starts, targets)
      if (!paths) continue
      for (const path of paths) {
        const walk = route(path, -0.5)
        if (!walk) continue
        pathsTested++
        walk.elapsed = walk.duration
        for (const m of proportions) {
          let last
          for (let d = 0; d < walk.length; d += 0.015) {
            const pose = sample(walk, m, d),
              { x, z, yaw, height, feet, phase } = pose
            const c = Math.cos(yaw),
              s = Math.sin(yaw)
            const [a, b] = feet
            const gap = (b.x - a.x) * c - (b.z - a.z) * s
            assert.ok(gap >= 1.7 * m.width)
            assert.equal(Math.min(a.y, b.y), m.ankle)
            if (last && Math.round(last.phase) === Math.round(phase)) {
              const planted = Math.round(phase) % 2 ? 0 : 1
              assert.equal(distance(feet[planted], last.feet[planted]), 0)
            }
            feet.forEach((f, i) => {
              const w = (i ? 1 : -1) * m.width
              const extent = Math.hypot(f.x - x - w * c, f.z - z + w * s, height - f.y)
              assert.ok(extent <= m.upper + m.lower + 1e-8)
            })
            last = pose
            samples++
          }
          const { count, span } = walk.steps
          for (let i = 0; i < count; i++) {
            const a = sample(walk, m, span * (i + 0.5 - 1e-7))
            const b = sample(walk, m, span * (i + 0.5 + 1e-7))
            for (const j of [0, 1]) assert.ok(distance(a.feet[j], b.feet[j]) < 1e-6)
            transfers++
          }
          const end = sample(walk, m, walk.length)
          for (const foot of end.feet) assert.ok(Math.abs(foot.y - m.ankle) < 1e-8)
          assert.ok(Math.abs(turn(end.yaw, walk.point(walk.length).yaw)) < 1e-8)
        }
      }
    }
  assert.ok(pathsTested > 100)
  t.diagnostic(JSON.stringify({ pathsTested, samples, transfers }))
})

test('Vor dem Losgehen auf der Stelle drehen und zum Ausweichen kurz rückwärts gehen', () => {
  const walk = route(
    [
      [0, 0],
      [0, 0],
      [0, 1],
      [0, 1],
      [0, 0.6],
      [0, 1.6],
    ],
    Math.PI,
  )
  const m = proportions[0]
  assert.ok(walk.duration > 0)
  for (let n = 0; n < 60; n++) {
    walk.elapsed = (walk.duration * n) / 60
    const {
      x,
      z,
      feet: [a, b],
    } = walkingPose(walk, m)
    assert.equal(x, 0)
    assert.equal(z, 0)
    assert.ok(distance(a, b) > m.width)
    assert.equal(Math.min(a.y, b.y), m.ankle)
  }
  walk.elapsed = walk.duration
  for (const d of [0, 1, 1.1, 1.25, 1.38, 1.45, 2.4]) {
    const f = sample(walk, m, d)
    assert.ok(Math.abs(turn(f.yaw, 0)) < 1e-6)
    assert.deepEqual(walkingPose(walk, m), f)
  }
  assert.equal(
    route(
      [
        [0, 0],
        [0, 0],
      ],
      1,
    ),
    null,
  )
})

test('Vom Herd an beide Tischplätze ohne Versatz zwischen reserviertem Weg und Körper', () => {
  for (const dt of [1 / 120, 1 / 30, 0.1, 0.4]) {
    const actors = [0, 1].map((i) => {
      const { at } = activity('cook', i)
      return { i, p: [at[0], 0, at[1], at[2]], queue: [{ ...activity('dine', i), sync: 1 }] }
    })
    let moments = 0
    const flow = routine(actors, () => [], {
      moment() {
        moments++
      },
    })
    const walked = [0, 0]
    for (let n = 0; n < 30 / dt && !moments; n++) {
      flow.advance(dt)
      for (const a of actors)
        if (a.status === 'walk') {
          const f = walkingPose(a.track, proportions[a.i])
          assert.ok(Math.hypot(f.x - a.p[0], f.z - a.p[2]) < 1e-7)
          if (a.track.distance > 0.4) walked[a.i]++
        }
    }
    assert.equal(moments, 1)
    assert.ok(walked.every((n) => n > 1))
  }
})
