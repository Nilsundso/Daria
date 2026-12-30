import test from 'node:test'
import assert from 'node:assert/strict'
import { activity } from '../wohnung/welten/plan.js'
import { approach } from '../wohnung/welten/seating.js'
import { routine } from '../wohnung/welten/routine.js'

function dimensions(scale, legs = 1, build = 1) {
  const size = 0.838 * scale * legs
  return {
    scale,
    upper: size * 0.51,
    lower: size * 0.49,
    width: 0.107 * scale * build,
    ankle: 0.0745 * scale,
  }
}
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' vs ' + b)
function compare(a, b) {
  for (const k of ['x', 'z', 'yaw', 'height', 'chair', 'bend']) near(a[k], b[k])
  for (let i = 0; i < 2; i++)
    for (const k of ['x', 'y', 'z', 'yaw']) near(a.feet[i][k], b.feet[i][k])
}

test('Beide Stühle und vier Sofarichtungen behalten Sitzhöhe und getrennte Standfüße', () => {
  for (const rot of [null, 0, 1, 2, 3]) {
    const dining = rot === null
    const layout = dining ? [] : [{ kind: 12, rot, x: -2.75, z: 9.25 }]
    const targets = [0, 1].map((i) => activity(dining ? 'dine' : 'hug', i, null, layout))
    for (const dir of [-1, -0.7, -0.5, -0.2, 0, 0.2, 0.5, 0.7, 1]) {
      for (const size of [
        dimensions(1),
        dimensions(0.615, 0.75, 0.75),
        dimensions(1.25, 1.25, 1.25),
      ]) {
        const sample = (t, i) => {
          const { at, finish } = targets[i]
          return approach([at[0], 0, at[1], finish[3] + Math.PI * dir], finish, t, dining, size)
        }
        for (let i = 0; i < 2; i++) {
          const start = sample(0, i),
            seat = sample(0.5, i),
            { at, finish } = targets[i]
          near(start.x, at[0])
          near(start.z, at[1])
          near(seat.x, finish[0])
          near(seat.z, finish[2])
          near(seat.height - 0.096 * size.scale, finish[1])
          near(seat.chair, 0)
          near(sample(0.17, i).chair, dining ? 0.4 : 0)
          for (let n = 0; n < 240; n++) {
            const t = n / 840
            const frame = sample(t, i)
            if (n % 7 === 0) compare(frame, sample(1 - t, i))
            if (!i) {
              const other = sample(t, 1)
              const gap = Math.hypot(frame.x - other.x, frame.z - other.z)
              assert.ok(gap >= 0.56, gap)
            }
            const [a, b] = frame.feet
            if (t <= 0.16) near(Math.min(a.y, b.y), size.ankle)
            assert.ok(a.y >= size.ankle && b.y >= size.ankle)
            const separation = (b.x - a.x) * Math.cos(frame.yaw) - (b.z - a.z) * Math.sin(frame.yaw)
            assert.ok(separation > size.width, [dir, rot, i, n, separation, size.width].join(' '))
          }
        }
      }
    }
  }
})

test('Abbruch führt aus jedem Abschnitt der Sitzbewegung ohne Sprung zum Ausgangspunkt', () => {
  for (const t of [0.031, 0.116, 0.173, 0.205, 0.251, 0.387, 0.5, 0.826, 0.935]) {
    const actors = [0, 1].map((i) => {
      const task = activity('dine', i)
      return {
        i,
        p: [task.at[0], 0, task.at[1], -1.6],
        queue: [{ ...task, started: true, progress: t, elapsed: t * 7, sync: 1 }],
      }
    })
    let moments = 0
    const flow = routine(actors, () => [], {
      moment() {
        moments++
      },
    })
    const sample = (a) => approach(a.p, a.queue[0].finish, a.queue[0].progress, true, dimensions(1))
    const previous = actors.map(sample)
    flow.cancel(actors[1].queue[0])
    actors.forEach((a, i) => compare(previous[i], sample(a)))
    flow.advance(2)
    assert.ok(actors.every((a) => a.queue.length === 0))
    assert.equal(moments, 0)
  }
})
