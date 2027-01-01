import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { fresh } from '../../wohnung/welten/save.js'
import { portrait } from '../../wohnung/welten/portrait.js'
const { createCanvas } = createRequire(import.meta.url)('@napi-rs/canvas')
const dest = createCanvas(6 * 128, 2 * 128)
const sheet = dest.getContext('2d')
sheet.fillStyle = '#fffbec'
sheet.fillRect(0, 0, dest.width, dest.height)
const originals = fresh().avatars
const before = JSON.stringify(originals)
const canvas = createCanvas(112, 112)
function paint(person, mini = false) {
  portrait(canvas, person, mini)
  const c = canvas.getContext('2d')
  assert.equal(c.getImageData(0, 0, 1, 1).data[3], 0)
  assert.equal(c.getImageData(56, 56, 1, 1).data[3], 255)
  return canvas.toBuffer('image/png')
}
for (let i = 0; i < 2; i++) {
  const variants = []
  for (let style = 0; style < 6; style++) {
    const data = paint({ ...originals[i], style }, !!i)
    assert.ok(variants.every((b) => !b.equals(data)))
    variants.push(data)
    if (style > 1)
      paint(
        {
          ...originals[i],
          style,
          glasses: style === 3 || style === 5,
          beard: i ? style % 3 : 0,
          outfit: style % 5,
        },
        !!i,
      )
    sheet.drawImage(canvas, 8 + style * 128, 8 + i * 128)
  }
}
const a = originals[0],
  base = paint(a)
for (const mask of [
  { height: 0.8, eyes: '#11bb99' },
  { hair: '#de8822' },
  { skin: '#6d3e2d' },
  { glasses: true },
  { beard: 2 },
  { blush: false },
  { freckles: false },
  { eye: 1.16 },
  { face: 1.14 },
  { mouth: 1.21 },
  { jaw: 1.17 },
  { tilt: 0.9 },
  { cheek: 0.9 },
  { makeup: 3 },
  { outfit: 4 },
])
  assert.ok(!base.equals(paint({ ...a, ...mask })), JSON.stringify(mask))
assert.ok(base.equals(paint(a)))
assert.equal(JSON.stringify(originals), before)
if (process.argv[2]) writeFileSync(process.argv[2], dest.toBuffer('image/png'))
console.log(
  'Zwei Porträtstile, sechs Frisuren, Merkmale und Outfitwechsel ohne Änderung der Vorlagen OK',
)
