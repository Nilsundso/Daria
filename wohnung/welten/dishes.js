import { ball, box, cyl, ring, group, moving, honey, gold, pine, milk, vessel } from '../model.js'
import { recipeTitle } from './meals.js'

// Food and tableware are built in metres. Only the serving moves, so the
// plate, rim and handle can be batched together and stay put during a bite.
const { sin, cos, PI } = Math
const teal = 0x256764,
  herb = 0x69a648,
  tomato = 0xd63625,
  berry = 0xc22752
const yolk = 0xffc438,
  lime = 0x9bc743,
  toast = 0xb76127,
  crust = 0xeaa450
const dishes = {
  lemon: ['plate', 0xffe399, [yolk, milk, 0x443335], spaghetti],
  wraps: ['plate', 0x973b2a, [0x72213d, yolk, tomato], wraps],
  peanut: ['plate', 0xd99854, [pine, lime, 0xffd690], peanut],
  gnocchi: ['plate', 0xffc669, [tomato, milk, herb], gnocchi],
  flatbread: ['plate', 0xffe5b3, [0xa04876, milk, 0xd66a48], flatbread],
  sweetPotato: ['plate', 0xe97629, [gold, milk, pine], potato],
  dal: ['bowl', 0xe87022, [0xffb03e, milk, herb], dal],
  rice: ['bowl', 0xc44724, [milk, pine, tomato], rice],
  leek: ['bowl', 0xe6db99, [herb, 0xbdd26d, milk], leek],
  crumble: ['ramekin', 0xe7a652, [0xfce09b, toast, honey], crumble],
  pancakes: ['plate', 0xfed38c, [berry, 0xffefa9, 0x443661], pancakes],
  raspberry: ['glass', 0xf3b5c3, [milk, berry, crust], raspberry],
}
const disc = (g, x, y, z, r, h, c) => cyl(g, x, y, z, r, h, c, r, 32)
function scatter(n, r, fn) {
  for (let i = 0; i < n; i++) {
    const a = 2.4 * i,
      d = Math.sqrt((i + 0.5) / n) * r
    fn(i, d * sin(a), d * cos(a), a)
  }
}
function leaves(g, x, y, z, s = 1) {
  for (const a of [-1.04, 0.64, 2.4]) {
    const leaf = ball(
      g,
      x + sin(a) * 0.019 * s,
      y + 0.008 * s,
      z + cos(a) * 0.019 * s,
      0.014 * s,
      0.005 * s,
      0.029 * s,
      a > 1 ? pine : herb,
    )
    leaf.rotation.set(-0.33, a, 0.18, 'YXZ')
  }
}
function citrus(g, x, y, z, green = false) {
  const piece = group(g, x, y, z, -0.48)
  piece.rotation.x = 0.4
  disc(piece, 0, 0, 0, 0.041, 0.013, green ? herb : yolk)
  disc(piece, 0, 0.006, 0, 0.037, 0.005, milk)
  disc(piece, 0, 0.008, 0, 0.032, 0.004, green ? lime : 0xffdf59)
  for (let i = 0; i < 4; i++)
    box(piece, 0, 0.011, 0, 0.002, 0.001, 0.067, milk).rotation.y = (i * PI) / 4
}
function noodles(g, sauce) {
  for (let i = 0; i < 11; i++) {
    const a = i * 2.35
    const loop = ring(
      g,
      0.035 * sin(a),
      0.018 + i * 0.004,
      0.023 * cos(a),
      0.083 - 0.0017 * i,
      0.007,
      i % 3 ? sauce : 0xffdf97,
    )
    loop.scale.y = 0.64 + 0.15 * sin(a)
    loop.rotation.set(PI / 2 + 0.18 * sin(a), a, 0.24 * cos(a), 'YXZ')
  }
}
function spaghetti(g) {
  noodles(g, 0xf6b533)
  scatter(17, 0.087, (i, x, z, a) => {
    if (i % 3) box(g, x, 0.063 - 0.18 * Math.abs(z), z, 0.029, 0.004, 0.009, milk).rotation.y = a
    else ball(g, x, 0.06, z, 0.004, 0.004, 0.004, 0x4f372e)
  })
  leaves(g, 0.015, 0.062, -0.023, 0.83)
  citrus(g, -0.084, 0.055, 0.04)
}
function peanut(g) {
  noodles(g, 0xce7d39)
  for (let i = -2; i <= 2; i++) {
    const leaf = group(g, i * 0.012, 0.065, 0.01 * i, 0.9 + i * 0.12)
    box(leaf, 0, 0, 0, 0.013, 0.012, 0.141, i % 2 ? herb : pine, 0.004)
    box(leaf, 0, 0.006, 0, 0.011, 0.003, 0.138, 0xbbd96e)
  }
  scatter(9, 0.085, (i, x, z) => ball(g, x, 0.078, z, 0.009, 0.006, 0.014, 0xf0bb77))
  citrus(g, 0.075, 0.059, -0.048, true)
}
function wraps(g) {
  for (let i = 0; i < 3; i++) {
    const piece = group(g, (i - 1) * 0.025, 0.012 + i * 0.032, (1 - i) * 0.024, -0.23 + i * 0.3)
    for (const dy of [-0.012, 0.012])
      cyl(piece, 0, dy, 0, 0.106, 0.011, dy < 0 ? crust : 0xf2bc68, 0.106, 3)
    cyl(piece, 0, 0, 0, 0.1, 0.02, 0xf18f32, 0.1, 3)
    for (const s of [-1, 1])
      for (let j = 0; j < 5; j++) {
        ball(
          piece,
          s * (0.011 + 0.017 * j),
          0,
          0.085 - 0.03 * j,
          0.012,
          0.011,
          0.012,
          [0x7d263c, yolk, tomato][j % 3],
        )
      }
    for (let j = 0; j < 3; j++)
      box(piece, 0, 0.018, j * 0.029 - 0.036, 0.116 - j * 0.033, 0.002, 0.007, toast).rotation.y =
        -0.12
  }
  leaves(g, -0.085, 0.024, 0.054)
}
function gnocchi(g) {
  scatter(20, 0.111, (i, x, z, a) => {
    const part = group(g, x, 0.022 + (i < 6 ? 0.026 : 0), z, a)
    if (i % 5 === 1) {
      ball(part, 0, 0, 0, 0.024, 0.024, 0.024, tomato)
      leaves(part, 0, 0.022, 0, 0.32)
    } else if (i % 4 === 0) {
      cyl(part, 0, 0, 0, 0.029, 0.018, pine)
      cyl(part, 0, 0.01, 0, 0.024, 0.004, 0xd2dc81)
    } else {
      ball(part, 0, 0, 0, 0.023, 0.019, 0.032, 0xf8c369)
      for (let j = -1; j <= 1; j++) ball(part, 0, 0.015, j * 0.011, 0.015, 0.004, 0.003, crust)
    }
    if (i % 3 === 0) box(part, 0.015, 0.022, 0.01, 0.021, 0.022, 0.021, milk, 0.003)
  })
}
function flatbread(g) {
  const bread = group(g, 0, 0, 0, -0.4)
  box(bread, 0, 0.016, 0, 0.207, 0.028, 0.157, crust, 0.013)
  box(bread, 0, 0.031, 0, 0.191, 0.012, 0.141, milk, 0.006)
  for (let i = -1; i <= 1; i++) {
    for (const j of [-1, 1]) {
      const topping = group(bread, 0.059 * i, 0.039, 0.032 * j, 0.5 * i + j * 0.33)
      ball(topping, 0, 0, 0, 0.021, 0.008, 0.036, 0xe4795e)
      ball(topping, -0.004, 0.003, 0, 0.018, 0.009, 0.034, 0xffe29c)
      const onion = ring(topping, 0.015, 0.011, 0.004, 0.015, 0.003, 0x953c72)
      onion.scale.y = 1.46
    }
    leaves(bread, 0.06 * i, 0.052, 0.025 * i, 0.44)
  }
}
function potato(g) {
  for (const s of [-1, 1]) {
    const half = group(g, s * 0.052, 0, 0, 0.29)
    ball(half, 0, 0.039, 0, 0.051, 0.041, 0.102, 0xac4025)
    ball(half, 0, 0.057, 0, 0.048, 0.03, 0.099, 0xff8125)
    scatter(11, 0.033, (i, x, z) => ball(half, x, 0.082, z * 2, 0.011, 0.011, 0.011, 0xffc363))
    ball(half, 0, 0.094, 0, 0.026, 0.014, 0.059, milk)
    leaves(half, 0, 0.104, 0, 0.61)
  }
}
function dal(g) {
  scatter(54, 0.124, (i, x, z) =>
    ball(g, x, 0.005, z, 0.012, 0.006, 0.012, i % 3 ? 0xffa22a : 0xbf4b19),
  )
  for (let i = 0; i < 3; i++)
    ring(g, 0.008 * i, 0.012, 0, 0.029 + i * 0.029, 0.004, milk).scale.y = 0.71
  leaves(g, 0, 0.018, 0)
  citrus(g, 0.061, 0.019, -0.044, true)
}
function rice(g) {
  scatter(61, 0.122, (i, x, z, a) => {
    ball(g, x, 0.009, z, 0.01, 0.009, 0.019, i % 2 ? 0xd95220 : 0xfe9250).rotation.y = a
    if (i % 5 === 0) box(g, x, 0.018, z, 0.023, 0.021, 0.021, milk, 0.004).rotation.y = a
    else if (i % 6 === 0) ball(g, x, 0.012, z, 0.017, 0.017, 0.017, tomato)
    else if (i % 7 === 0) leaves(g, x, 0.014, z, 0.78)
  })
}
function leek(g) {
  scatter(16, 0.12, (i, x, z, a) => {
    if (i % 3) ring(g, x, 0.007, z, 0.016, 0.005, i % 2 ? herb : 0xafce5b).scale.y = 0.73
    else box(g, x, 0.011, z, 0.028, 0.024, 0.03, 0xffe79e, 0.006).rotation.y = a
  })
  for (const s of [-1, 1]) {
    const bread = group(g, s * 0.037, 0.035, -0.086, s * 0.28)
    bread.rotation.x = -0.48
    box(bread, 0, 0, 0, 0.078, 0.023, 0.083, toast, 0.011)
    box(bread, 0, 0.011, 0, 0.063, 0.006, 0.071, crust, 0.003)
  }
}
function crumble(g) {
  scatter(
    22,
    0.099,
    (i, x, z, a) => (box(g, x, 0.009, z, 0.035, 0.02, 0.03, 0xffd076, 0.009).rotation.y = a),
  )
  scatter(50, 0.102, (i, x, z) =>
    ball(
      g,
      x,
      0.02 + (i % 3) * 0.005,
      z,
      0.017,
      0.013,
      0.017,
      [crust, toast, honey, 0xf2c986][i % 4],
    ),
  )
  for (const i of [-1, 0, 1]) {
    const apple = group(g, i * 0.021, 0.047, 0, 0.5 * i)
    ball(apple, 0, 0, 0, 0.023, 0.023, 0.06, tomato)
    ball(apple, -0.004, 0.004, 0, 0.019, 0.021, 0.058, 0xffda92)
  }
}
function berries(g, y) {
  for (let i = 0; i < 5; i++) {
    const x = 0.034 * sin(i * 1.27),
      z = 0.034 * cos(i * 1.27)
    if (i % 2) ball(g, x, y, z, 0.014, 0.015, 0.014, 0x433567)
    else {
      ball(g, x, y, z, 0.017, 0.016, 0.017, berry)
      for (let j = 0; j < 7; j++)
        ball(
          g,
          x + 0.013 * sin(j * 0.91),
          y + 0.008,
          z + 0.013 * cos(j * 0.91),
          0.008,
          0.009,
          0.008,
          0xe3385d,
        )
    }
  }
}
function pancakes(g) {
  for (let i = 0; i < 4; i++) {
    const x = 0.009 * sin(i * 2)
    disc(g, x, 0.016 + i * 0.024, 0, 0.091, 0.024, 0xf5bd6a)
    disc(g, x, 0.027 + i * 0.024, 0, 0.089, 0.009, 0xc67332)
  }
  for (const s of [-1, 1])
    for (let i = -1; i <= 1; i++) {
      const slice = group(g, s * 0.105, 0.017, 0.045 * i, 0.1)
      disc(slice, 0, 0, 0, 0.023, 0.016, 0xffdc82)
      ball(slice, 0, 0.009, 0, 0.008, 0.002, 0.008, crust)
    }
  berries(g, 0.113)
}
function raspberry(g) {
  for (let i = 0; i < 5; i++)
    disc(
      g,
      0,
      -0.108 + i * 0.025,
      0,
      0.061 + i * 0.003,
      0.026,
      [crust, milk, berry, milk, 0xf08ba0][i],
    )
  scatter(21, 0.067, (i, x, z) => ball(g, x, 0.008, z, 0.009, 0.006, 0.011, crust))
  berries(g, 0.024)
}

