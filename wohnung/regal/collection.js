// Stable slug, title, source tile (or null for a separate spine.webp), optional details.
const entries = {
  'wii-u': [
    ['new-super-mario-bros-u', 'New Super Mario Bros. U', 0],
    ['mario-kart-8', 'Mario Kart 8', 1],
    ['skylanders-swap-force', 'Skylanders SWAP Force', 2],
    ['captain-toad', 'Captain Toad: Treasure Tracker', 3],
    ['nintendo-land', 'Nintendo Land', 4],
    ['super-mario-3d-world', 'Super Mario 3D World', 5],
    ['wii-party-u', 'Wii Party U', 6],
    ['skylanders-trap-team', 'Skylanders Trap Team', 7],
    ['hyrule-warriors', 'Hyrule Warriors', 8],
    ['pikmin-3', 'Pikmin 3', 9],
  ],
  wii: [
    ['new-super-mario-bros-wii', 'New Super Mario Bros. Wii', 10, { color: '#c51d26' }],
    ['mario-kart-wii', 'Mario Kart Wii', 11],
    ['wii-party', 'Wii Party', 12],
    ['donkey-kong-country-returns', 'Donkey Kong Country Returns', 13],
    [
      'mario-sonic-winter',
      'Mario & Sonic bei den Olympischen Winterspielen',
      14,
      { edition: 'Vancouver 2010' },
    ],
    ['wii-play', 'Wii Play', 15],
    ['wii-fit-plus', 'Wii Fit Plus', 16],
    ['mario-sonic', 'Mario & Sonic bei den Olympischen Spielen', 17, { edition: 'Beijing 2008' }],
    ['kirby', 'Kirby und das magische Garn', 18, { note: 'Oranger Preisaufkleber' }],
    ['mario-party-9', 'Mario Party 9', 19],
    ['monopoly-streets', 'Monopoly Streets', 20],
    ['phineas-und-ferb', 'Phineas und Ferb: Quer durch die 2. Dimension', 21],
    ['wii-sports', 'Wii Sports', 22],
  ],
  switch: [
    ['yoshis-crafted-world', "Yoshi's Crafted World", 23],
    ['mario-kart-8-deluxe', 'Mario Kart 8 Deluxe', 24],
    ['warioware', 'WarioWare: Get It Together!', 25],
    ['super-mario-bros-wonder', 'Super Mario Bros. Wonder', 26],
    ['new-super-mario-bros-u-deluxe', 'New Super Mario Bros. U Deluxe', 27],
    ['super-mario-3d-world-bowser-s-fury', "Super Mario 3D World + Bowser's Fury", 28],
    ['donkey-kong-country-tropical-freeze', 'Donkey Kong Country: Tropical Freeze', 29],
    ['hasbro-game-night', 'Hasbro Game Night', 30],
    ['51-worldwide-games', '51 Worldwide Games', 31],
    ['hyrule-warriors-zeit-der-verheerung', 'Hyrule Warriors: Zeit der Verheerung', 32],
    ['overcooked', 'Overcooked! All You Can Eat', 33],
    ['unravel-two', 'Unravel Two', 34],
    ['pikmin-4', 'Pikmin 4', 35],
    ['captain-toad', 'Captain Toad: Treasure Tracker', 36],
    ['super-mario-party', 'Super Mario Party', 37, { rating: 'USK 0' }],
    ['mario-party-superstars', 'Mario Party Superstars', 38, { rating: 'USK 6', players: '1–4' }],
    [
      'lego-harry-potter',
      'LEGO Harry Potter Collection',
      39,
      { language: 'Englisch', rating: 'PEGI 7', players: '1–2' },
    ],
    [
      'hyrule-warriors-definitive',
      'Hyrule Warriors: Definitive Edition',
      40,
      { rating: 'USK 12', players: '1–2' },
    ],
    [
      'super-smash-bros-ultimate',
      'Super Smash Bros. Ultimate',
      41,
      { rating: 'USK 12', players: '1–8' },
    ],
    [
      'super-monkey-ball',
      'Super Monkey Ball Banana Mania – Launch Edition',
      42,
      { rating: 'USK 6', players: '1–4' },
    ],
    ['just-dance-2021', 'Just Dance 2021', 43, { rating: 'USK 0', players: '1–6' }],
    [
      'lets-sing-2019',
      'Let’s Sing 2019 mit deutschen Hits',
      44,
      { rating: 'USK 0', players: '1–4' },
    ],
    ['just-dance-2020', 'Just Dance 2020', 45, { rating: 'USK 0', players: '1–6' }],
    ['just-dance-2022', 'Just Dance 2022', 46],
    ['mario-sonic-tokyo', 'Mario & Sonic bei den Olympischen Spielen Tokyo 2020', 47],
    ['lets-sing-2020', 'Let’s Sing 2020 mit deutschen Hits', 48],
    [
      'lets-sing-2021',
      'Let’s Sing 2021 mit deutschen Hits',
      49,
      { rating: 'USK 6', players: '1–4' },
    ],
    ['sonic-mania-plus', 'Sonic Mania Plus', 50, { rating: 'USK 6', players: '1–4' }],
    [
      'puyo-puyo-tetris-2',
      'Puyo Puyo Tetris 2',
      51,
      { rating: 'PEGI 3', language: 'Italienisch', players: '1–4' },
    ],
    ['mario-vs-donkey-kong', 'Mario vs. Donkey Kong', 52, { players: '1–2' }],
  ],
  'switch-2': [
    [
      'split-fiction',
      'Split Fiction',
      53,
      { rating: 'USK 12', players: '2', note: 'Nur Downloadcode' },
    ],
    [
      'kirby-und-das-vergessene-land-switch-2-edition',
      'Kirby und das vergessene Land – Nintendo Switch 2 Edition + Die Sternensplitter-Welt',
      54,
      { rating: 'USK 6', players: '1–2' },
    ],
    [
      'super-mario-party-jamboree',
      'Super Mario Party Jamboree – Nintendo Switch 2 Edition + Jamboree TV',
      55,
      { rating: 'USK 6', players: '1–4' },
    ],
    ['mario-kart-world', 'Mario Kart World', 56, { rating: 'USK 0', players: '1–4' }],
    ['orbitals', 'Orbitals', 57, { rating: 'USK 12', players: '2' }],
  ],
}

