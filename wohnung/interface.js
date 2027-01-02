import { renderIdeas } from './ideas.js'
import { rooms, lights, state } from './model.js'
import { seasons, season } from './garden.js'
const paths = {
  film: 'M2 5h20v14H2zM7 5v14M17 5v14M2 10h5m-5 4h5m10-4h5m-5 4h5',
  heart: 'M12 21 3 12C-2 4 7 0 12 7c5-7 14-3 9 5Z',
  flame: 'M12 22c-8 0-11-8-6-14l2 5Q14 8 11 2q9 5 9 12a8 8 0 0 1-8 8ZM9 21q-2-4 3-7l3 6',
  photo: 'M3 4h18v16H3ZM3 17l5-5 4 3 3-3 6 6M16 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  playlist: 'M3 5h12M3 10h9M3 15h7M19 6v11a3 3 0 1 1-3-3h3m0-8 3 3',
  record: 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20ZM12 10a2 2 0 1 1 0 4 2 2 0 1 1 0-4ZM6 12a6 6 0 0 1 6-6m0 12a6 6 0 0 0 6-6',
  next: 'M5 5l11 7-11 7ZM19 5v14',
  shelf: 'M2 20h20M4 17V4h4v13m1 0V6h4v11m4 0L14 5l4-1 3 12Z',
  dice: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM8 8h.1m3.9 4h.1m3.9 4h.1',
  quiz: 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20ZM9 9a3 3 0 1 1 4 3l-1 2m0 3h.1',
  people:
    'M15 20a7 7 0 0 0-14 0M8 3a4 4 0 1 1 0 8A4 4 0 1 1 8 3M16 5a3 3 0 0 1 0 6m1 3a6 6 0 0 1 6 6',
  build: 'M14 5 6 13l-2 7 7-2 8-8Zm1 1 3-3 3 3-3 3M6 13l5 5M3 4l5 5m8 6 5 5',
  compass: 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20ZM16 8l-2 6-6 2 2-6Z',
  worlds: 'M12 2 2 7l10 5 10-5-10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  home: 'M2 11 12 3l10 8M5 10v11h14V10M10 21v-7h4v7',
  kitchen: 'M4 3v6q0 4 6 0V3M7 3v18M19 3q-6 2-5 11h5m0-11v18',
  living:
    'M5 11V7q0-3 3-3h8q3 0 3 3v4M6 14h12v-2a2 2 0 1 1 4 0v5q0 2-2 2H4q-2 0-2-2v-5a2 2 0 1 1 4 0ZM5 19v2m14-2v2',
  bed: 'M2 20V4m0 12h20v4M3 9h6v4H3m6 0V8h9q4 0 4 5v3',
  music:
    'M9 17V5l11-2v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
  gaming: 'M7 6h10q4 0 5 11-1 5-6-1H8q-5 6-6 1Q3 6 7 6M6 11h4m-2-2v4m7-1h.1m2-2h.1',
  work: 'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14',
  bath: 'M2 12h20m-19 0q1 8 6 8h6q5 0 6-8M5 12V5q2-5 6 0M9 7l4-3M7 20l-1 2m11-2 1 2',
  garden: 'M12 22V10m0 9Q1 19 2 11q8 0 10 8m0-3q1-7 10-7-1 8-10 7m0-6Q5 6 12 2q7 4 0 8',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  menu: 'M4 6h16M4 12h16M4 18h16',
  full: 'M4 9V4h5m6 0h5v5M4 15v5h5m11-5v5h-5',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  reset: 'M4 4v6h6M4 10a8.3 8.3 0 1 1 1 7',
  light: 'M9 17h6M10 21h4M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4',
}
export const $ = (s) => document.querySelector(s),
  dialog = $('dialog'),
  main = $('main')
