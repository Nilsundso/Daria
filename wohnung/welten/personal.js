import { button, dialog, main, show, title } from '../interface.js'

// Object choices use the same media, games and gallery as the room directory.
// Single-purpose objects (including the calendar and the shelf) stay one tap away.
const choices = {
  sofa: ['Sofa', 'tv', 'movie', 'camp', 'album', 'date'],
  tv: ['Fernseher', 'tv', 'movie', 'camp'],
  bed: ['Bett', 'album', 'anniversary', 'date'],
  music: ['Plattenspieler', 'music', 'spotify', 'recordToggle', 'recordNext'],
  nook: ['Lesesessel', 'music', 'spotify', 'album'],
  fridge: ['Kühlschrank', 'cooking', 'date'],
  cooking: ['Herd', 'cooking', 'date'],
  supper: ['Esstisch', 'cooking', 'date'],
  date: ['Ideen für uns', 'date', 'cooking'],
  games: ['Spieletisch', 'shelf', 'boards', 'games'],
  pages: ['Unser Buch', 'shelf', 'boards', 'games', 'anniversary'],
  cow: ['Kühe', 'cow', 'quiz'],
  hippo: ['Nilpferde', 'hippo', 'quiz'],
}
const icons = {
  tv: 'film', movie: 'light', camp: 'flame', album: 'photo', anniversary: 'heart',
  date: 'heart', cooking: 'kitchen', music: 'music', spotify: 'playlist',
  recordToggle: 'record', recordNext: 'next', shelf: 'shelf', boards: 'dice',
  games: 'gaming', cow: 'photo', hippo: 'photo', quiz: 'quiz',
}

export function personalMenu(ctx, id, point, more, extraLabel = 'Mit Figuren') {
  if (!Object.hasOwn(choices, id)) return false
  const [name, ...keys] = choices[id]
  show(name)
  main.dataset.panel = 'personal'
  dialog.style.setProperty('--object-x', (point?.clientX ?? innerWidth / 2) + 'px')
  dialog.style.setProperty('--object-y', (point?.clientY ?? innerHeight / 2) + 'px')
  for (const key of keys) {
    const label = key === 'music' ? 'Lieder wählen' : title(key)
    const b = button(main, label, () => ctx.launch(key), icons[key])
    b.dataset.action = key
  }
  if (more) button(main, extraLabel, more, 'people').dataset.action = 'more'
  main.dataset.count = main.children.length
  main.querySelector('button').focus({ preventScroll: true })
  return true
}
