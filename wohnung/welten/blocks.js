// Lightweight shared catalogue, also used to check local imports.
export const unit = 0.5,
  chunkSize = 16,
  base = -9,
  top = 45,
  limit = 500
export const blocks = [
  ['Luft', 0],
  ['Eiche', 0xcb8d59],
  ['Schiefer', 0x737d85],
  ['Erde', 0x92573e],
  ['Wiese', 0x8dbd50],
  ['Sand', 0xefd591],
  ['Glas', 0xafe4df],
  ['Kalkputz', 0xf3dbb3],
  ['Samt', 0x266964],
  ['Laub', 0x428354],
  ['Laterne', 0xffce6d, 'lamp'],
  ['Wasser', 0x409faf],
  ['Backstein', 0xb75944],
  ['Kiefer', 0x805034],
  ['Wolle', 0xfff8de],
  ['Fliesen', 0x80baba],
  ['Basalt', 0x293547],
  ['Koralle', 0xe57551],
  ['Lavendel', 0x8271aa],
  ['Honig', 0xe8a637],
  ['Marmor', 0xf8eade],
  ['Blüten', 0xd0789d],
  ['Tür', 0x8c4a36, 'door'],
  ['Offene Tür', 0x806747, 'door'],
  ['Werkbank', 0x986039, 'craft'],
  // 25 used to count released fish in the bag. Open hatches are never
  // collected or selected, so old saves can continue using that counter.
  ['Offene Luke', 0xaa754a, 'hatch'],
  ['Falltür', 0xaa754a, 'hatch'],
  ['Vorratstruhe', 0xbd6932, 'chest'],
  ['Backofen', 0x464a56, 'oven'],
  ['Lichtschalter', 0xffc448, 'lamp'],
  ['Wegweiser', 0x93603c, 'sign'],
  ['Fotokalender', 0xe77257, 'calendar'],
  ['Bilderrahmen', 0x366e68, 'album'],
  ['Musikbox', 0x354866, 'music'],
  ['Heimkino', 0x2a3656, 'tv'],
  ['Spielekiste', 0x376f8c, 'shelf'],
  ['Jahrestagsherz', 0xd95166, 'countdown'],
  ['Ideenbuch', 0xad704f, 'date'],
]
export const key = (x, y, z) => x + ',' + y + ',' + z
export const solid = (id) => !!id && id !== 11 && id !== 23 && id !== 25
export function reserved(x, y, z) {
  return (
    (x === -11 && z >= 9 && z <= 12 && y >= 0 && y < 6) ||
    (x >= -3 && x <= 0 && z >= 6 && z <= 7 && y >= -1 && y < 5)
  )
}

export function selectable(id) {
  return Number.isInteger(id) && id > 0 && id < blocks.length && id !== 23 && id !== 25
}
export function collectable(id) {
  return id === 23 ? 22 : id === 25 ? 26 : id
}
export function validCell(x, y, z, id) {
  return (
    [x, y, z, id].every(Number.isInteger) &&
    Math.max(Math.abs(x), Math.abs(z)) <= limit &&
    y > base &&
    y < top &&
    id >= 0 &&
    id < blocks.length &&
    !reserved(x, y, z)
  )
}
export function validChange([name, id]) {
  const pos = name.split(',').map(Number)
  return pos.length === 3 && pos.join() === name && validCell(...pos, id)
}
export function transfer(from, to, id, count = 1) {
  if (
    !selectable(id) ||
    !Number.isInteger(count) ||
    count <= 0 ||
    (from[id] || 0) < count ||
    (to[id] || 0) + count > 9999
  )
    return false
  from[id] -= count
  to[id] = (to[id] || 0) + count
  return true
}
export const firing = [
  [5, 6, 'Sand zu Glas schmelzen'],
  [3, 12, 'Erde zu Backstein brennen'],
  [2, 15, 'Schiefer zu Fliesen brennen'],
]
export function fire(bag, index) {
  if (!Number.isInteger(index) || !firing[index]) return false
  const [material, result] = firing[index]
  const wood = (bag[1] || 0) > 0 ? 1 : 13
  if (!(bag[material] > 0 && bag[wood] > 0) || (bag[result] || 0) >= 9999) return false
  bag[material]--
  bag[wood]--
  bag[result] = (bag[result] || 0) + 1
  return true
}

// A chosen slot swaps with an existing assignment. Automatic selection
// preserves the other seven shortcuts when picking a new item.
export function assignSlot(bar, id, slot = -1) {
  if (!selectable(id) || !Number.isInteger(slot) || slot < -1 || slot >= bar.length) return false
  const at = bar.indexOf(id)
  if (slot === -1) {
    if (at !== -1) return true
    slot = bar.length - 1
  }
  if (at !== -1) bar[at] = bar[slot]
  bar[slot] = id
  return true
}
