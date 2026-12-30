import test from 'node:test'
import assert from 'node:assert/strict'
import { activity, walkingGrid, walkable } from '../wohnung/welten/plan.js'
import { planWalks, separation, clearance } from '../wohnung/welten/walking.js'
import { routine, turn } from '../wohnung/welten/routine.js'

const grid = walkingGrid()
const start = [
  [0, 3.55],
  [-1, 3.25],
]
const pos = (a) => [a.p[0], a.p[2]]
const go = (at) => ({ key: 'go', at: [...at, 0] })
const at = (route, n) => route[Math.min(n, route.length - 1)]
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

function simulation(starts = start) {
  const actors = starts.map(([x, z], i) => ({ i, p: [x, 0, z, 0], queue: [] }))
  let frame = 0,
    sync = 0
  const log = [],
    moments = [],
    blocked = []
  const record = (event, a, q) => log.push([event, a.i, q.key, frame])
  const flow = routine(actors, () => [], {
    begin: (a, q) => record('begin', a, q),
    end: (a, q) => record('end', a, q),
    blocked: (q) => blocked.push(q.key),
    moment: (q) => moments.push(q.key),
  })
  const pair = (key) => {
    sync++
    return actors.map((a) => {
      const q = { ...activity(key, a.i), sync }
      a.queue.push(q)
      return q
    })
  }
  function tick(dt = 0.05) {
    frame++
    flow.advance(dt)
    assert.ok(distance(...actors.map(pos)) >= clearance - 1e-7)
    for (const a of actors) assert.ok(walkable(...pos(a)), JSON.stringify(a.p))
  }
  function until(fn, dt) {
    for (let i = 0; i < 1500 && !fn(); i++) tick(dt)
    assert.ok(fn(), JSON.stringify(actors))
  }
  const done = (dt) => until(() => actors.every((a) => a.queue.length === 0), dt)
  return { actors, log, blocked, moments, flow, pair, tick, until, done }
}

test('Door swaps reserve the entire segment, including the last stationary cell', () => {
  assert.equal(separation([0, 0], [1, 0], [1, 0], [0, 0]), 0)
  assert.ok(Math.abs(turn(Math.PI - 0.05, -Math.PI + 0.05) - 0.1) < 1e-8)
  for (const starts of [
    [
      [-1, -4.2],
      [1, -4.2],
    ],
    [
      [1, -7],
      [1, -5],
    ],
    [
      [-3.2, -3.8],
      [1, -3],
    ],
    start,
  ]) {
    const goals = starts.slice().reverse()
    const { paths, hold } = planWalks(grid, starts, goals)
    assert.equal(hold, undefined)
    const [a, b] = paths
    for (let t = 0; t < Math.max(a.length, b.length); t++) {
      const min = separation(at(a, t), at(a, t + 1), at(b, t), at(b, t + 1))
      assert.ok(min >= clearance ** 2 - 1e-8)
      for (const path of paths) {
        const p = at(path, t),
          q = at(path, t + 1)
        assert.ok(walkable((p[0] + q[0]) / 2, (p[1] + q[1]) / 2))
      }
    }
    const { actors, done } = simulation(starts)
    actors.forEach((a, i) => a.queue.push(go(goals[i])))
    done()
    actors.forEach((a, i) => assert.ok(distance(pos(a), goals[i]) < 0.15))
  }
})

test('Idle actors can give way, occupied actors keep their place', () => {
  const starts = [
    [1, -7],
    [1, -6],
  ]
  const goals = [[1, -6], null]
  const waiting = planWalks(grid, starts, goals, [false, true])
  assert.equal(waiting.hold, 0)
  assert.deepEqual(
    waiting.paths,
    starts.map((p) => [p]),
  )
  const moving = planWalks(grid, starts, goals)
  assert.deepEqual(moving.paths[0].at(-1), goals[0])
  assert.ok(distance(...moving.paths.map((p) => p.at(-1))) >= clearance)
})