const audio = $('audio')
let notice
export function toast(text) {
  const el = $('output')
  el.textContent = text
  el.hidden = false
  clearTimeout(notice)
  notice = setTimeout(() => (el.hidden = true), 3200)
}
export function button(parent, title, fn, icon, label = true) {
  const b = document.createElement('button')
  b.title = title
  b.setAttribute('aria-label', title)
  if (icon)
    b.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[icon] + '"/></svg>'
  if (label) {
    const s = document.createElement('span')
    s.textContent = title
    b.append(s)
  }
  b.onclick = fn
  parent.append(b)
  return b
}
export function show(title, html = '', wide = false) {
  audio.hidden = true
  if (!dialog.open) backToMenu.hidden = true
  else if (dialog.classList.contains('directory')) backToMenu.hidden = false
  dialog.classList.remove('directory', 'ideas', 'studio')
  delete main.dataset.panel
  delete main.dataset.count
  dialog.classList.toggle('wide', wide)
  $('h2').textContent = title
  main.innerHTML = html
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
$('#close').onclick = () => dialog.close()
dialog.onclose = () => {
  // Closing queues an event. A new room action may already have reopened the dialog.
  if (!dialog.open) main.replaceChildren()
}
dialog.onpointerdown = (e) => {
  const r = dialog.getBoundingClientRect()
  if (
    e.target === dialog &&
    (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)
  )
    dialog.close()
}
function legacy(title, path, selector, filter) {
  show(title, '', true)
  const frame = document.createElement('iframe')
  frame.title = title
  frame.allowFullscreen = true
  frame.onload = () => {
    const doc = frame.contentDocument
    if (!doc) return
    if (doc.location.pathname.endsWith('/tierwelt.html') && path === 'spiele.html') {
      frame.title = $('h2').textContent = 'Tierwelt'
    } else {
      frame.title = $('h2').textContent = title
    }
    // A home link inside a game should return to the existing WebGL scene.
    doc.querySelectorAll('a[href="index.html"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault()
        dialog.close()
      })
    })
    if (filter) doc.querySelector('[data-filter=' + filter + ']')?.click()
    const target = doc.querySelector(selector || 'body')
    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'instant' }), 80)
  }
  frame.src = path
  main.append(frame)
}
const names = {
  tv: 'Filmabend',
  movie: 'Filmideen',
  camp: 'Lagerfeuer',
  fire: 'Kerzenlicht',
  album: 'Fotoalbum',
  anniversary: '18. August',
  music: 'Plattenspieler',
  spotify: 'Spotify',
  pc: 'PC',
  switch: 'Switch',
  switch2: 'Switch 2',
  ps5: 'PS5',
  games: 'Minispiele',
  calendar: 'Kalender',
  boards: 'Brettspiele',
  shelf: 'Spieleregal',
  date: 'Date-Ideen',
  cooking: 'Kochideen',
  cookbook: 'Kochbuch',
  tour: 'Wohnungstour',
  bath: 'Dusche',
  cow: 'Kühe',
  hippo: 'Nilpferde',
  quiz: 'Tierquiz',
  secret: '♥',
}
export function title(id) {
  if (id === 'recordToggle') return playbackLabel()
  if (id === 'recordNext') return 'Nächstes Lied'
  return typeof id === 'object'
    ? (id.door ? 'Tür ' : 'Licht ') + (id.on ? (id.door ? 'schließen' : 'aus') : 'an')
    : rooms[id]?.name || names[id]
}
const songs = [
  'Dein Strahlen macht mich glücklich.',
  'Ein kleiner Soundtrack für große Gefühle.',
  'Für unsere goldenen Momente.',
  'Ein Lied voller Liebe.',
  'Für schöne Erinnerungen.',
  'Ich hab dich unendlich lieb.',
]
const letters = [
  'Daria, wenn ich mir ein Zuhause wünsche, denke ich zuerst an dich. Ich hab dich unendlich lieb. Dein Nils',
  'Für dich würde ich sogar das letzte Stück Kuchen aufheben. Und den besten Platz auf dem Sofa sowieso.',
  'Ein Kuss für dich, Daria. Und ein zweiter, falls der erste auf dem Weg durch den Garten verloren geht.',
]
const previous = new Map()
function draw(list) {
  const options = list.filter((item) => item !== previous.get(list))
  const chosen = options[Math.floor(Math.random() * options.length)]
  previous.set(list, chosen)
  return chosen
}
const movies = [
  'Jeder nennt eine Komödie. Wer zuerst lacht, darf den nächsten Film aussuchen.',
  'Wählt einen Film, den einer von euch liebt und der andere noch nie gesehen hat.',
  'Ein Abend im Zeichen der Sterne. Sucht euch einen Film über das Weltall aus und schaut danach gemeinsam in den Himmel.',
  'Jeder sucht einen Trailer aus. Schaut beide an und stimmt mit geschlossenen Augen ab.',
]
const seenAnimals = new Set()
function trackIndex() {
  return Number(audio.dataset.track ?? state.bookmark?.[0] ?? 0)
}
function playbackLabel() {
  return 'Lied ' + (trackIndex() + 1) + (state.music ? ' pausieren' : ' abspielen')
}
function reflectPlayback(active) {
  state.music = active
  const key = $('#recordToggle')
  if (!key) return
  const text = playbackLabel()
  key.setAttribute('aria-label', text)
  key.title = text
  key.querySelector('span').textContent = text
}
audio.onplay = () => reflectPlayback(true)
audio.onpause = audio.onended = () => reflectPlayback(false)
function playLocal() {
  const source = audio.src
  audio.play().catch((error) => {
    if (source !== audio.src || error?.name === 'AbortError') return
    reflectPlayback(false)
    toast('Bitte starte das Lied im Player.')
  })
}
function startTrack(i, seconds = 0) {
  audio.src = 'Musik' + (i + 1) + '.mp3'
  audio.dataset.track = String(i)
  audio.onloadedmetadata = () => {
    if (seconds > 0 && seconds < audio.duration) audio.currentTime = seconds
  }
  reflectPlayback(false)
  playLocal()
}
function player() {
  show('Unser Soundtrack', '<p>Ein Lied, eine Erinnerung, ganz viel Liebe.</p>')
  if (audio.dataset.track !== undefined) $('main p').textContent = songs[trackIndex()]
  function start(i, seconds = 0) {
    startTrack(i, seconds)
    $('main p').textContent = songs[i]
  }
  const bookmark = state.bookmark
  if (bookmark && bookmark[1] >= 1 && !audio.getAttribute('src')) {
    const [i, t] = bookmark
    button(
      main,
      'Lied ' +
        (i + 1) +
        ' fortsetzen · ' +
        Math.floor(t / 60) +
        ':' +
        String(Math.floor(t % 60)).padStart(2, '0'),
      () => start(i, t),
    )
  }
  songs.forEach((s, i) => button(main, '♫ Lied ' + (i + 1), () => start(i)))
  audio.hidden = false
  button(main, 'Zur Playlist', () => action('spotify'))
}
export function calendarPath(date) {
  const m = date.getMonth(),
    d = date.getDate()
  if (m === 1 && d === 29) return null
  const n = (Date.UTC(2025, m, d) - Date.UTC(2025, 0, 1)) / 86400000
  return 'kalender/' + (1 + Math.floor(n / 100)) + '_Kalender_' + (1 + (n % 100)) + '.jpg'
}
function calendar() {
  const date = new Date(),
    path = calendarPath(date)
  show(
    date.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }),
    path
      ? '<img alt="Dein Kalenderbild für heute" src="' + path + '">'
      : '💌 Einen 29. Februar gibt es nur ganz selten – aber meine Liebe zu dir ist jeden Tag etwas Besonderes. Heute gehört dieser zusätzliche Tag nur uns. Ich liebe dich! 💖',
  )
  if (path)
    $('main img').onerror = () => (main.textContent = 'Das Bild konnte nicht geladen werden.')
}
function count() {
  const d = new Date()
  if (d.getDate() === 18 && d.getMonth() === 7) return 'Heute ist unser Jahrestag! ♥'
  const end = new Date(
    d.getFullYear() + (d.getMonth() > 7 || (d.getMonth() === 7 && d.getDate() > 18) ? 1 : 0),
    7,
    18,
  )
  const s = Math.floor((end - d) / 1000)
  return (
    'Noch ' +
    Math.floor(s / 86400) +
    ' Tage · ' +
    [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':') +
    ' bis zum 18. August.'
  )
}
setInterval(() => {
  if ($('#count')) $('#count').textContent = count()
}, 1000)
export function action(id) {
  if (typeof id === 'object') {
    id.on = !id.on
    toast(id.door ? (id.on ? 'Tür offen' : 'Tür geschlossen') : id.on ? 'Licht an' : 'Licht aus')
    return
  }
  switch (id) {
    case 'shelf':
      return openShelf()
    case 'recordToggle':
      if (state.music) return audio.pause()
      if (audio.dataset.track === undefined) return startTrack(trackIndex(), state.bookmark?.[1])
      return playLocal()
    case 'recordNext':
      return startTrack((trackIndex() + 1) % songs.length)
    case 'music':
      return player()
    case 'spotify': {
      const url = 'https://open.spotify.com/playlist/6f511doDQYv9wDXM13ERYR'
      show(
        'Unsere Playlist',
        '<p>Beim Laden verbindet sich dein Browser mit Spotify. Die Wiedergabe hängt von deinem Konto und Browser ab.</p><a target="_blank" rel="noopener noreferrer" href="' +
          url +
          '">In Spotify öffnen ↗</a>',
      )
      button(main, 'Spotify laden', () => {
        audio.pause()
        main.insertAdjacentHTML(
          'beforeend',
          '<iframe title="Unsere Playlist" allow="encrypted-media; autoplay" src="' +
            url.replace('/playlist', '/embed/playlist') +
            '"></iframe>',
        )
        $('main button').remove()
      })
      break
    }
    case 'calendar':
      return calendar()
    case 'album':
      return gallery()
    case 'games':
    case 'boards':
      return legacy(names[id], 'spiele.html', id === 'boards' ? '#boardgames' : '.panel')
    case 'switch':
    case 'switch2':
    case 'ps5':
    case 'pc':
      return legacy(names[id], 'spiele.html', '#videogames', id)
    case 'cow':
    case 'hippo':
    case 'quiz': {
      if (id !== 'quiz') seenAnimals.add(id)
      const both = seenAnimals.size === 2
      if (both) seenAnimals.clear()
      return legacy(
        both ? 'Muh & Platsch ♥' : names[id],
        'tierwelt.html',
        id === 'quiz' ? '#quiz-question' : '#' + id + '-grid',
      )
    }
    case 'movie': {
      show('Filmideen')
      const suggestion = document.createElement('p')
      const choose = () => (suggestion.textContent = draw(movies))
      choose()
      main.append(suggestion)
      button(main, 'Andere Filmidee', choose, 'film')
      button(main, 'Lagerfeuer', () => action('camp'), 'flame')
      break
    }
    case 'camp':
      return legacy('Lagerfeuer', 'lagerfeuer.html')
    case 'tv':
    case 'fire':
      state[id] = !state[id]
      show(
        names[id],
        id === 'tv'
          ? state.tv
            ? 'Fernseher an. Heute Abend schauen wir einen Film zu zweit. Wer holt das Popcorn?'
            : 'Der Fernseher ist aus.'
          : state.fire
          ? 'Die Kerze leuchtet.'
          : 'Die Kerze ist aus.',
      )
      if (id === 'tv' && state.tv) {
        const suggestion = document.createElement('p')
        main.append(suggestion)
        button(main, 'Filmidee ziehen', () => (suggestion.textContent = draw(movies)))
      }
      button(main, 'Lagerfeuer-Videos', () => legacy('Lagerfeuer', 'lagerfeuer.html'))
      button(main, 'Zurück zur Wohnung', () => dialog.close())
      break
    case 'bath':
      state.bath = !state.bath
      toast(state.bath ? 'Eine kleine Regendusche ♥' : 'Dusche aus')
      break
    case 'tour':
      return startTour()
    case 'cookbook':
      return action('cooking')
    case 'date':
    case 'cooking':
      show(names[id])
      dialog.classList.add('ideas')
      return renderIdeas(main, id, ideaView?.prepareRecipe?.())
    case 'anniversary':
      show('Unser Jahrestag', '<p id="count">' + count() + '</p>')
      break
    case 'secret':
      show('Ein Herz gefunden!', '<p>' + draw(letters) + '</p>')
      break
  }
}
export function selectRoom(id, focus, record = false) {
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === String(id)))
  const a = $('#actions')
  a.replaceChildren()
  const keys = record ? ['recordToggle', 'recordNext', 'music'] : rooms[id]?.actions || []
  for (const key of keys) {
    const control = button(a, title(key), () => action(key))
    if (key === 'recordToggle') control.id = key
  }
  if (id === 2) button(a, title('date'), () => action('date'))
  if (id === 5) button(a, 'Hauswirtschaft', () => focus(8))
  if (id === 8) button(a, 'Zum Flur', () => focus(5))
  a.scrollLeft = 0
}
let openShelf, startTour, backToMenu, ideaView
export function setup(view) {
  ideaView = view
  openShelf = view.openShelf
  startTour = view.startTour
  const nav = $('nav')
  const keys = ['home', 'living', 'bed', 'music', 'gaming', 'work', 'kitchen', 'bath', 'garden']
  const order = [-1, 1, 2, 3, 4, 5, 0, 6, 7]
  const labels = [
    'Übersicht',
    'Wohnen',
    'Schlafen',
    'Musik',
    'Gaming',
    'Flur',
    'Küche',
    'Bad',
    'Garten',
  ]
  order.forEach((id, i) => (button(nav, labels[i], () => view.focus(id), keys[i]).dataset.id = id))
  const tools = $('#tools')
  const sky = button(
    tools,
    'Wetter',
    () => {
      show('Himmel & Jahreszeit')
      function choice(label, opts, active, fn) {
        const row = document.createElement('label')
        row.className = 'row'
        row.textContent = label
        const select = document.createElement('select')
        opts.forEach((o) => select.add(new Option(o, o)))
        select.selectedIndex = active
        select.onchange = () => fn(select.selectedIndex)
        row.append(select)
        main.append(row)
      }
      choice('Tageszeit', ['Morgen', 'Tag', 'Abend', 'Nacht', 'Automatisch'], view.time, (i) => {
        view.time = i
        refreshSky()
      })
      choice('Wetter', ['Sonne', 'Regen', 'Schnee'], state.weather, (i) => {
        state.weather = i
        refreshSky()
      })
      choice('Jahreszeit', seasons, state.season, (i) => {
        season(i)
        view.season?.(i)
      })
      button(
        main,
        'Alle Lampen an / aus',
        () => {
          dialog.close()
          if (view.toggleLights) return view.toggleLights()
          const on = !lights.some((l) => l.on)
          lights.forEach((l) => (l.on = on))
        },
        'light',
      )
    },
    'sun',
  )
  function refreshSky() {
    sky.lastChild.textContent = state.weather
      ? ['', 'Regen', 'Schnee'][state.weather]
      : ['Morgen', 'Sonne', 'Abend', 'Nacht', 'Ortszeit'][view.time]
    sky
      .querySelector('path')
      .setAttribute(
        'd',
        state.weather
          ? 'M5 15a4 4 0 0 1 0-8A7 7 0 0 1 18 8a3.5 3.5 0 0 1 1 7M8 16l-1 3m6-3-1 4m6-4-1 3'
          : view.time === 3
          ? 'M20 16A9 9 0 0 1 8 4 9 9 0 1 0 20 16Z'
          : paths.sun,
      )
  }
  refreshSky()
  if (document.fullscreenEnabled)
    button(
      tools,
      'Vollbild',
      () =>
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement
              .requestFullscreen()
              .catch(() => toast('Vollbild ist nicht verfügbar.')),
      'full',
      false,
    )
  let returnAction
  backToMenu = button($('.title'), 'Zurück zum Menü', () => directory(returnAction), 'menu', false)
  $('.title').prepend(backToMenu)
  backToMenu.hidden = true
  function directory(restore) {
    returnAction = undefined
    let returnButton
    show(
      'Alle Funktionen',
      `
      <button class="walk">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 20 12 7 20Z"/></svg>
        <span><strong>Wohnungstour</strong>Vom Flur bis in den Garten · 1:32 Min.</span>
        <svg viewBox="0 0 220 70" class="skyline" aria-hidden="true">
          <circle cx="158" cy="27" r="21" fill="#edb77c" stroke="none"/>
          <path d="M2 62h215M49 61V29l33-22 33 22v32M40 35 82 7l42 28m-50 26V43h16v18M57 33h9v10h-9zm41 0h9v10h-9zM114 34h30l14 12h-43M153 46v15M24 61V38m0 12c-27 0 1-59 8-24q10 24-8 24Zm160 11V33m0 16c-30 0-3-54 7-30q16 30-7 30Z"/>
        </svg>
      </button>
      <div class="rooms"></div>
      <div class="settings"></div>
      <details><summary>Steuerung &amp; Hilfe</summary>
      <p>Tippe auf einen Raumnamen, um dorthin zu springen. In der Wohnung kannst du Türen, Lampen und Gegenstände direkt antippen.</p>
      <p>Ziehe zum Drehen. Verschiebe die Ansicht mit zwei Fingern oder der rechten Maustaste. Zoome mit zwei Fingern oder dem Mausrad.</p>
      <p>Pfeiltasten zum Verschieben, A und D zum Drehen, + und − zum Zoomen, 0 für die Übersicht. In der Tour pausiert die Leertaste. Mit Esc kehrst du zurück.</p></details>`,
    )
    backToMenu.hidden = true
    dialog.classList.add('directory')
    const go = (id) => {
      dialog.close()
      view.focus(id)
    }
    const launch = (key) => {
      returnAction = key
      if (['shelf', 'tour', 'bath'].includes(key)) dialog.close()
      action(key)
    }
    $('.walk').onclick = () => launch('tour')
    for (const [i, id] of order.entries()) {
      if (id === -1) continue
      const card = document.createElement('section')
      $('.rooms').append(card)
      button(card, labels[i], () => go(id), keys[i]).className = 'room-link'
      for (const key of rooms[id].actions) {
        if (id === 1 && rooms[4].actions.includes(key)) continue
        const entry = button(card, names[key], () => launch(key))
        if (key === restore) returnButton = entry
      }
      if (id === 1) button(card, 'Lagerfeuer', () => legacy('Lagerfeuer', 'lagerfeuer.html'))
      if (id === 5) button(card, 'Hauswirtschaft', () => go(8))
    }
    const settings = $('.settings')
    button(settings, 'Übersicht', () => go(-1), 'home')
    button(settings, 'Wetter & Licht', () => sky.click(), 'sun')
    button(settings, 'Grafik: ' + view.quality, (e) => {
      view.toggleQuality()
      const label = 'Grafik: ' + view.quality
      e.currentTarget.textContent = label
      e.currentTarget.title = label
      e.currentTarget.setAttribute('aria-label', label)
    })
    view.more?.(settings)
    settings.insertAdjacentHTML('beforeend', '<a href="klassisch.html">Klassische Website →</a>')
    returnButton?.focus()
  }
  view.addWorlds?.(tools)
  button(tools, 'Menü', () => directory(), 'menu')
  for (const [text, icon, fn] of [
    ['Näher', 'plus', () => view.zoom(1.25)],
    ['Weiter', 'minus', () => view.zoom(0.8)],
    ['Ansicht zurücksetzen', 'reset', () => view.focus(-1)],
  ])
    button($('#camera'), text, fn, icon, false)
  selectRoom(-1)
}

// Keep the gallery node and its object URLs alive while switching rooms.
// extras.js uses the original site's IndexedDB store for device-only photos.
let album
function gallery() {
  show('Unsere Erinnerungen')
  if (!album) {
    album = document.createElement('section')
    album.id = 'album'
    album.innerHTML =
      '<div class="gallery"></div><label for="photo-upload">Erinnerungen hinzufügen</label><input id="photo-upload" type="file" accept="image/*" multiple><div id="upload-status" role="status">Neue Fotos bleiben in diesem Browser.</div>'
    for (const i of [2, 4, 5]) {
      const img = new Image()
      img.alt = 'Gemeinsame Erinnerung'
      img.src = i + '.jpg'
      img.onclick = () => img.classList.toggle('large')
      album.firstChild.append(img)
    }
    main.append(album)
    const script = document.createElement('script')
    script.src = 'extras.js'
    document.body.append(script)
  }
  main.append(album)
}
