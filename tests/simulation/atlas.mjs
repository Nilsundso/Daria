// Rebuild the catalogue from the same tile painter used by the game.
// Run with an output path to keep a PNG. Otherwise only check the motifs.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { paint } from '../../wohnung/welten/pixels.js'
import { blocks } from '../../wohnung/welten/blocks.js'
const { createCanvas } = createRequire(import.meta.url)('@napi-rs/canvas')
const out = createCanvas(960, 446)
const c = out.getContext('2d')
c.fillStyle = '#fff6dd'
c.fillRect(0, 0, out.width, out.height)
c.imageSmoothingEnabled = false
c.textAlign = 'center'
c.font = 'bold 18px "DejaVu Sans", sans-serif'
const motifs = new Set()
for (let n = 0; n < 12; n++) {
  const id = n + 26
  const tile = createCanvas(16, 16)
  const brush = tile.getContext('2d')
  paint(brush, id)
  const bytes = brush.getImageData(0, 0, 16, 16).data
  assert.ok(new Set(new Uint32Array(bytes.buffer)).size >= 4)
  motifs.add(Buffer.from(bytes).toString('base64'))
  const x = 120 + 240 * (n % 4),
    y = 22 + 142 * Math.floor(n / 4)
  c.drawImage(tile, x - 48, y, 96, 96)
  c.fillStyle = '#173f4a'
  c.fillText(blocks[id][0], x, y + 120)
}
assert.equal(motifs.size, 12)
if (process.argv[2]) writeFileSync(process.argv[2], out.toBuffer('image/png'))
console.log('Zwölf unterschiedliche Pixelmotive gezeichnet')
