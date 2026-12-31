import assert from 'node:assert/strict'
import { ctx, $, game, local, command, dialog, id } from './setup.mjs'
import { kitchenSamples, sampleRate } from '../../wohnung/welten/kitchen-sound.js'

// Real menus, clock and sample generator. Observe calls at the Web Audio
// boundary without substituting a successful speaker or browser test.
const playbacks = [],
  buffers = []
let ac
function param() {
  return {
    value: 0,
    setValueAtTime(value) {
      this.value = value
    },
    setTargetAtTime(value) {
      this.value = value
    },
    linearRampToValueAtTime(value) {
      this.value = value
    },
    exponentialRampToValueAtTime(value) {
      this.value = value
    },
  }
}
function node() {
  return {
    connect(next) {
      this.next = next
      return next
    },
    disconnect() {
      this.disconnected = true
    },
    start(at, offset) {
      this.at = at
      this.offset = offset
      if (this.buffer && !this.loop) playbacks.push(this)
    },
    stop(at) {
      this.stopAt = at
      this.onended?.()
    },
  }
}
window.AudioContext = class {
  constructor() {
    ac = this
  }
  currentTime = 0
  state = 'running'
  sampleRate = 48000
  destination = {}
  createBuffer(channels, size, rate) {
    assert.equal(channels, 1)
    const data = new Float32Array(size)
    const buffer = { getChannelData: () => data, sampleRate: rate }
    if (rate === sampleRate) buffers.push(buffer)
    return buffer
  }
  createBufferSource() {
    return { ...node(), playbackRate: param() }
  }
  createBiquadFilter() {
    return { ...node(), frequency: param() }
  }
  createOscillator() {
    return { ...node(), frequency: param() }
  }
  createGain() {
    return { ...node(), gain: param() }
  }
}
function update(dt = 0) {
  ac.currentTime += dt
  ctx.step(dt)
  ctx.sound.update(ac.currentTime)
}
function wait(check) {
  for (let n = 0; n < 350 && !check(); n++) update(0.08)
  assert.ok(check(), $('#now').textContent)
}
function advance(to) {
  assert.ok(ctx.save())
  const diff = to - local.agenda[0][0].elapsed
  assert.ok(diff >= 0)
  update(diff / game.speed)
}
function active(name, count) {
  const source = playbacks.at(-1)
  assert.equal(playbacks.length, count)
  assert.equal(source.playbackRate.value, game.speed)
  assert.equal(source.next.gain.value, game.sound[2])
  assert.deepEqual(source.buffer.getChannelData(0), kitchenSamples(name))
  return source
}
if (!local.people) {
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
assert.equal(ac, undefined)
document.dispatchEvent(new window.Event('pointerdown'))
assert.ok(ac)
assert.equal(buffers.length, 0)
assert.ok(ctx.interact('cooking'))
command('main', 'Zusammen kochen')
wait(() => $('#now').textContent === 'Anrichten')
assert.equal(playbacks.length, 2)
assert.equal(buffers.length, 1)
advance(1.38)
active('dip', 3)
advance(3.21)
const first = active('pour', 4)
update(0.024)
assert.equal(playbacks.length, 4)
const original = game.sound[2]
game.sound[2] = 0.17
update()
assert.equal(first.next.gain.value, 0.17)
command('#life', 'Pause')
update(0.12)
assert.ok(first.disconnected && first.next.disconnected)
update(1.2)
assert.equal(playbacks.length, 4)
command('#life', 'Weiter')
update()
const resumed = active('pour', 5)
assert.equal(first.buffer, resumed.buffer)
assert.ok(Math.abs(resumed.offset - first.offset - 0.024) < 1e-6)
game.speed = 2
update(0.02)
const second = active('pour', 6)
assert.ok(Math.abs(second.offset - resumed.offset - 0.04) < 1e-6)
game.sound[2] = 0
update(0.01)
assert.ok(second.disconnected)
game.speed = 4
game.sound[2] = original
update()
const fast = active('pour', 7)
assert.ok(fast.offset > second.offset)
assert.equal(buffers.length, 3)
command('#life', 'Tagesablauf')
command('.routine', '1. Anrichten abbrechen')
dialog.close()
update()
assert.ok(fast.disconnected)
wait(() => $('#now').dataset.phase === 'idle')
assert.equal(playbacks.length, 7)
assert.ok(!local.dinners && !game.bond)
game.speed = 1
assert.ok(ctx.interact('cooking'))
command('main', 'Zusammen kochen')
wait(() => game.bond === 1)
assert.ok(local.dinners === 1 && playbacks.length === 12)
assert.equal(buffers.length, 4)
assert.ok(playbacks.every((p) => p.disconnected))
assert.deepEqual(playbacks.at(-1).buffer.getChannelData(0), kitchenSamples('pair'))
console.log(id, 'Küchenklänge, Puffer, Pause, Tempo, Effekte, Abbruch und Essen am Tisch OK')
