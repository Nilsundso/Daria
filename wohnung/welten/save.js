import { validAgenda } from './orders.js'
import { selectable, validChange } from './blocks.js'
// The photo database and legacy favourites have their own storage and are never exported.
export const worlds = {
  zuhause: ['Unser Zuhause', 'Knetmodus (Klassik)', 'Lesesessel, Plattenspieler und eure Sammlung'],
  traum: ['Traumleben', 'Leben und einrichten', 'Gestaltet eure Figuren und zieht zusammen ein'],
  block: [
    'Blockabenteuer',
    'Bauen an der Küste',
    'Erkundet die Insel und baut mit eigenen Steinen',
  ],
}
export const worldOptions = Object.entries(worlds).map(([id, [name, tag]]) =>
  id === 'zuhause' ? name + ' – ' + tag : name,
)
export const levels = ['Automatisch', 'Niedrig', 'Mittel', 'Hoch', 'Ultra']
export const traits = [
  'Romantisch',
  'Sportlich',
  'Kreativ',
  'Tierlieb',
  'Abenteuerlustig',
  'Gemütlich',
  'Verspielt',
  'Musikliebend',
  'Kochbegeistert',
  'Gaming-begeistert',
]
export const outfits = ['Alltag', 'Sport', 'Fest', 'Nacht', 'Winter']
export const prefix = 'daria.multiverse.v1.'
export function character(i) {
  return {
    name: ['Daria', 'Nils'][i],
    skin: '#d79165',
    hair: i ? '#5d392b' : '#432836',
    eyes: i ? '#42576b' : '#536542',
    style: i ? 0 : 1,
    face: 1,
    jaw: i ? 1.18 : 0.87,
    cheek: i ? 0.93 : 1.13,
    tilt: i ? 0.94 : 1.13,
    mouth: i ? 1.08 : 0.98,
    makeup: 0,
    eye: 1,
    brow: 1,
    nose: 1,
    lip: 1,
    ears: 1,
    freckles: !i,
    blush: !i,
    beard: 0,
    glasses: false,
    height: i ? 1.04 : 1,
    build: 1,
    shoulder: 1,
    legs: 1,
    muscle: 1,
    trait: i ? 7 : 3,
    outfit: 0,
    clothes: outfits.map((_, n) => ({
      cut: [0, 1, 2, 3, 4][n],
      print: i && !n ? 1 : 0,
      skirt: n === 2 && !i,
      pendant: n === 2,
      top: [i ? '#296a70' : '#ca5741', '#d49833', '#433666', '#93b3cc', '#626844'][n],
      pants: ['#384565', '#234b46', '#453366', '#aabbcc', '#714440'][n],
      shoe: '#fff1d2',
    })),
  }
}
function room() {
  return {
    quality: 0,
    sun: 1,
    weather: 0,
    season: -1,
    view: null,
    walls: 0,
    people: false,
    positions: [
      [0, 0, 3.55, 0],
      [-1, 0, 3.25, 0.4],
    ],
    furniture: [],
    layout: [],
    floor: 0,
    wallpaper: 0,
    changes: {},
    selected: 1,
    flight: false,
    bag: {},
    stash: {},
    signs: {},
    pets: {},
    lamps: true,
    doors: [],
    lighting: [],
    lampDesign: [],
  }
}
export function fresh() {
  return {
    version: 1,
    preferred: 'zuhause',
    last: 'zuhause',
    updated: 0,
    avatars: [character(0), character(1)],
    active: 0,
    needs: [Array(6).fill(85), Array(6).fill(85)],
    energy: true,
    autonomy: false,
    speed: 1,
    minutes: 570,
    bond: 0,
    bookmark: null,
    sound: [0.65, 0.12, 0.28, 0.16],
    worlds: {
      zuhause: room(),
      traum: { ...room(), people: true },
      block: { ...room(), people: true },
    },
  }
}
const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi
const list = (a, size) => Array.isArray(a) && a.length === size
const numbers = (a, size, max) =>
  list(a, size) && a.every((n) => Number.isFinite(n) && Math.abs(n) <= max)
