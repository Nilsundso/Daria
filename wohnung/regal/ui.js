import { games, systems } from './collection.js'

const icons = {
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  zoomIn: 'M5 12h14M12 5v14',
  zoomOut: 'M5 12h14',
  reset: 'M4 5v6h6M4 11a8 8 0 1 1 2 7',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01',
}
function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[name] + '"/></svg>'
}
const normalize = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f’']/g, '')
    .trim()

export function controls(api) {
  const panel = document.createElement('section')
  panel.id = 'shelf'
  panel.setAttribute('aria-label', 'Nintendo-Spieleregal')
  panel.hidden = true
  panel.innerHTML = `
    <div class="shelf-top">
      <button data-go="back"></button>
      <div class="shelf-search">
        <label>${icon('search')}<input type="search" aria-label="Spiel suchen" autocomplete="off" placeholder="Spiel suchen"></label>
        <div class="shelf-list" hidden></div>
      </div>
      <div class="shelf-title" aria-live="polite" hidden></div>
      <button data-go="help" aria-label="Bedienung" title="Bedienung">${icon('help')}<span>Bedienung</span></button>
    </div>
    <div class="shelf-footer">
      <div class="shelf-status" aria-live="polite"></div>
      <div class="shelf-bar">
        <div class="systems"></div>
        <div class="angles" hidden>
          <button data-go="front">Vorderseite</button>
          <button data-go="spine">Rücken</button>
          <button data-go="backside">Rückseite</button>
        </div>
        <div class="zoom">
          <button data-go="zoomOut" aria-label="Verkleinern">${icon('zoomOut')}</button>
          <button data-go="zoomIn" aria-label="Vergrößern">${icon('zoomIn')}</button>
          <button data-go="reset" aria-label="Ansicht zurücksetzen">${icon('reset')}</button>
        </div>
      </div>
    </div>
    <button data-go="left" aria-label="Vorheriges Spiel">${icon('left')}</button>
    <button data-go="right" aria-label="Nächstes Spiel">${icon('right')}</button>`
  document.body.append(panel)
  const find = (s) => panel.querySelector(s)
  const back = find('[data-go=back]'),
    input = find('input'),
    list = find('.shelf-list')
  const title = find('.shelf-title'),
    status = find('.shelf-status')
  let filter = '',
    results = games,
    detail = null,
    sources = {},
    highlighted = -1
  let previous
  function info() {
    if (detail) {
      const state = Object.values(sources)
      status.textContent = state.includes('error')
        ? 'Cover konnte nicht geladen werden'
        : state.includes('loading')
          ? 'Cover lädt …'
          : detail.note || ''
    } else {
      const g = games[highlighted]
      status.textContent = g
        ? g.platform + ' · ' + g.title
        : results.length === 0
          ? 'Keine Treffer'
          : results.length + (results.length === 1 ? ' Spiel' : ' Spiele') + ' · Hülle auswählen'
    }
  }
  function search(open = true) {
    const query = normalize(input.value)
    results = games.filter(
      (g) => (!filter || g.system === filter) && normalize(g.title).includes(query),
    )
    list.replaceChildren()
    for (const game of results) {
      const b = document.createElement('button')
      b.textContent = game.title
      const platform = document.createElement('span')
      platform.textContent = game.platform
      b.append(platform)
      // Keep the results open when a pointer press would blur the input.
      b.onmousedown = (e) => e.preventDefault()
      b.onclick = () => {
        list.hidden = true
        api.pick(game.index)
      }
      list.append(b)
    }
    if (!results.length) list.textContent = 'Kein Spiel gefunden'
    list.hidden = !open
    for (const b of panel.querySelectorAll('[data-system]'))
      b.setAttribute('aria-pressed', String(filter === b.dataset.system))
    highlighted = -1
    api.filter(results)
    info()
  }
  for (const key of ['', ...Object.keys(systems)]) {
    const b = document.createElement('button')
    b.dataset.system = key
    b.textContent = key ? systems[key][0].replace('Nintendo ', '') : 'Alle'
    b.setAttribute('aria-label', key ? systems[key][0] : 'Alle Spiele')
    b.onclick = () => {
      filter = key
      input.value = ''
      search(false)
    }
    find('.systems').append(b)
  }
  input.onfocus = () => search()
  input.oninput = () => search()
  input.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault()
      if (e.key === 'Enter') list.querySelector('button')?.click()
      else list.querySelector('button')?.focus()
    }
  }
  list.onkeydown = (e) => {
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      const next =
        e.key === 'ArrowDown' ? e.target.nextElementSibling : e.target.previousElementSibling
      ;(next || input).focus()
    }
  }
  find('.shelf-search').onfocusout = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) list.hidden = true
  }
  panel.onclick = (e) => {
    const op = e.target.closest('button')?.dataset.go
    if (op) api.command(op)
  }
  let swipe
  title.onpointerdown = (e) => {
    swipe = e.clientX
    title.setPointerCapture(e.pointerId)
  }
  title.onpointerup = (e) => {
    if (Math.abs(e.clientX - swipe) > 40) api.command(e.clientX > swipe ? 'left' : 'right')
  }
  function mode(game) {
    detail = game
    panel.classList.toggle('viewing', !!game)
    const label = game ? 'Zurück ins Regal' : 'Wohnung'
    back.innerHTML = icon('back') + '<span>' + label + '</span>'
    back.setAttribute('aria-label', label)
    title.hidden = find('.angles').hidden = !game
    find('.shelf-search').hidden = find('.systems').hidden = !!game
    list.hidden = true
    if (game) {
      sources = {}
      title.textContent = game.title
      const sub = document.createElement('span')
      sub.textContent = [
        game.platform,
        game.edition,
        game.rating,
        game.players && game.players + ' Spieler',
        game.language,
        game.index + 1 + '/' + games.length,
      ]
        .filter(Boolean)
        .join(' · ')
      title.append(sub)
    }
    if (
      !panel.hidden &&
      (!panel.contains(document.activeElement) || document.activeElement.closest('[hidden]'))
    )
      back.focus({ preventScroll: true })
    info()
  }
  return {
    panel,
    mode,
    open() {
      previous = document.activeElement
      filter = input.value = ''
      document.body.classList.add('at-shelf')
      panel.hidden = false
      mode(null)
      search(false)
      back.focus({ preventScroll: true })
    },
    close() {
      panel.hidden = true
      document.body.classList.remove('at-shelf')
      previous?.focus({ preventScroll: true })
    },
    cancelSearch() {
      if (list.hidden) return false
      list.hidden = true
      back.focus({ preventScroll: true })
      return true
    },
    searching() {
      return !list.hidden || input === document.activeElement
    },
    point(i) {
      if (i !== highlighted) {
        highlighted = i
        info()
      }
    },
    source(side, s) {
      sources[side] = s
      info()
    },
  }
}