// A light and dark rim keep the thin dishes readable from the room camera.
export function plate(parent, id) {
  const [kind, base, , build] = dishes[id]
  const bowl = kind === 'bowl',
    glass = kind === 'glass',
    baked = kind === 'ramekin'
  const y = glass ? 0.148 : baked ? 0.077 : bowl ? 0.106 : 0.024
  if (glass) {
    disc(parent, 0, 0.009, 0, 0.071, 0.018, teal)
    ring(parent, 0, 0.025, 0, 0.063, 0.005, 0xb9e8e4)
    ring(parent, 0, 0.149, 0, 0.076, 0.005, 0xc2ece9)
    for (const s of [-1, 1])
      cyl(parent, 0.07 * s, 0.086, 0, 0.003, 0.123, 0xd3f2f0).rotation.z = -s * 0.092
  } else if (baked) {
    cyl(parent, 0, 0.041, 0, 0.097, 0.077, 0xb5452b, 0.112)
    for (let i = 0; i < 24; i++)
      cyl(
        parent,
        0.104 * sin((i * PI) / 12),
        0.04,
        0.104 * cos((i * PI) / 12),
        0.006,
        0.061,
        0xd36136,
      )
    ring(parent, 0, 0.077, 0, 0.112, 0.006, milk)
  } else if (bowl) {
    vessel(parent, 0.099, 0.151, 0.102, 0.007, teal)
    ring(parent, 0, 0.103, 0, 0.151, 0.009, milk)
    ring(parent, 0, 0.032, 0, 0.119, 0.004, gold)
  } else {
    cyl(parent, 0, 0.012, 0, 0.122, 0.021, teal, 0.16, 40)
    disc(parent, 0, 0.021, 0, 0.156, 0.006, milk)
    ring(parent, 0, 0.026, 0, 0.152, 0.005, teal)
    ring(parent, 0, 0.026, 0, 0.139, 0.002, gold)
  }
  const food = moving(group(parent, 0, y, 0))
  food.name = recipeTitle(id)
  if (bowl) disc(food, 0, 0, 0, 0.145, 0.009, base)
  build(food)
  return {
    food,
    y,
    fork: kind === 'plate',
    bite: y + (id === 'pancakes' ? 0.117 : kind === 'plate' ? 0.06 : 0.025),
  }
}