export const systems = {
  'wii-u': ['Wii U', '#13a8de', 135, 190, 14],
  wii: ['Wii', '#faf8f3', 135, 190, 14],
  switch: ['Nintendo Switch', '#e3e1d9', 105, 170, 11],
  'switch-2': ['Nintendo Switch 2', '#e52412', 105, 170, 11],
}
export const atlasPath = 'assets/games/spines.webp'
export const games = Object.entries(entries).flatMap(([system, list]) =>
  list.map(([slug, title, tile, info = {}]) => {
    const [platform, color, width, height, thickness] = systems[system]
    const id = system + '/' + slug
    const base = 'assets/games/' + id + '/'
    return {
      id,
      title,
      system,
      platform,
      color,
      width,
      height,
      thickness,
      ...info,
      textures: {
        front: base + 'front.webp',
        back: base + 'back.webp',
        spine: tile == null ? base + 'spine.webp' : atlasPath,
        tile,
      },
    }
  }),
)

// Fit the entire row into the 1.211-unit opening without changing case proportions.
const total = games.reduce((sum, g) => sum + g.thickness + 1, 0)
export const unit = Math.min(0.00155, 1.183 / total)
export const width = total * unit
let edge = -width / 2
games.forEach((g, i) => {
  g.index = i
  g.home = {
    shelf: 'library',
    position: [
      edge + ((g.thickness + 1) * unit) / 2,
      (g.height * unit) / 2,
      -(g.width / 2 + 3 * Math.sin(i * 42)) * unit,
    ],
    rotation: [0, Math.PI / 2, 0.0018 * Math.cos(i * 31.7), 'ZXY'],
    scale: [1, 1, 1],
  }
  edge += (g.thickness + 1) * unit
})
