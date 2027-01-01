import { main, button } from '../interface.js'
import { game } from './save.js'
import { panel } from './menu.js'
import { state } from '../model.js'

export function audioKit(ctx) {
  let ac,
    noise,
    wind,
    windLevel,
    next = 0
  const music = document.querySelector('audio')
  state.bookmark = game.bookmark
  ctx.mode.attachPlayer?.(music)
  const capture = () => {
    if (music.dataset.track === undefined) return
    if (music.ended) game.bookmark = state.bookmark = null
    else if (Number.isFinite(music.currentTime) && music.currentTime >= 0) {
      game.bookmark = state.bookmark = [Number(music.dataset.track), music.currentTime]
    }
  }
  music.volume = game.sound[0]
  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    if (!ac) {
      ac = new AC()
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      wind = ac.createBufferSource()
      wind.buffer = noise
      wind.loop = true
      const filter = ac.createBiquadFilter()
      filter.frequency.value = 670
      windLevel = ac.createGain()
      windLevel.gain.value = 0
      wind.connect(filter).connect(windLevel).connect(ac.destination)
      wind.start()
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  }
  function play(type = 'click') {
    if (!ac || ac.state !== 'running') return
    const [hz, end, duration, volume, channel] =
      {
        click: [660, 510, 0.065, 0.09, 3],
        step: [140, 50, 0.09, 0.13, 2],
        door: [190, 85, 0.22, 0.21, 2],
        place: [340, 680, 0.13, 0.28, 2],
        dig: [250, 45, 0.14, 0.26, 2],
        pet: [570, 820, 0.2, 0.17, 2],
        bird: [1600, 2440, 0.18, 0.13, 1],
        water: [630, 180, 0.35, 0.15, 2],
        cook: [820, 110, 0.25, 0.12, 2],
      }[type] || []
    if (!game.sound[channel]) return
    const oscillator = ac.createOscillator(),
      gain = ac.createGain(),
      t = ac.currentTime
    oscillator.type = type === 'place' ? 'triangle' : 'sine'
    oscillator.frequency.setValueAtTime(hz, t)
    oscillator.frequency.exponentialRampToValueAtTime(end, t + duration)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(volume * game.sound[channel], t + 0.009)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    oscillator.connect(gain).connect(ac.destination)
    oscillator.start(t)
    oscillator.stop(t + duration + 0.01)
  }
  document.addEventListener('pointerdown', unlock, { once: true })
  document.addEventListener('keydown', unlock, { once: true })
  document.addEventListener('click', (e) => {
    if (e.target.closest('button')) play()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (ac) ctx.kitchenAudio?.(ac, 0, 0)
      ac?.suspend()
    } else if (ac) unlock()
  })
  function update(t) {
    if (!ac) return
    const paused = document.hidden || ctx.mode.editing || ctx.shelf.active || ctx.tour.active
    ctx.kitchenAudio?.(ac, paused ? 0 : game.speed, game.sound[2])
    const rain = state.weather === 1 || state.bath
    windLevel.gain.setTargetAtTime(rain ? game.sound[1] * 0.19 : 0, ac.currentTime, 0.25)
    if (t > next && ctx.room() === 7 && !rain && state.night < 0.5) {
      play('bird')
      next = t + 6 + Math.random() * 8
    }
  }
  function settings() {
    panel('Klang')
    ;['Lokale Musik', 'Umgebung', 'Effekte', 'Menü'].forEach((label, i) => {
      const row = document.createElement('label'),
        slider = document.createElement('input')
      row.className = 'row'
      row.textContent = label
      slider.type = 'range'
      slider.value = game.sound[i] * 100
      slider.oninput = () => {
        game.sound[i] = slider.valueAsNumber / 100
        music.volume = game.sound[0]
      }
      slider.onchange = () => {
        ctx.save()
        play(['click', 'bird', 'place', 'click'][i])
      }
      row.append(slider)
      main.append(row)
    })
    button(main, 'Zur Weltenauswahl', ctx.chooser)
  }
  return { play, update, settings, capture }
}