// The bite travels in utensil coordinates. Local Z is the upward face of
// the spoon. The rim and the fork tines remain visible under the food.
export function morsel(parent, id, i) {
  const piece = moving(group(parent, 0, -0.013, 0.018))
  piece.name = 'Bissen-' + i
  const [, base, toppings] = dishes[id] || ['bowl', 0xdc752e, [0xf5c371, pine]]
  if (id === 'lemon' || id === 'peanut') {
    for (let n = 0; n < 3; n++) ring(piece, 0, n * 0.009, 0, 0.015, 0.0045, n === 1 ? crust : base)
    ball(piece, 0.009, 0.006, 0.014, 0.006, 0.01, 0.004, herb)
  } else if (id === 'pancakes' || id === 'wraps' || id === 'flatbread') {
    box(piece, 0, 0.004, 0, 0.04, 0.034, 0.018, base, 0.006)
    box(piece, 0, 0.004, 0.012, 0.039, 0.033, 0.007, toast, 0.003)
    ball(piece, 0.009, 0, 0.019, 0.009, 0.01, 0.007, id === 'pancakes' ? berry : toppings[0])
  } else {
    ball(piece, 0, 0.005, 0, 0.022, 0.023, 0.013, base)
    for (const s of [-1, 1])
      ball(piece, 0.008 * s, 0.007 * s, 0.011, 0.008, 0.009, 0.006, toppings[s < 0 ? 0 : 1])
  }
  piece.visible = false
  return piece
}

