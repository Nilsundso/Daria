import { fullBake, transferDuration, transferStart } from './baking.js'
import { duration } from './orders.js'
import { baked } from './meals.js'
import { ladled } from './portion.js'

// All times are in simulation seconds. Derive contacts from the same
// motion intervals as the tray, the two forms and the serving aids.
const formSeconds = duration({ key: 'prepare' })
const platingSeconds = duration({ key: 'portion' })
const serveSeconds = duration({ key: 'serve' })
const slide = 7 * 0.196
const close = 7 * 0.326
const rack = transferStart + transferDuration * 0.761
const back = fullBake - (transferStart + transferDuration * 0.164)
const trayOut = close + transferDuration
const loading = [
  [slide, 'rail'],
  [rack, 'metal'],
  [trayOut, 'rail'],
]
const cycles = {
  prepare: [
    [0.457 * formSeconds, 'china'],
    [0.746 * formSeconds, 'china'],
  ],
  legacy: [
    [slide, 'rail'],
    [close, 'rail'],
    [7 - close - 0.41, 'rail'],
    [7 - slide - 0.41, 'rail'],
  ],
  bake: [
    ...loading,
    [fullBake - trayOut - 0.41, 'rail'],
    [back, 'metal'],
    [fullBake - slide - 0.41, 'rail'],
  ],
  single: [
    ...loading,
    [7 - close + transferDuration - 0.41, 'rail'],
    [7 - slide + transferDuration - 0.41, 'rail'],
  ],
  simmer: [
    [1.14, 'simmer'],
    [3.29, 'simmer'],
  ],
  cold: [
    [1.43, 'stir'],
    [3.21, 'stir'],
    [4.84, 'stir'],
  ],
  pancakes: [
    [1.26, 'pan'],
    [3.95, 'pan'],
  ],
  pour: [
    [0.191 * platingSeconds, 'dip'],
    [0.448 * platingSeconds, 'pour'],
  ],
  portion: [
    [0.19 * platingSeconds, 'stir'],
    [0.526 * platingSeconds, 'china'],
  ],
  serve: [[0.635 * serveSeconds, 'pair']],
}
const seconds = {
  rail: 0.47,
  metal: 0.41,
  china: 0.28,
  pair: 0.48,
  pour: 1.13,
  dip: 0.43,
  simmer: 2.08,
  stir: 0.45,
  pan: 1.91,
}

// A paired order is one acoustic event. An independent second cook works
// at the mixing bowl. No timestamp or playback state enters a saved game.
export function kitchenCue(task, i) {
  if (!task?.started || task.cancelled || (task.sync && i)) return
  const { key, elapsed, recipe } = task
  let track = key
  if (key === 'cook')
    track = task.hob
      ? 'simmer'
      : baked(recipe)
      ? 'legacy'
      : i || recipe === 'raspberry'
      ? 'cold'
      : recipe === 'pancakes'
      ? 'pancakes'
      : 'simmer'
  else if (key === 'bake') track = task.hob ? 'simmer' : task.unload ? 'bake' : 'single'
  else if (key === 'portion' && ladled(recipe)) track = 'pour'
  else if (!['prepare', 'portion', 'serve'].includes(key)) return
  for (const [start, kind] of cycles[track]) {
    const offset = elapsed - start
    if (offset >= 0 && offset < seconds[kind]) return { kind, start, offset }
  }
}

