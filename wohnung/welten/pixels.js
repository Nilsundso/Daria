// The same original 16 × 16 motifs are used by the inventory and the mesh.
// Coordinates are integer texels. No external icon or texture requests.
import { blocks } from './blocks.js'
export function decorated(id) {
  return id === 10 || id >= 24
}
export function paint(ctx, id, left = 0, top = 0) {
  const ink = '#24263b',
    dark = '#513335',
    wood = '#955535',
    light = '#e1a05b',
    cream = '#ffefc2',
    gold = '#ffc54d',
    mint = '#54cfad',
    coral = '#ea6354',
    white = '#fffbee'
  const rect = (x, y, w, h, tint) => {
    ctx.fillStyle = tint
    ctx.fillRect(x + left, y + top, w, h)
  }
  const base = '#' + blocks[id][1].toString(16).padStart(6, '0')
  rect(0, 0, 16, 16, ink)
  rect(1, 1, 14, 14, base)
  rect(1, 1, 14, 1, '#ffffff46')
  rect(1, 14, 14, 1, '#150d2140')
  const planks = () => {
    for (const y of [2, 6, 10]) {
      rect(1, y, 14, 1, light)
      rect(1, y + 3, 14, 1, wood)
    }
  }
  switch (id) {
    case 10:
      rect(2, 2, 12, 12, gold)
      rect(4, 4, 8, 8, cream)
      rect(6, 5, 4, 6, white)
      for (const x of [1, 13]) for (const y of [1, 13]) rect(x, y, 2, 2, wood)
      break
    case 24:
      planks()
      rect(2, 2, 12, 12, dark)
      for (const x of [3, 7, 11]) for (const y of [3, 7, 11]) rect(x, y, 2, 2, light)
      break
    case 25:
    case 26:
      planks()
      for (const x of [2, 12]) {
        rect(x, 0, 2, 16, dark)
        for (const y of [2, 12]) rect(x, y, 1, 1, cream)
      }
      rect(5, 9, 6, 4, ink)
      rect(6, 10, 4, 2, gold)
      break
    case 27:
      planks()
      rect(0, 6, 16, 2, dark)
      rect(5, 5, 6, 6, ink)
      rect(6, 5, 4, 5, gold)
      rect(7, 6, 2, 2, cream)
      rect(7, 8, 2, 2, dark)
      for (const x of [1, 13]) rect(x, 9, 2, 6, dark)
      break
    case 28:
      for (const x of [2, 5, 9, 12]) rect(x, 2, 2, 2, x < 7 ? coral : cream)
      rect(2, 5, 12, 9, ink)
      rect(3, 5, 10, 1, '#aaa7ac')
      rect(3, 8, 10, 5, '#863d3d')
      rect(4, 11, 8, 2, coral)
      for (const [x, y] of [
        [4, 10],
        [7, 9],
        [10, 10],
      ])
        rect(x, y, 2, 3, gold)
      break
    case 29:
      rect(2, 2, 12, 12, cream)
      rect(5, 3, 6, 10, dark)
      rect(6, 4, 4, 4, mint)
      rect(6, 8, 4, 4, '#aaa6a5')
      rect(7, 5, 2, 2, white)
      break
    case 30:
      planks()
      rect(2, 7, 11, 2, cream)
      for (let i = 0; i < 4; i++) rect(9 + i, 4 + i, 2, 8 - 2 * i, cream)
      break
    case 31:
      rect(2, 5, 12, 9, white)
      for (const x of [4, 10]) rect(x, 1, 2, 3, ink)
      for (const x of [3, 7, 11])
        for (const y of [7, 11]) rect(x, y, 2, 2, x === 7 && y === 7 ? coral : '#557478')
      break
    case 32:
      rect(2, 2, 12, 12, cream)
      rect(3, 3, 10, 9, '#66c4e0')
      rect(9, 4, 3, 3, gold)
      for (let x = 3; x < 13; x++) {
        const h = Math.max(0, 6 - Math.abs(6 - x))
        rect(x, 12 - h, 1, h, '#235964')
        rect(x, 11 - Math.floor((x - 3) / 3), 1, 1 + Math.floor((x - 3) / 3), mint)
      }
      break
    case 33:
      rect(2, 2, 12, 12, ink)
      rect(4, 1, 8, 14, ink)
      rect(1, 4, 14, 8, ink)
      rect(5, 2, 5, 1, '#695887')
      rect(3, 4, 1, 4, '#695887')
      rect(5, 5, 6, 6, coral)
      rect(7, 7, 2, 2, cream)
      rect(13, 2, 1, 7, cream)
      rect(11, 8, 3, 2, gold)
      break
    case 34:
      rect(2, 3, 12, 9, '#7db7cb')
      rect(2, 10, 12, 2, '#50779c')
      for (let i = 0; i < 4; i++) rect(6 + i, 4 + i, 1, 7 - 2 * i, white)
      rect(6, 13, 4, 1, cream)
      break
    case 35:
      rect(1, 4, 14, 8, ink)
      for (let i = 0; i < 5; i++) {
        rect(2 + 2 * i + (i % 2), 5, 2, 6, [coral, gold, cream, mint, '#8573c7'][i])
        rect(2 + 2 * i + (i % 2), 6, 1, 1, ink)
      }
      rect(12, 5, 2, 6, coral)
      rect(1, 12, 14, 1, light)
      break
    case 36:
      for (const x of [3, 9]) rect(x, 3, 4, 2, cream)
      rect(2, 5, 12, 3, cream)
      for (let i = 0; i < 5; i++) rect(3 + i, 8 + i, 10 - i * 2, 1, cream)
      rect(4, 4, 2, 2, white)
      break
    case 37:
      rect(2, 4, 12, 9, dark)
      for (const x of [2, 9]) {
        rect(x, 3, 5, 9, cream)
        for (const y of [5, 7, 9]) rect(x + 1, y, 3, 1, light)
      }
      rect(10, 9, 2, 5, coral)
      break
  }
}
export function swatch(button, id) {
  if (!decorated(id)) {
    const icon = document.createElement('i')
    icon.style.setProperty('--swatch', '#' + blocks[id][1].toString(16).padStart(6, '0'))
    button.prepend(icon)
    return
  }
  const icon = document.createElement('canvas')
  icon.width = icon.height = 16
  icon.setAttribute('aria-hidden', 'true')
  paint(icon.getContext('2d'), id)
  button.prepend(icon)
}