export function ovenPortions(parent, id, sheet, loose, empty = false) {
  const food = moving(group(parent, 0, sheet.deck, 0))
  food.name = empty ? 'Leere Backformen' : recipeTitle(id) + ' · Zubereitung'
  for (const s of [1, -1]) {
    const form = group(food, sheet.offset * s, 0, 0)
    if (loose) {
      form.name = 'Backform-' + loose.length
      loose.push(moving(form))
    }
    // The lip and a lifting lug stay under the rim of the oven opening.
    cyl(form, 0, 0.009, 0, 0.14, 0.018, 0x22615b, 0.154, 36)
    ring(form, 0, 0.018, 0, 0.151, 0.005, 0xe9c183)
    cyl(form, 0, 0.019, 0, 0.147, 0.004, 0xffe6bc, 0.147, 36)
    box(form, 0, 0.023, 0.158, 0.071, 0.029, 0.037, 0x22615b, 0.009)
    if (empty) continue
    const half = group(form, 0, 0.021, 0, s * 0.14)
    if (id === 'crumble') {
      cyl(half, 0, 0.035, 0, 0.103, 0.069, 0xb64329, 0.118)
      ring(half, 0, 0.069, 0, 0.115, 0.007, milk)
      crumble(group(half, 0, 0.067, 0))
    } else {
      half.scale.setScalar(1.05)
      dishes[id][3](half)
    }
  }
  return food
}

