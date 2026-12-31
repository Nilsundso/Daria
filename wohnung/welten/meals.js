import { recipeBook } from '../ideas.js'

const capacity = 99999
export const baked = (id) => ['gnocchi', 'flatbread', 'sweetPotato', 'crumble'].includes(id)
export const isRecipe = (id) => typeof id === 'string' && Object.hasOwn(recipeBook, id)
export const recipeTitle = (id) => (isRecipe(id) ? recipeBook[id].title : '')
export const atTable = (room, index = 0) => room.dishes?.[index]

// Old saves only contain a counter. Unlabelled servings remain the house
// soup, including when a new meal is queued after a large existing stock.
export function validDishes(room, world) {
  const { dinners, dishes } = room
  if (dinners === undefined) return dishes === undefined
  if (world === 'block' || !Number.isInteger(dinners) || dinners < 0 || dinners > capacity)
    return false
  if (dishes === undefined) return true
  return (
    !!dishes &&
    typeof dishes === 'object' &&
    !Array.isArray(dishes) &&
    Object.entries(dishes).every(
      ([index, id]) => /^(0|[1-9]\d{0,4})$/.test(index) && Number(index) < dinners && isRecipe(id),
    )
  )
}

export function storeDinner(room, recipe) {
  const n = room.dinners || 0
  if (n >= capacity || (recipe !== undefined && !isRecipe(recipe))) return false
  if (recipe) {
    room.dishes ??= {}
    room.dishes[n] = recipe
  }
  room.dinners = n + 1
  return true
}

export function eatDinner(room) {
  if (!room.dinners) return false
  room.dinners--
  if (room.dishes) {
    const queued = {}
    for (const [index, id] of Object.entries(room.dishes)) if (+index > 0) queued[+index - 1] = id
    if (Object.keys(queued).length) room.dishes = queued
    else delete room.dishes
  }
  return true
}
