import * as T from 'three'
import { games, atlasPath } from './collection.js'

const loader = new T.TextureLoader()
const cache = new Map()
const cols = 15,
  rows = Math.ceil(games.length / cols)
export { cols, rows }
function texture(map) {
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

// The common case uses just one GPU upload and no intermediate canvas.
// Repack only when the owner adds a title, changes the order or supplies a new spine.
function shelfMap() {
  if (games.every((game, i) => game.textures.tile === i) && rows === 4)
    return texture(loader.load(atlasPath))
  const sheet = document.createElement('canvas')
  const w = 88,
    h = Math.min(1024, Math.floor(4096 / rows))
  sheet.width = cols * w
  sheet.height = rows * h
  const ctx = sheet.getContext('2d')
  const map = texture(new T.CanvasTexture(sheet))
  const sources = new Map()
  for (const {
    index,
    textures: { spine, tile },
  } of games) {
    if (!sources.has(spine)) sources.set(spine, new T.ImageLoader().loadAsync(spine))
    sources
      .get(spine)
      .then((image) => {
        const dest = [(index % cols) * w, Math.floor(index / cols) * h, w, h]
        if (tile == null) ctx.drawImage(image, ...dest)
        else
          ctx.drawImage(
            image,
            (tile % cols) * 88,
            Math.floor(tile / cols) * 1024,
            88,
            1024,
            ...dest,
          )
        map.needsUpdate = true
      })
      .catch(() => console.warn('Hüllenrücken fehlt', spine))
  }
  return map
}
export const spines = shelfMap()

// Limit the cache to three pairs. A late request may finish after a rapid
// change of selection, or after the original entry has already been evicted.
let current, assign
export function clearDetail() {
  current = assign = null
}
export function loadDetail(game, apply) {
  current = game
  assign = apply
  for (const side of ['front', 'back']) {
    const key = game.textures[side]
    const saved = cache.get(key)
    if (saved) {
      cache.delete(key)
      cache.set(key, saved)
      apply(side, saved)
      continue
    }
    const card = { map: null, source: 'loading' }
    cache.set(key, card)
    apply(side, card)
    while (cache.size > 6) {
      const oldest = cache.keys().next().value
      cache.get(oldest).map?.dispose()
      cache.delete(oldest)
    }
    loader.load(
      key,
      (map) => {
        if (cache.get(key) !== card) return map.dispose()
        card.map = texture(map)
        card.source = 'ready'
        if (current === game) assign(side, card)
      },
      undefined,
      () => {
        if (cache.get(key) !== card) return
        cache.delete(key)
        card.source = 'error'
        if (current === game) assign(side, card)
      },
    )
  }
}
