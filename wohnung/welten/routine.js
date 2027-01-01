import { walkingGrid, activity, seatAction, ovenClear } from './plan.js'
import { duration, seated } from './orders.js'
import { planWalks } from './walking.js'
import { route } from './gait.js'
import { atBed } from './bed.js'
import { baked } from './meals.js'
import { transferStart, transferDuration } from './baking.js'
export { turn } from './gait.js'

const point = (path, i) => path[Math.min(path.length - 1, i)]
const front = (a) => a.queue[0]
const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const shared = (a, b) => !!a?.sync && a.sync === b?.sync
// Some actions animate the turn from the actual arrival angle.
const faceOnArrival = (q) => !seated(q.key) && !atBed(q.key) && q.key !== 'serve' && q.key !== 'dance'
const rewind = (q) =>
  ((q.key === 'dance' || atBed(q.key)) && q.elapsed < duration(q) / 2) ||
  q.key === 'snackPrep' ||
  q.key === 'portion' ||
  q.key === 'prepare' ||
  (q.key === 'bake' && q.elapsed < (q.unload ? duration(q) / 2 : transferStart + transferDuration))

// Travel and the two action queues advance on the same simulation clock.
// Only a new head or a changed floor plan triggers a new path search.
export function routine(actors, items, events = {}) {
  let grid, trip
  for (const a of actors) {
    a.status = 'idle'
    a.distance = 0
  }
  function invalidate() {
    trip = null
    grid = null
  }
  function cancel(q) {
    if (!q) return
    for (const a of actors) {
      a.queue = a.queue.filter((item) => {
        if (item !== q && !shared(item, q)) return true
        if (item.key === 'serve') {
          a.status = 'idle'
          a.track = null
          a.distance = 0
          return false
        }
        if (!item.started) return false
        // Reverse the entry blend or finish the exit already in progress.
        // Leave the next action intact, even when stopping a shared activity.
        item.cancelled = true
        // Rewind preparation from the visible pose. Reflecting the
        // clock halfway through would move a portion to the wrong side.
        if (item.unload || item.key === 'dance' || atBed(item.key) || rewind(item)) return true
        if (item.key === 'bake') {
          // After docking, map the original seven-second oven cycle to
          // its matching closing pose without reloading the tray.
          item.elapsed = Math.max(item.elapsed, duration(item) + transferDuration - item.elapsed)
          item.progress = item.elapsed / duration(item)
          return true
        }
        const exit =
          item.key === 'film'
            ? 1 - 2 / duration(item)
            : baked(item.recipe)
            ? 0.5
            : seated(item.key)
            ? 0.72
            : 0.81
        item.elapsed = Math.max(item.elapsed, duration(item) - item.elapsed, duration(item) * exit)
        item.progress = item.elapsed / duration(item)
        return true
      })
    }
  }
  function clear() {
    trip = null
    for (const a of actors) {
      a.queue = []
      a.status = 'idle'
      a.distance = 0
      a.stride = 0
      a.track = null
    }
  }
  function schedule(heads) {
    const starts = actors.map((a) => [a.p[0], a.p[2]])
    const targets = heads.map((q, i) => {
      if (!q || q.started || (q.sync && !shared(q, heads[1 - i]))) return null
      return q.at
    })
    let plan = { paths: starts.map((p) => [p]) }
    if (targets.some(Boolean)) {
      grid ??= walkingGrid(items())
      plan = planWalks(
        grid,
        starts,
        targets,
        heads.map((q) => !!q?.started),
      )
    }
    const { paths, hold, failed } = plan
    if (failed !== undefined || (hold !== undefined && shared(...heads))) {
      const q = heads[failed ?? hold]
      cancel(q)
      events.blocked?.(q)
      return null
    }
    // Both paths start on the same clock, including an initial pivot.
    // Offsetting one route independently would invalidate reservations.
    let pivot = 0
    for (const a of actors) {
      a.track = route(paths[a.i], a.p[3])
      pivot = Math.max(pivot, a.track?.duration || 0)
    }
    const spans = []
    for (let n = 1; n < Math.max(...paths.map((p) => p.length)); n++) {
      spans.push(Math.max(0.001, ...paths.map((p) => length(point(p, n - 1), point(p, n)))))
    }
    return {
      heads,
      pivot,
      paths,
      hold,
      targets,
      spans,
      n: 0,
      offset: 0,
      v: 0,
      remaining: spans.reduce((a, b) => a + b, 0),
    }
  }
  function move(dt) {
    const { paths, spans } = trip
    if (trip.n >= spans.length) return
    if (trip.pivot > 0) {
      const time = Math.min(dt, trip.pivot)
      for (const a of actors) {
        const w = a.track
        if (!w?.duration) continue
        w.elapsed = time === trip.pivot ? w.duration : Math.min(w.duration, w.elapsed + time)
        a.p[3] = w.from + w.rotate * (w.elapsed / w.duration)
      }
      trip.pivot -= time
      dt -= time
      if (dt <= 0) return
    }
    const accel = 8
    trip.v = Math.min(1.75, trip.v + accel * dt, Math.sqrt(2 * accel * trip.remaining))
    let step = trip.v * dt
    while (step > 1e-8 && trip.n < spans.length) {
      const n = trip.n,
        len = spans[n],
        distance = Math.min(step, len - trip.offset)
      trip.offset += distance
      trip.remaining = Math.max(0, trip.remaining - distance)
      step -= distance
      for (const a of actors) {
        const path = paths[a.i],
          start = point(path, n),
          end = point(path, n + 1)
        const dx = end[0] - start[0],
          dz = end[1] - start[1]
        if (!dx && !dz) continue
        const part = trip.offset / len
        const advance = (Math.hypot(dx, dz) * distance) / len
        a.p[0] = start[0] + dx * part
        a.p[2] = start[1] + dz * part
        a.p[3] = Math.atan2(dx, dz)
        a.track.distance += advance
        a.distance += advance
        a.stride = (a.stride || 0) + advance
        events.walk?.(a)
        if (a.stride >= 0.55) {
          a.stride -= 0.55
          events.step?.(a)
        }
      }
      if (trip.offset >= len - 1e-9) {
        trip.n++
        trip.offset = 0
      }
    }
  }
  function substep(dt) {
    const heads = actors.map(front)
    if (!trip || heads.some((q, i) => trip.heads[i] !== q)) trip = schedule(heads)
    if (!trip) return
    move(dt)
    const ready = actors.map(
      ({ i }) => trip.hold !== i && !!trip.targets[i] && trip.n >= trip.paths[i].length - 1,
    )
    // Resolve both arrivals before starting either timer.
    for (const a of actors) {
      const i = a.i,
        q = heads[i]
      const enRoute = trip.n < trip.paths[i].length - 1
      if (!q) {
        a.status = enRoute ? 'yield' : 'idle'
        continue
      }
      if (!q.started && (!ready[i] || (q.sync && !ready[1 - i]))) {
        a.status = enRoute ? (trip.targets[i] && trip.hold !== i ? 'walk' : 'yield') : 'wait'
        if (ready[i] && faceOnArrival(q)) a.p[3] = q.at[2]
        continue
      }
      if (q.key === 'go') {
        a.queue.shift()
        a.status = 'idle'
        continue
      }
      if (!q.started) {
        q.started = true
        q.elapsed = 0
        if (faceOnArrival(q)) a.p[3] = q.at[2]
        events.begin?.(a, q)
      }
      a.status = q.cancelled ? 'stop' : 'active'
      if (q.cancelled && rewind(q)) {
        q.elapsed = Math.max(0, q.elapsed - 2 * dt)
        q.progress = q.elapsed / duration(q)
        if (!q.elapsed) {
          a.queue.shift()
          a.status = 'idle'
          events.end?.(a, q)
        }
        continue
      }
      const speed = q.cancelled && (q.unload || q.key === 'dance' || atBed(q.key)) ? 2 : 1
      q.elapsed = Math.min(duration(q), q.elapsed + dt * speed)
      q.progress = q.elapsed / duration(q)
      if (!q.cancelled) events.perform?.(a, q, dt)
    }
    // A follow-up occupies the same two queue slots, even in a full agenda.
    // Both actors start the next walk together, without a second reward.
    if (heads[0]?.progress === 1 && shared(...heads) && !heads[0].cancelled) {
      const next = events.followUp?.(heads[0])
      if (next) {
        for (const a of actors) {
          events.end?.(a, heads[a.i])
          a.queue[0] = { ...next[a.i], sync: heads[0].sync }
          a.status = 'wait'
        }
        return
      }
    }
    // Complete a pair in a single update. Account for the shared moment once.
    for (const a of actors) {
      const q = heads[a.i]
      if (q?.progress !== 1) continue
      if (q.key === 'dance') a.p[3] = q.at[2]
      // Keep preparation and carrying in one queue slot. Queued and legacy
      // eating tasks without the marker still start directly at the sofa.
      if (q.key === 'snackPrep' && !q.cancelled) {
        const layout = items().filter((f) => f.kind >= 12)
        a.queue[0] = { ...activity('eat', a.i, null, layout), snack: q.snack, carrying: true }
      } else a.queue.shift()
      a.status = 'idle'
      if (q.sync && !q.cancelled && a.i === 0) events.moment?.(q)
      events.end?.(a, q)
    }
  }
  function advance(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return
    for (const a of actors) a.distance = 0
    const steps = Math.ceil(dt * 30)
    for (let n = 0; n < steps; n++) substep(dt / steps)
  }
  return { advance, clear, cancel, invalidate }
}