test('Two individual visits to the sink are served in turn', () => {
  const { actors, done, log, blocked, moments } = simulation()
  actors.forEach((a) => a.queue.push(activity('brush', a.i)))
  done(0.1)
  assert.deepEqual(
    log.map((r) => r[0]),
    ['begin', 'end', 'begin', 'end'],
  )
  assert.notEqual(log[0][1], log[2][1])
  assert.deepEqual(blocked, [])
  assert.deepEqual(moments, [])
})

test('Paired actions wait for a solo action and both arrivals, pause and complete together', () => {
  const { actors, done, log, pair, until, moments, tick } = simulation()
  actors[0].queue.push(activity('wave', 0))
  const [a, b] = pair('cook')
  pair('hug')
  until(() => actors[1].status === 'wait')
  assert.equal(b.started, undefined)
  until(() => a.started)
  assert.equal(a.progress, b.progress)
  const before = a.elapsed
  tick(0)
  assert.equal(a.elapsed, before)
  done(0.4)
  assert.deepEqual(moments, ['cook', 'hug'])
  for (const key of moments) {
    const rows = log.filter((row) => row[2] === key)
    assert.equal(rows.length, 4)
    assert.equal(rows[0][3], rows[1][3])
    assert.equal(rows[2][3], rows[3][3])
  }
})

test('Removing pending and active pairs keeps later actions and never adds a moment', () => {
  const { actors, done, pair, log, flow, until, moments, tick } = simulation()
  const [a] = pair('hug')
  const [b, c] = pair('dance')
  actors[0].queue.push(activity('wave', 0))
  tick()
  flow.cancel(a)
  assert.deepEqual(
    actors.map((a) => a.queue.length),
    [2, 1],
  )
  until(() => b.progress > 0.3)
  flow.cancel(c)
  tick()
  assert.deepEqual(
    actors.map((a) => a.status),
    ['stop', 'stop'],
  )
  done()
  assert.deepEqual(moments, [])
  assert.deepEqual(
    log.filter((r) => r[0] === 'begin').map((r) => r[2]),
    ['dance', 'dance', 'wave'],
  )
})

test('Unreachable paired targets fail once, then the next task proceeds', () => {
  const { actors, done, pair, blocked, log, moments } = simulation()
  pair('cook')[1].at = [99, 99, 0]
  actors[1].queue.push(activity('wave', 1))
  done()
  assert.deepEqual(blocked, ['cook'])
  assert.deepEqual(moments, [])
  assert.equal(log.at(-1)[2], 'wave')
})

test('Check every floor edge and 500 reproducible crossings in the connected apartment', () => {
  const pool = [grid.index([1, 0])]
  const seen = new Set(pool)
  for (const id of pool)
    for (const n of grid.links[id]) {
      if (!seen.has(n)) {
        seen.add(n)
        pool.push(n)
      }
    }
  for (const [id, p] of grid.points.entries())
    if (p)
      for (const n of grid.links[id]) {
        if (n <= id) continue
        const q = grid.points[n]
        for (let i = 1; i < 20; i++)
          assert.ok(
            walkable(p[0] + ((q[0] - p[0]) * i) / 20, p[1] + ((q[1] - p[1]) * i) / 20),
            JSON.stringify([p, q]),
          )
      }
  let seed = 17127
  const pick = () => {
    seed = (seed * 48271) % 2147483647
    return grid.points[pool[seed % pool.length]]
  }
  for (let i = 0; i < 500; ) {
    const from = [pick(), pick()]
    if (distance(...from) < clearance) continue
    const goals = i++ % 2 ? from.slice().reverse() : [pick(), pick()]
    const { paths, hold } = planWalks(grid, from, goals)
    assert.ok(paths, JSON.stringify([from, goals]))
    for (const [j, path] of paths.entries()) if (j !== hold) assert.deepEqual(path.at(-1), goals[j])
    const [a, b] = paths
    for (let t = 0; t < Math.max(a.length, b.length); t++) {
      const min = separation(at(a, t), at(a, t + 1), at(b, t), at(b, t + 1))
      assert.ok(min >= clearance ** 2 - 1e-8)
    }
  }
})
