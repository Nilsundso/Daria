import { test } from 'node:test'
import assert from 'node:assert/strict'
import { kitchenCue, kitchenSamples, sampleRate } from '../wohnung/welten/kitchen-sound.js'
import { duration } from '../wohnung/welten/orders.js'
import { transfer, loadDish, sheet, fullBake } from '../wohnung/welten/baking.js'
import { portionPath } from '../wohnung/welten/portion.js'
import { carrying } from '../wohnung/welten/serving.js'

const track = (key, extra = {}, i = 0) => {
  const task = { started: true, key, sync: 1, ...extra }
  const result = []
  for (let n = 0; n < duration(task) * 100; n++) {
    const cue = kitchenCue({ ...task, elapsed: n / 100 }, i)
    if (cue && cue.start !== result.at(-1)?.start) result.push(cue)
  }
  return result
}
const kinds = (...args) =>
  track(...args)
    .map((cue) => cue.kind)
    .join(' ')

test('Jedes Küchenklangbild ist reproduzierbar, beginnt und endet leise und übersteuert nicht', () => {
  let total = 0
  for (const name of ['rail', 'metal', 'china', 'pair', 'pour', 'dip', 'simmer', 'stir', 'pan']) {
    const data = kitchenSamples(name)
    total += data.byteLength
    assert.deepEqual(data, kitchenSamples(name))
    assert.ok(Math.abs(data[0]) === 0 && Math.abs(data.at(-1)) === 0)
    assert.ok(data.length < sampleRate * 2.1)
    let energy = 0,
      mean = 0
    for (const x of data) {
      assert.ok(Math.abs(x) < 0.6)
      mean += x
      energy += x * x
    }
    assert.ok(Math.abs(mean / data.length) < 0.002)
    assert.ok(Math.sqrt(energy / data.length) > 0.01)
  }
  assert.ok(total < 800000)
})
test('Ofenklänge folgen dem Aufsetzen beider Formen, dem Rost und der Rückkehr auf den Herd', () => {
  const forms = track('prepare')
  assert.equal(forms.length, 2)
  forms.forEach(({ start }, i) => {
    const bowl = loadDish(i, start / duration({ key: 'prepare' }))
    assert.ok(Math.abs(bowl.y - sheet.y - sheet.deck) < 1e-6)
  })
  const oven = track('bake', { unload: true })
  assert.equal(oven.length, 6)
  const [rack, counter] = oven.filter((cue) => cue.kind === 'metal')
  assert.ok(Math.abs(transfer(rack.start).y - 0.512) < 1e-6)
  assert.ok(Math.abs(transfer(fullBake - counter.start).y - sheet.y) < 1e-6)
  assert.equal(kinds('cook', { recipe: 'gnocchi' }), 'rail rail rail rail')
  assert.equal(kinds('bake'), 'rail metal rail rail rail')
  assert.equal(kinds('bake', { hob: true }), 'simmer simmer')
})
test('Gießen, Aufnehmen und Abstellen ertönen je Auftrag einmal, auch bei zwei Figuren', () => {
  for (const recipe of [undefined, 'leek', 'dal', 'raspberry']) {
    const pair = track('portion', { recipe })
    assert.equal(kinds('portion', { recipe }), 'dip pour')
    assert.equal(kinds('portion', { recipe }, 1), '')
    const durationSeconds = duration({ key: 'portion' }),
      length = kitchenSamples('pour').length / sampleRate
    for (const i of [0, 1])
      for (let n = 0; n < 640; n++) {
        if (portionPath(recipe, i, n / 640).stream > 0.001) {
          const t = (n / 640) * durationSeconds - pair[1].start
          assert.ok(t >= 0 && t < length)
        }
      }
  }
  assert.equal(kinds('portion', { recipe: 'flatbread' }), 'stir china')
  const [event] = track('serve')
  const rig = {
    root: { position: { x: -1, y: 0, z: 5.5 }, rotation: { y: Math.PI / 2 } },
    dimensions: { scale: 1, upper: 0.41, lower: 0.4, ankle: 0.08 },
  }
  const place = { x: 0.183, y: 1.015, z: 5.53 }
  const point = carrying(rig, event.start / duration({ key: 'serve' }), place)
  assert.equal(point.y, place.y)
  assert.equal(point.x, place.x)
  assert.equal(event.kind, 'pair')
  assert.equal(kinds('serve', {}, 1), '')
})
test('Warten und Abbruch bleiben stumm, eigenständiges Rühren und Braten haben getrennte Abläufe', () => {
  for (const key of ['bake', 'cook', 'prepare', 'portion', 'serve']) {
    assert.equal(kinds(key, { started: false }), '')
    assert.equal(kinds(key, { cancelled: true }), '')
  }
  assert.equal(kinds('cook', { recipe: 'pancakes' }), 'pan pan')
  assert.equal(kinds('cook', { recipe: 'raspberry' }), 'stir stir stir')
  assert.equal(kinds('cook', { sync: undefined }, 1), 'stir stir stir')
  assert.equal(kinds('dance'), '')
})