// Recreate actions from validated intent and the saved apartment. Replan
// unfinished walks from each saved foot position once both queues exist.
export function restoreAgenda(actors, room) {
  const items = room.furniture.concat(room.layout || [])
  let count = 0
  for (const a of actors) {
    let order = 0
    a.queue = []
    for (const item of room.agenda[a.i]) {
      let task
      if (item.key === 'go') task = { key: item.key, at: [...item.goal, 0] }
      else if (item.seat !== undefined) {
        task = seatAction(room.furniture[item.seat], a.i, item.key, items, [a.p[0], a.p[2]])
        if (!task) continue
        task.seat = item.seat
      } else task = activity(item.key, a.i, item.animal, room.layout)
      if (item.together) task.sync = ++order
      if (item.recipe) task.recipe = item.recipe
      if (item.snack) task.snack = item.snack
      if (item.carrying) task.carrying = true
      if (item.unload) task.unload = true
      // Older kitchens could place furniture in front of the drawer.
      // Finish their queued meal with the original hob animation.
      if (
        a.i === 0 &&
        ['cook', 'bake'].includes(item.key) &&
        baked(item.recipe) &&
        !ovenClear(items, item.key === 'bake')
      )
        task.hob = true
      if (item.elapsed !== undefined) {
        task.started = true
        task.elapsed = item.elapsed
        task.progress = task.elapsed / duration(task)
        if (item.stopping) task.cancelled = true
      }
      a.queue.push(task)
    }
    count = Math.max(count, order)
  }
  for (const a of actors) {
    const q = front(a)
    a.status = !q
      ? 'idle'
      : q.started
      ? q.cancelled
        ? 'stop'
        : 'active'
      : q.sync && !shared(q, front(actors[1 - a.i]))
      ? 'wait'
      : 'walk'
  }
  return count
}
