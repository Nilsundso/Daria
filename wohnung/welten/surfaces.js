// Alternate faces are local to the atlas. They never enter an island save.
import { hash } from './voxel.js'

export const faceTile = {
  rings: 38, bark: 39, boards: 40, pages: 41, frost: 42, crown: 43,
  bank: 44, // Four seasonal sides for grass blocks, starting at 44.
  rug: 48, drift: 49, petal: 50, album: 51, calendar: 52,
}
export const grass = [0xa3ce61, 0x88bd59, 0xdaba62, 0xeff6f8]
export const leaf = [0x78ae45, 0x468851, 0xc16434, 0x39796d]

export function surface(id, x, y, z, normal, season, action) {
  const up = normal[1] > 0
  if (id === 12 && action === 'album') return up ? faceTile.album : faceTile.pages
  if (action === 'calendar' && normal[0]) return faceTile.calendar
  if (id === 17 && y === -1 && x >= -9 && x < -6 && z >= 1 && z < 8)
    return faceTile.rug
  if (id === 1 && hash(x, z, y) < 0.46) return faceTile.boards
  if (id === 13 && (Math.abs(x) >= 24 || z <= -29 || z >= 36))
    return normal[1] ? faceTile.rings : faceTile.bark
  if (id === 4) {
    if (!normal[1]) return faceTile.bank + season
    if (season === 3) return faceTile.drift
  }
  if (id === 9 && season === 3 && (Math.abs(x) > 12 || z < -22 || z > 16))
    return up ? faceTile.crown : faceTile.frost
  if (id === 21 && hash(x, z, 63) < 0.4) return faceTile.petal
  return id
}

const shades = (color, v) => {
  const channel = (n) => Math.round(((color >> n) & 255) * v / 255)
  return 'rgb(' + channel(16) + ',' + channel(8) + ',' + channel(0) + ')'
}

// Neutral ink takes the vertex tint in the scene. The inventory paints that
// same tint directly into its canvas, at the same 16-pixel scale.
export function paintSurface(c, id, tint = 0xffffff) {
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const n = hash(x, y, id)
      let color = tint, v = 235 + n * 19
      if (id === 1 || id === faceTile.boards || id === 13) {
        const seam = (id === faceTile.boards ? 11 : 4) ^ (y < 8 ? 0 : 8)
        const grain = hash(x >> 2, y, 13)
        v = !(y % 8) ? 161 : x === seam ? 185 : y % 8 === 1 ? 254 : 205 + grain * 37 + n * 11
        if (id !== 13 && y >= 4 && y <= 6 && Math.abs(15 - seam - x) <= (y === 5 ? 2 : 1))
          v = y === 5 ? 165 : 221
      } else if (id === faceTile.bark || id === 22 || id === 23) {
        v = 125 + 90 * hash(x, 2, id) + hash(x, y >> 2, 2) * 40
      } else if (id === faceTile.rings) {
        const ring = Math.max(Math.abs(x - 7), Math.abs(y - 8))
        v = ring >= 7 ? 129 : ring % 3 ? 250 : 180
      } else if (id === 2 || id === 3) {
        v = 162 + hash(x >> (id === 2 ? 2 : 1), y >> 1, id) * 70 + n * 22
      } else if (id === 4 || (id >= faceTile.bank && id < faceTile.bank + 4)) {
        const side = id !== 4
        const cap = y < 3 + Math.floor(hash(x >> 1, 0, 7) * 4)
        if (side) color = cap ? grass[id - faceTile.bank] : 0x9d694a
        v = side && !cap ? 166 + hash(x >> 1, y >> 1, 3) * 72 + 16 * n
          : 201 + hash(x >> 1, y >> 1, 4) * 42 + 12 * n
      } else if (id === 5 || id === faceTile.drift) {
        const dune = Math.floor(y / 3) + Math.floor(x / 8)
        v = 235 + hash(x >> 2, dune, id) * 20
        if (n > 0.955) v = id === 5 ? 191 : 219
      } else if (id === 9 || id === faceTile.frost || id === faceTile.crown) {
        const tuft = hash(x >> 1, y >> 1, 9)
        v = 128 + tuft * 94 + n * 32
        if (id !== 9) {
          color = leaf[3]
          if (id === faceTile.crown ? tuft > 0.19 : y < 1 + Math.floor(tuft * 4)) {
            color = 0xe9f8ff
            v = 211 + n * 44
          }
        }
      } else if (id === 21 || id === faceTile.petal) {
        const d = Math.abs(x - 7.5) + Math.abs(y - 7.5)
        color = d < 3 ? 0xffc653 : d > 11 ? 0x387152 : id === 21 ? 0xe85177 : 0xffebcc
        v = d < 4 || y < 5 ? 244 : 165 + 82 * hash(x >> 2, y >> 2, 62)
      } else if (id === 6) {
        v = !x || !y ? 174 : Math.abs(x - y - 4) < 2 || x === y + 8 ? 255 : 220
      } else if (id === 7 || id === 15 || id === 20) {
        v = !x || !y ? id === 7 ? 229 : 196 : x === 1 || y === 1 ? 255 : 235 + n * 14
      } else if (id === 11) {
        v = hash(x >> 2, y, 73) > 0.93 || n > 0.988 ? 255 : 216 + 10 * hash(x >> 2, y >> 2, 71)
      } else if (id === 12) {
        v = !(y % 8) || x === (y < 8 ? 6 : 14) ? 144 : 200 + n * 41
      } else if (id === faceTile.rug) {
        const d = Math.abs(x - 7.5) + Math.abs(y - 7.5)
        color = d === 6 || d < 3 ? 0xffd697 : d > 12 ? 0x385058 : 0xc45d46
        v = 224 + n * 31
      } else if (id === faceTile.pages) {
        color = x < 2 || y < 2 || y > 13 ? 0x245664 : y % 4 ? 0xffe6b9 : 0xdfbb8e
      } else if (id === 8 || (id >= 14 && id <= 19 && id !== 16)) {
        v = !x || !y ? 205 : (x + y) % 4 ? 243 : 219
      }
      rect(x, y, 1, 1, shades(color, v))
    }
}