// Separate ingredients for the pan and the cold station. Both use the
// same key as the finished dishes, including when a save is reloaded.
export function ingredients(parent, id, r, y, cold) {
  const food = moving(group(parent, 0, y, 0))
  const [, base, toppings] = dishes[id]
  const dessert = ['pancakes', 'raspberry', 'crumble'].includes(id)
  food.name = recipeTitle(id) + (cold ? ' · Zutaten' : ' · Zubereitung')
  if (!cold && id === 'pancakes') {
    disc(food, 0, 0, 0, 0.137, 0.025, 0xf6c776)
    disc(food, 0, -0.013, 0, 0.131, 0.004, 0xc97432)
    scatter(14, 0.12, (i, x, z) => ball(food, x, 0.013, z, 0.008, 0.003, 0.008, 0xffe6ae))
    scatter(8, 0.115, (i, x, z) => ball(food, x, -0.015, z, 0.011, 0.002, 0.013, toast))
    return food
  }
  disc(food, 0, 0, 0, r, 0.012, cold ? (dessert ? milk : 0x9ab44f) : base)
  scatter(24, r * 0.85, (i, x, z, a) => {
    const color = toppings[(i + Number(cold)) % 3]
    if (i % 4 === 0 && !dessert)
      box(food, x, 0.015, z, r * 0.21, 0.017, r * 0.18, color, 0.006).rotation.y = a
    else
      ball(
        food,
        x,
        0.014 + (i % 3) * 0.004,
        z,
        r * 0.118,
        0.014,
        r * (cold ? 0.22 : 0.13),
        color,
      ).rotation.set(0.21, a, 0.1)
  })
  return food
}