// Original mono Foley. Short damped resonances give ceramic and metal
// their own timbres. Filtered noise, bubbles and soft impacts share one
// repeatable noise sequence per clip. Generate and cache only on demand.
export const sampleRate = 24000
export function kitchenSamples(kind) {
  const size = seconds[kind]
  if (!size) throw new RangeError(kind)
  const data = new Float32Array(Math.round(sampleRate * size))
  let seed = 365
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const tau = Math.PI * 2
  function resonance(when, hz, decay, gain, sweep = 0) {
    const from = Math.round(sampleRate * when)
    const n = Math.min(data.length - from, Math.ceil(6 * decay * sampleRate))
    for (let i = 0; i < n; i++) {
      const t = i / sampleRate
      data[i + from] +=
        gain * Math.min(1, t * 1200) * Math.exp(-t / decay) * Math.sin(tau * t * (hz + sweep * t))
    }
  }
  function tap(when, k) {
    resonance(when, 248, 0.021, k * 0.28)
    resonance(when, 982, 0.035, k * 0.16)
    resonance(when, 1578, 0.044, k * 0.139)
    resonance(when, 2670, 0.023, k * 0.078)
  }
  if (kind === 'china' || kind === 'pair') {
    tap(0, 0.77)
    tap(0.026, 0.27)
    if (kind === 'pair') tap(0.096, 0.63)
  } else if (kind === 'metal') {
    for (const hz of [188, 483, 891, 1632, 2140]) {
      resonance(0, hz, 0.062, 0.092)
      resonance(0.041, hz * 1.04, 0.035, 0.058)
    }
  } else {
    let low = 0,
      mid = 0
    for (let n = 0; n < data.length; n++) {
      const t = n / sampleRate,
        u = t / size,
        white = random() * 2 - 1
      low += 0.073 * (white - low)
      mid += 0.43 * (white - mid)
      const band = mid - low,
        wave = Math.sin(u * Math.PI)
      if (kind === 'pan') data[n] = 0.105 * (white - mid) * (0.6 + 0.4 * wave)
      else if (kind === 'rail')
        data[n] = (0.39 * low + 0.089 * band) * wave * (0.78 + 0.22 * Math.cos(t * 178))
      else if (kind === 'stir') data[n] = band * 0.16 * wave * wave
      else data[n] = (0.18 * low + 0.092 * band) * wave * (kind === 'simmer' ? 0.59 : 1)
    }
    if (kind === 'rail') {
      for (const t of [0.024, 0.18, 0.377, 0.407])
        resonance(t, 137, 0.022, t > 0.37 ? 0.192 : 0.076)
      resonance(0.411, 703, 0.012, 0.087)
    } else if (kind === 'stir') {
      resonance(0.088, 681, 0.038, 0.073, 212)
      tap(0.325, 0.22)
    } else {
      const drops = kind === 'pan' ? 93 : kind === 'simmer' ? 42 : kind === 'pour' ? 86 : 12
      for (let i = 0; i < drops; i++) {
        const when = random() * (size - 0.048)
        const pan = kind === 'pan'
        const hz = (pan ? 1520 : 240) + (pan ? 1560 : 542) * random()
        resonance(when, hz, pan ? 0.002 : 0.009, 0.026 + 0.07 * random(), pan ? -3400 : 4400)
      }
    }
  }
  for (let i = 0; i < data.length; i++) data[i] *= Math.min(1, i / 48, (data.length - 1 - i) / 240)
  return data
}

// Use one voice per actor. Rebuild only after a seek, speed change or
// cue transition. Resuming a pour starts inside the sound at that instant.
export function kitchenAudio(actors) {
  const cache = new Map()
  const voices = []
  function silence(i, now) {
    const current = voices[i]
    if (!current) return
    current.gain.gain.setTargetAtTime(0, now, 0.004)
    current.source.stop(now + 0.024)
    voices[i] = null
  }
  return (ac, speed, volume) => {
    const now = ac.currentTime
    for (const { i, queue } of actors) {
      const task = queue[0]
      const cue = speed && volume && ac.state === 'running' && kitchenCue(task, i)
      if (!cue) {
        silence(i, now)
        continue
      }
      const { kind, start, offset } = cue
      const old = voices[i]
      if (
        old &&
        old.task === task &&
        old.start === start &&
        old.speed === speed &&
        Math.abs((now - old.at) * speed - offset) < 0.12 * speed
      ) {
        if (volume !== old.volume) old.gain.gain.setTargetAtTime(volume, now, 0.012)
        old.volume = volume
        continue
      }
      silence(i, now)
      if (!cache.has(kind)) {
        const samples = kitchenSamples(kind)
        const buffer = ac.createBuffer(1, samples.length, sampleRate)
        buffer.getChannelData(0).set(samples)
        cache.set(kind, buffer)
      }
      const source = ac.createBufferSource(),
        gain = ac.createGain()
      source.buffer = cache.get(kind)
      source.playbackRate.value = speed
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(volume, now + 0.004)
      source.connect(gain).connect(ac.destination)
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
        if (voices[i]?.source === source) voices[i] = null
      }
      voices[i] = { source, gain, task, start, at: now - offset / speed, speed, volume }
      source.start(now, offset)
    }
  }
}