const color = (c) => typeof c === 'string' && /^#[a-f0-9]{6}$/i.test(c)
const bool = (v) => typeof v === 'boolean'
const proportion = (n) => Number.isFinite(n) && n >= 0.65 && n <= 1.35
function validAvatar(c) {
  return (
    typeof c.name === 'string' &&
    c.name.trim().length &&
    c.name.length <= 24 &&
    [c.skin, c.hair, c.eyes].every(color) &&
    int(c.trait, 0, traits.length - 1) &&
    int(c.outfit, 0, 4) &&
    int(c.style, 0, 5) &&
    int(c.beard, 0, 2) &&
    [c.freckles, c.blush, c.glasses].every(bool) &&
    [
      'height',
      'build',
      'face',
      'eye',
      'brow',
      'nose',
      'lip',
      'ears',
      'shoulder',
      'legs',
      'muscle',
    ].every((k) => proportion(c[k])) &&
    // The original version 1 records predate the four face controls, make-up and prints.
    ['jaw', 'cheek', 'tilt', 'mouth'].every((k) => c[k] === undefined || proportion(c[k])) &&
    (c.makeup === undefined || int(c.makeup, 0, 3)) &&
    list(c.clothes, 5) &&
    c.clothes.every(
      (o) =>
        int(o.cut, 0, 4) &&
        (o.print === undefined || int(o.print, 0, 2)) &&
        bool(o.skirt) &&
        bool(o.pendant) &&
        [o.top, o.pants, o.shoe].every(color),
    )
  )
}
const dict = (x) => x && Object.getPrototypeOf(x) === Object.prototype
function validRoom(r) {
  return (
    int(r.quality, 0, 4) &&
    int(r.sun, 0, 4) &&
    int(r.weather, 0, 2) &&
    int(r.season, -1, 3) &&
    int(r.walls, 0, 3) &&
    int(r.floor, 0, 3) &&
    int(r.wallpaper, 0, 3) &&
    selectable(r.selected) &&
    (r.hotbar === undefined ||
      (list(r.hotbar, 8) &&
        new Set(r.hotbar).size === 8 &&
        r.hotbar.every(selectable) &&
        r.hotbar.includes(r.selected))) &&
    (r.third === undefined || bool(r.third)) &&
    (r.pitch === undefined || (Number.isFinite(r.pitch) && Math.abs(r.pitch) <= 1.51)) &&
    [r.people, r.lamps, r.flight].every(bool) &&
    (r.lampDesign === undefined ||
      (Array.isArray(r.lampDesign) &&
        r.lampDesign.length < 100 &&
        r.lampDesign.every(
          (d) =>
            d === null ||
            (color(d.tint) && Number.isFinite(d.level) && d.level >= 0 && d.level <= 2),
        ))) &&
    [r.doors, r.lighting].every((a) => Array.isArray(a) && a.length <= 100 && a.every(bool)) &&
    (r.view === null ||
      (numbers(r.view, 8, 4096) && int(r.view[0], -1, 8) && r.view[7] > 0.01 && r.view[7] <= 20)) &&
    list(r.positions, 2) &&
    r.positions.every((p) => numbers(p, 4, 4096)) &&
    (r.layout === undefined ||
      (Array.isArray(r.layout) &&
        r.layout.length <= 3 &&
        new Set(r.layout.map((f) => f.kind)).size === r.layout.length &&
        r.layout.every(
          (f) => int(f.kind, 12, 14) && numbers([f.x, f.z], 2, 20) && int(f.rot, 0, 3),
        ))) &&
    Array.isArray(r.furniture) &&
    r.furniture.length <= 100 &&
    r.furniture.every(
      (f) => int(f.kind, 0, 11) && numbers([f.x, f.z], 2, 20) && int(f.rot, 0, 3) && color(f.tint),
    ) &&
    dict(r.changes) &&
    Object.keys(r.changes).length <= 30000 &&
    Object.entries(r.changes).every(validChange) &&
    (r.stash === undefined ||
      (dict(r.stash) &&
        Object.entries(r.stash).every(
          ([k, v]) => String(+k) === k && selectable(+k) && int(v, 0, 9999),
        ))) &&
    (r.signs === undefined ||
      (dict(r.signs) &&
        Object.keys(r.signs).length <= 128 &&
        Object.entries(r.signs).every(
          ([k, v]) => r.changes[k] === 30 && typeof v === 'string' && v.length <= 64,
        ))) &&
    dict(r.bag) &&
    Object.entries(r.bag).every(([k, n]) => /^\d{1,2}$/.test(k) && int(n, 0, 9999)) &&
    dict(r.pets) &&
    Object.entries(r.pets).every(
      ([k, v]) => /^\d{1,2}$/.test(k) && typeof v === 'string' && v.length <= 24,
    )
  )
}
export function parse(raw) {
  const s = JSON.parse(raw)
  if (
    s?.version !== 1 ||
    typeof s.preferred !== 'string' ||
    typeof s.last !== 'string' ||
    !Object.hasOwn(worlds, s.preferred) ||
    !Object.hasOwn(worlds, s.last) ||
    !list(s.avatars, 2) ||
    !s.avatars.every(validAvatar) ||
    !int(s.active, 0, 1) ||
    !list(s.needs, 2) ||
    !s.needs.every((a) => numbers(a, 6, 100) && a.every((n) => n >= 0)) ||
    !bool(s.energy) ||
    !bool(s.autonomy) ||
    ![0, 1, 2, 4].includes(s.speed) ||
    !Number.isFinite(s.minutes) ||
    s.minutes < 0 ||
    s.minutes >= 1440 ||
    !int(s.bond, 0, 99999) ||
    (s.bookmark != null &&
      (!numbers(s.bookmark, 2, 86400) || !int(s.bookmark[0], 0, 5) || s.bookmark[1] < 0)) ||
    !numbers(s.sound, 4, 1) ||
    s.sound.some((n) => n < 0) ||
    !int(s.updated, 0, 9e15) ||
    !Object.keys(worlds).every((k) => validRoom(s.worlds[k]) && validAgenda(s.worlds[k], k))
  )
    throw Error('Unbekannter oder beschädigter Spielstand')
  return s
}
// Synchronous for pagehide. Preserve a previous valid copy and detect concurrent edits.
export function storage(getStore) {
  let original,
    broken = false
  const get = (key) => getStore().getItem(prefix + key)
  function load() {
    try {
      original = get('auto')
      if (original === null) return fresh()
      return parse(original)
    } catch {
      broken = true
      try {
        return parse(get('backup'))
      } catch {
        return fresh()
      }
    }
  }
  function save(data, slot = 'auto', explicit = false) {
    if (slot === 'auto' && !explicit && (broken || original !== get('auto')))
      throw Error('Speicherkonflikt. Bitte separat sichern.')
    if (slot === 'auto' && original && !broken && !explicit) {
      const last = JSON.parse(original)
      if (JSON.stringify({ ...data, updated: last.updated }) === original) return
    }
    const raw = JSON.stringify({ ...data, updated: Date.now() })
    parse(raw)
    if (slot === 'auto' && original && !broken && raw !== original)
      getStore().setItem(prefix + 'backup', original)
    getStore().setItem(prefix + slot, raw)
    if (slot === 'auto') {
      original = raw
      broken = false
    }
  }
  return {
    load,
    save,
    read: (slot) => parse(get(slot)),
    get problem() {
      return broken
    },
  }
}
export const disk = storage(() => localStorage)
export const game = disk.load()
export function resolveWorld(query, save) {
  const id = new URLSearchParams(query).get('welt')
  return Object.hasOwn(worlds, id) ? id : save.preferred
}
export const world = resolveWorld(globalThis.location?.search, game)
export const local = game.worlds[world]
