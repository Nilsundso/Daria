// Compact save format. Runtime paths, rig transforms and reserved cells are always rebuilt.
import { validDishes, isRecipe, baked } from './meals.js'
import { bakeDuration, fullBake } from './baking.js'
export const snacks = { fruit: 'Obstspieße', bread: 'Käsebrote', cucumber: 'Gurkentaler' }
export const verbs = {
  sit: ['Hinsetzen', 1],
  read: ['Lesen', 3],
  nook: ['Im Sessel lesen', 3],
  hug: ['Kuscheln', 4],
  film: ['Filmabend', 3],
  hold: ['Händchen halten', 4],
  sleep: ['Schlafen', 1],
  rest: ['Im Bett entspannen', 1],
  bedRead: ['Im Bett lesen', 3],
  cuddle: ['Im Bett kuscheln', 4],
  snackPrep: ['Snack zubereiten', 0],
  eat: ['Snack essen', 0],
  cook: ['Kochen', 0],
  prepare: ['Backblech belegen', 3],
  bake: ['Backen', 3],
  portion: ['Anrichten', 3],
  serve: ['Servieren', 3],
  dine: ['Essen', 0],
  dance: ['Tanzen', 3],
  pet: ['Streicheln', 4],
  water: ['Gießen', 3],
  wash: ['Duschen', 2],
  brush: ['Zähne putzen', 2],
  wc: ['Toilette benutzen', 5],
  play: ['Spielen', 3],
  wave: ['Winken', 4],
  drink: ['Trinken', 0],
}
// Leave two seconds at either end for sitting down and getting back up.
export const filmLength = 20
const times = {
  film: filmLength + 4,
  sleep: 14,
  rest: 14,
  bedRead: 16,
  cuddle: 16,
  serve: 3.6,
  snackPrep: 4.2,
  prepare: 5.2,
  bake: bakeDuration,
  portion: 6.4,
}
export const duration = (q) => (q.unload ? fullBake : times[q.key] ?? 7)
export const seated = (key) => ['sit', 'read', 'nook', 'play', 'eat', 'hug', 'dine', 'film'].includes(key)
export const pairedOnly = (key) =>
  ['hold', 'hug', 'cuddle', 'dine', 'film', 'serve', 'prepare', 'bake', 'portion'].includes(key)
const pairs = new Set(['sit', 'cook', 'dance', 'play', 'sleep'])
const seats = new Set(['sit', 'read', 'play'])

function encode(q) {
  const item = { key: q.key }
  if (q.key === 'go') item.goal = q.at.slice(0, 2)
  if (q.seat !== undefined) item.seat = q.seat
  if (q.animal) item.animal = q.animal
  if (q.recipe) item.recipe = q.recipe
  if (q.snack) item.snack = q.snack
  if (q.carrying) item.carrying = true
  if (q.unload) item.unload = true
  if (q.sync) item.together = true
  if (q.started) {
    item.elapsed = q.elapsed
    if (q.cancelled) item.stopping = true
  }
  return item
}
export function captureAgenda(actors) {
  if (!actors.some((a) => a.queue.length)) return
  return actors.map((a) => a.queue.map(encode))
}
function validTask(item, index, room) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false
  const { key, goal, seat, animal, together, elapsed, stopping } = item
  if (typeof key !== 'string') return false
  if (key === 'go')
    return (
      Object.keys(item).length === 2 &&
      Array.isArray(goal) &&
      goal.length === 2 &&
      goal.every((v) => Number.isFinite(v) && Math.abs(v) < 20)
    )
  if (!Object.hasOwn(verbs, key) || goal !== undefined) return false
  if (animal !== undefined && (key !== 'pet' || animal !== 'hippo')) return false
  if (
    item.snack !== undefined &&
    (!['snackPrep', 'eat'].includes(key) ||
      typeof item.snack !== 'string' ||
      !Object.hasOwn(snacks, item.snack))
  )
    return false
  if (key === 'snackPrep' && !item.snack) return false
  if (
    item.carrying !== undefined &&
    (item.carrying !== true || key !== 'eat' || index !== 0 || !item.snack)
  )
    return false
  if ((key === 'prepare' || key === 'bake') && !baked(item.recipe)) return false
  if ((key === 'bake' || key === 'portion') && index !== 0) return false
  if (item.unload !== undefined && (item.unload !== true || key !== 'bake')) return false
  if (
    item.recipe !== undefined &&
    (!isRecipe(item.recipe) || !together || !['cook', 'prepare', 'bake', 'portion'].includes(key))
  )
    return false
  if (together !== undefined && (together !== true || !(pairs.has(key) || pairedOnly(key))))
    return false
  if (pairedOnly(key) && !together) return false
  // Only cooking can produce this intermediate state. The meal already
  // exists in the stock, so interrupting the walk must never remove it.
  if (key === 'serve' && (index !== 0 || room.dinners !== 1 || stopping !== undefined)) return false
  if (
    seat !== undefined &&
    (!seats.has(key) ||
      together ||
      !Number.isInteger(seat) ||
      seat < 0 ||
      !(room.furniture[seat]?.kind <= 2))
  )
    return false
  if (
    elapsed !== undefined &&
    (index !== 0 || !Number.isFinite(elapsed) || elapsed < 0 || elapsed >= duration(item))
  )
    return false
  if (stopping !== undefined && (stopping !== true || elapsed === undefined)) return false
  return Object.keys(item).every((k) =>
    [
      'key',
      'seat',
      'animal',
      'together',
      'elapsed',
      'stopping',
      'recipe',
      'unload',
      'snack',
      'carrying',
    ].includes(k),
  )
}

export function validAgenda(room, world) {
  const queues = room.agenda
  if (!validDishes(room, world)) return false
  if (queues === undefined) return true // Version 1 before resumable activities.
  if (world === 'block' || !room.people || !Array.isArray(queues) || queues.length !== 2)
    return false
  if (
    !queues.every(
      (queue) =>
        Array.isArray(queue) &&
        queue.length <= 8 &&
        queue.every((item, i) => validTask(item, i, room)),
    )
  )
    return false
  if (world !== 'traum' && queues.some((queue) => queue.some((q) => q.key === 'nook'))) return false
  // Only one person can use the kitchen counter or the reading chair at a time.
  for (const key of ['snackPrep', 'nook'])
    if (queues.every(([q]) => q?.key === key && q.elapsed !== undefined)) return false
  // Pair IDs are reconstructed in order. Separate solo activities may
  // precede a pair on either side, but the paired subsequences must agree.
  const [a, b] = queues.map((queue) => queue.filter((q) => q.together))
  if (a.filter((q) => q.key === 'dine').length > (room.dinners || 0)) return false
  return (
    a.length === b.length &&
    a.every(
      (q, i) =>
        q.key === b[i].key &&
        q.recipe === b[i].recipe &&
        q.unload === b[i].unload &&
        q.elapsed === b[i].elapsed &&
        q.stopping === b[i].stopping,
    )
  )
}
