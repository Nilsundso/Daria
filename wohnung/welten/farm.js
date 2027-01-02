import { scene, ticks, group, box, moving, glow } from '../model.js'
import { gameBay } from '../regal/furniture.js'
export function library() {
  // Same orientation, opening, detail layer and photo loader as the original.
  const g = group(scene, -5.85, 0, 5.51, Math.PI / 2, 'shelf')
  const wood = 0x77412e
  box(g, 0.27, 1.455, 0.01, 1.42, 2.88, 0.096, wood)
  for (const s of [-1, 1]) box(g, 0.27 + s * 0.67, 1.454, 0.205, 0.117, 2.91, 0.427, wood)
  for (const y of [0.08, 0.615, 1.126, 1.638, 2.113, 2.548, 2.87])
    box(g, 0.27, y, 0.208, 1.402, 0.076, 0.435, 0xa76136)
  const boards = group(g, 0, 0, 0, 0, 'boards')
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 10; j++)
      box(
        boards,
        -0.255 + 0.116 * j,
        0.305 + i * 0.508,
        0.277,
        0.1,
        0.326 + (j % 3) * 0.033,
        0.274,
        [0xc75138, 0xf0be59, 0x235c6c, 0x6da884, 0x575070][(i + j) % 5],
      )
  gameBay(g, 2.531)
  const deck = group(scene, -4.5, 1.52, 4.5, 0, 'music')
  for (let i = 0; i < 5; i++)
    box(deck, 0, 0, (i - 2) * 0.158, i === 0 || i === 4 ? 0.444 : 0.754, 0.048, 0.155, 0x38354b)
  box(deck, 0, 0.03, 0, 0.215, 0.024, 0.215, 0xe46c43)
  box(deck, 0.353, 0.054, 0.037, 0.045, 0.045, 0.726, 0xd3c48e)
  const screen = glow(0x5ba8b7)
  box(scene, -4.992, 1.733, 2.255, 0.032, 1.232, 2.14, screen).userData.action = 'tv'
  const album = group(scene, 3.239, 1.626, -0.492, -Math.PI / 2, 'calendar')
  box(album, 0, 0.194, 0, 0.536, 0.1, 0.042, 0xe26e44)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      box(
        album,
        -0.183 + i * 0.125,
        -0.24 + j * 0.14,
        0,
        0.079,
        0.075,
        0.069,
        j === 1 && i === 2 ? 0xd64a44 : 0x264348,
      )
  return screen
}
const species = [
  ['Kuh', -3.1, 12.4, 0xffefd2, 0x433334, 1.05],
  ['Nilpferd', 2.97, 12.44, 0x897da1, 0xc197ab, 1.12],
  ['Schaf', -5.31, 14.2, 0xfff8ea, 0x766252, 0.76],
  ['Schwein', 0.1, 14.28, 0xee9994, 0xe27466, 0.67],
  ['Huhn', -0.41, 11.38, 0xfff9dd, 0xefd268, 0.4],
  ['Katze', -1.6, 8.52, 0xc87033, 0xfbd6a1, 0.44],
  ['Hund', 2.71, 8.45, 0xac673e, 0x633f3a, 0.59],
  ['Pferd', 6.82, 13.4, 0x7d4632, 0x482f2d, 1.12],
]
export function farm() {
  return species.map(([name, x, z, body, accent, size], i) => {
    const hip = i === 1,
      cow = i === 0,
      bird = i === 4,
      horse = i === 7
    const g = moving(group(scene, x, 0, z, Math.PI * (i % 2 ? 0.86 : 0.22), 'pet' + i))
    g.scale.setScalar(size)
    const head = moving(group(g, 0.627, horse ? 1.52 : hip ? 0.846 : 1.027, 0))
    const b = (...args) => box(g, ...args),
      h = (...args) => box(head, ...args)
    const thick = hip ? 0.99 : 0.751
    b(0, 0.698, 0, 1.267, hip ? 0.872 : 0.689, thick, body)
    if (cow) {
      for (const s of [-1, 1]) {
        b(-0.377, 0.878, s * 0.376, 0.372, 0.315, 0.035, accent)
        b(0.124, 0.564, s * 0.376, 0.37, 0.398, 0.035, accent)
      }
      b(-0.196, 1.055, 0, 0.554, 0.044, 0.481, accent)
      b(0.47, 0.807, 0, 0.153, 0.713, 0.816, 0xc8553c)
      b(0.518, 0.393, 0, 0.161, 0.152, 0.156, 0xffb533)
    }
    if (horse) {
      b(0.442, 1.166, 0, 0.463, 0.919, 0.523, body)
      b(0.199, 1.238, 0, 0.132, 0.934, 0.36, accent)
    }
    if (i === 2) for (let a = -2; a <= 2; a++) b(0.231 * a, 0.864, 0, 0.194, 0.631, 0.925, body)
    const face = hip ? 0.894 : 0.692
    h(0, 0, 0, 0.656, 0.65, face, body)
    h(
      0.4,
      -0.14,
      0,
      bird ? 0.324 : 0.434,
      hip ? 0.38 : 0.274,
      hip ? 0.938 : 0.557,
      bird ? accent : cow ? 0xf3b5a0 : accent,
    )
    if (bird) h(0.046, 0.383, 0, 0.339, 0.157, 0.16, 0xba4226)
    for (const s of [-1, 1]) {
      if (!bird)
        h(
          -0.113,
          0.277,
          s * face * 0.44,
          0.205,
          i === 5 ? 0.335 : 0.195,
          0.172,
          hip ? body : accent,
        )
      if (cow) h(0.094, 0.363, s * 0.226, 0.118, 0.185, 0.115, 0xe5cf9d)
      if (hip) h(0.193, 0.292, s * 0.281, 0.236, 0.238, 0.238, body)
      h(0.332, hip ? 0.283 : 0.088, s * face * 0.335, 0.047, 0.125, 0.089, 0x201c2b)
      h(0.363, hip ? 0.312 : 0.117, s * face * 0.335, 0.015, 0.037, 0.037, 0xffffff)
      if (!bird) h(0.623, -0.094, s * (hip ? 0.31 : 0.143), 0.024, 0.075, 0.067, 0x533437)
      for (const end of bird ? [0] : [-1, 1]) {
        b(0.422 * end, 0.227, s * 0.244, bird ? 0.09 : 0.204, 0.455, 0.196, bird ? accent : body)
        b(0.422 * end, 0.066, s * 0.244, 0.223, 0.126, 0.213, bird ? accent : 0x493832)
      }
    }
    const tail = moving(group(g, -0.64, 0.881, 0))
    box(tail, -0.091, -0.063, 0, 0.22, 0.144, 0.158, accent)
    box(tail, -0.187, i === 5 ? 0.181 : -0.239, 0, 0.109, 0.437, 0.131, accent)
    const pet = { name, g, joy: 0 }
    ticks.push((t, dt) => {
      pet.joy = Math.max(0, pet.joy - dt)
      tail.rotation.x = Math.sin(t * (pet.joy ? 17 : 3) + i) * 0.644
      head.rotation.z = pet.joy ? 0.28 * Math.sin(t * 7) : -0.245 + 0.232 * Math.sin(t * 0.87 + i)
      head.rotation.y = 0.243 * Math.sin(1.7 * t + i)
      g.position.y = pet.joy ? 0.175 * Math.abs(Math.sin(t * 8)) : 0
    })
    return pet
  })
}
