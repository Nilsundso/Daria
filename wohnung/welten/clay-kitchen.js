import * as T from 'three'
import { ball, box, canvas, cyl, group, moving, random, ring, rod, shadow,
  gold, honey, ink, ivory, milk, oak, pine, rose, rust, sage, walnut } from '../model.js'
import { heart, plant } from '../decor.js'

const { PI, sin, cos } = Math
const mint = 0x7cb1a1, jade = 0x49847b, butter = 0xffcf71, tomato = 0xc24632
const porcelain = 0xffefd0, cocoa = 0x56372e, brass = 0xcc8544
const top = 1.089 // Shared with the animation and tray paths.
const sides = [-1, 1]

function thread(parent, points, radius, color, closed = false) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)), closed)
  const geo = new T.TubeGeometry(curve, Math.max(12, points.length * 2), radius, 6, closed)
  const shape = new T.Mesh(geo, new T.MeshStandardMaterial({ color }))
  parent.add(shape)
  return shape
}

// A continuous inner and outer profile with an uneven lip. Vary the rim
// and the painted piping together, leaving the foot of the vessel level.
function pottery(parent, x, y, z, radius, h, color, edge, base = .72) {
  const g = group(parent, x, y, z)
  const profile = [
    [0, 0], [base - .08, 0], [base, .07], [.92, .36], [.98, .74],
    [1, .95], [.97, 1], [.89, .97], [.87, .7], [.79, .37], [base - .1, .17], [0, .17],
  ]
  const path = profile.map(([r, v]) => new T.Vector2(radius * r, h * v))
  const geo = new T.LatheGeometry(path, 24)
  const points = geo.attributes.position
  const lip = []
  for (let i = 0; i <= 24; i++) {
    const a = i * PI / 12
    const wave = .036 * sin(3 * a + x) + .015 * cos(5 * a + z)
    for (let j = 0; j < profile.length; j++) {
      const [r, v] = profile[j]
      const w = radius * r * (1 + v * wave * .63)
      const p = [sin(a) * w, h * v * (1 + wave * v), cos(a) * w]
      points.setXYZ(i * profile.length + j, ...p)
      if (j === 6 && i < 24) lip.push(p)
    }
  }
  geo.computeVertexNormals()
  g.add(new T.Mesh(geo, new T.MeshStandardMaterial({ color })))
  thread(g, lip, radius * .059, edge, true)
  return g
}

function pull(p, x, y, z, span, vertical = false, color = honey, size = .024) {
  const grip = group(p, x, y, z)
  if (vertical) grip.rotation.z = PI / 2
  const a = span * .5, d = .053
  for (const s of sides) ball(grip, s * a, 0, .003, size * 1.45, size * 1.45, size, brass)
  thread(grip, [[-a,0,0],[-a,0,d*.67],[-a+.035,0,d],[a-.035,0,d],[a,0,d*.67],[a,0,0]], size, color)
}

function worktop() {
  const grain = canvas((c, n) => {
    c.fillStyle = '#dba475'
    c.fillRect(0, 0, n, n)
    for (let i = 0; i < 32; i++) {
      c.beginPath()
      for (let x = 0; x <= n; x += 2)
        c.lineTo(x, 8*i + 3*sin(x*.023 + i*.62) + .8*cos(x*.055 + i*.31))
      c.strokeStyle = i % 2 ? '#feddaf52' : '#9a52381e'
      c.lineWidth = 1 + i % 3
      c.stroke()
    }
  })
  return new T.MeshStandardMaterial({ map: grain, roughness: .94, bumpMap: grain, bumpScale: .0015 })
}

function cabinets(p, w, oven, wood) {
  box(p, 0, 1.032, 0, w + .001, .114, .947, wood, .032)
  if (oven) {
    box(p, 0, .082, 0, w, .098, .892, jade, .018)
    for (const s of sides)
      box(p, s * (w / 2 - .022), .54, 0, .044, .85, .892, ivory, .013)
    return
  }
  box(p, 0, .091, 0, w - .02, .153, .792, pine, .021)
  box(p, 0, .54, 0, w, .865, .886, ivory, .042)
  box(p, 0, .443, .445, w - .04, .574, .07, milk, .032)
  box(p, 0, .851, .443, w - .04, .192, .077, 0xb5c9ab, .035)
  pull(p, 0, .853, .48, .29 * w, false, cocoa, .021)
  ball(p, w*.34, .625, .497, .038, .038, .038, brass)
}

function face(p, x, y, cow) {
  const color = cow ? milk : 0x9c81ac
  const head = group(p, x, y, .628, 0, cow ? 'cow' : 'hippo')
  head.rotation.z = cow ? -.12 : .12
  ball(head, 0, 0, 0, .154, .143, .05, color)
  if (cow) ball(head, -.059, .054, .031, .07, .073, .021, cocoa)
  ball(head, 0, -.053, .053, .124, .071, .035, cow ? 0xf6a284 : 0xc2a5c9)
  for (const s of sides) {
    const ear = group(head, s*.127, .099, .002)
    ear.rotation.z = -s * (cow ? 1 : .53)
    ball(ear, 0, .018, 0, .043, .066, .028, cow ? cocoa : color)
    ball(ear, 0, .025, .02, .022, .042, .013, rose)
    if (cow) ball(head, .074*s, .132, 0, .023, .048, .022, butter).rotation.z = -s * .5
    else box(head, s*.06, -.118, .061, .031, .039, .017, milk, .007)
    ball(head, .064*s, .035, .053, .021, .025, .012, ink)
    ball(head, .064*s-.006, .043, .064, .006, .006, .003, milk)
    ball(head, .046*s, -.05, .085, .011, .016, .006, cocoa)
  }
}

function calendar(door) {
  const note = group(door, -.187, 2.013, .614, 0, 'anniversary')
  note.rotation.z = -.095
  box(note, 0, 0, .004, .45, .482, .036, porcelain, .017)
  const paper = canvas((c, n) => {
    c.fillStyle = '#ffefce'
    c.fillRect(0, 0, n, n)
    c.fillStyle = '#bf4938'
    c.fillRect(0, 0, n, 66)
    c.fillStyle = '#fff6db'
    c.textAlign = 'center'
    c.font = 'bold 42px sans-serif'
    c.fillText('AUG', 128, 52)
    c.fillStyle = '#375848'
    c.font = 'bold 145px serif'
    c.fillText('18', 128, 212)
  })
  const front = new T.Mesh(new T.PlaneGeometry(.428, .46),
    new T.MeshStandardMaterial({ map: paper, roughness: 1 }))
  front.position.z = .023
  note.add(front)
  for (const s of sides) ball(note, s*.164, .212, .032, .027, .027, .019, butter)
}

function fridge(p, door) {
  box(p, 0, .385, .531, 1.076, .701, .146, mint, .064)
  box(door, 0, 1.56, .531, 1.076, 1.592, .146, mint, .064)
  // The straight part of the grip crosses the exact animated hand target.
  pull(door, .445, 1.495, .604, .571, true, porcelain, .031)
  pull(p, 0, .595, .604, .523, false, porcelain, .031)
  calendar(door)
  face(door, .222, 2.044, true)
  face(door, -.209, 1.434, false)
  heart(door, .224, 1.184, .656, .134)
  // Reuse the old fridge's 18 seed triples so rooms built later stay identical.
  for (let i = 0; i < 18; i++) {
    const t = (i + random()*.32) * PI / 9
    const scale = .012 + .011 * random()
    ball(door, .14*cos(t)+.186, 1.623+.122*sin(t), .61, scale, scale*1.35, .013,
      i % 2 ? butter : milk).rotation.z = t+random()*.23
  }
  ball(door, .186, 1.623, .614, .083, .081, .023, gold)
  box(p, 0, 2.663, 0, .972, .52, .755, jade, .08)
  box(p, -.094, 2.653, .38, .675, .364, .045, cocoa, .022)
  box(p, -.094, 2.653, .405, .593, .288, .017, ink, .008)
  for (const y of [2.568, 2.746]) {
    ball(p, .345, y, .388, .062, .062, .043, porcelain)
    box(p, .345, y+.024, .427, .012, .04, .012, cocoa)
  }
}

// A small, open cookbook on a slanted stand. The two leaves, marker and
// miniature pancake illustration share a single hit target.
function cookbook(p) {
  const base = group(p, 5.707, top, 6.471, -1.55, 'cookbook')
  shadow(base, 0, 0, .98, .73, .004)
  box(base, 0, .035, 0, .624, .07, .346, walnut, .027)
  for (const s of sides) rod(base, [s*.192,.043,-.119], [s*.192,.353,-.084], .024, oak)
  const book = group(base, 0, .277, 0)
  book.rotation.x = -.663
  box(book, 0, 0, -.031, .745, .51, .074, rust, .031)
  for (const s of sides) {
    const leaf = group(book, s*.174, 0, .012, s*.088)
    box(leaf, 0, 0, 0, .352, .476, .077, ivory, .027)
    box(leaf, 0, .003, .035, .343, .467, .037, porcelain, .017)
    if (s === -1) {
      // The stack matches the Bananen-Pancakes in the existing recipe list.
      ball(leaf, 0, -.054, .053, .137, .061, .016, jade)
      for (let i = 0; i < 3; i++)
        ball(leaf, 0, -.035+.031*i, .066, .109, .032, .017, i % 2 ? oak : gold)
      for (let i = -1; i < 2; i++)
        ball(leaf, i*.048, .057+.009*cos(i*3), .071, .024, .024, .017, i ? tomato : ink)
      for (const t of sides) ball(leaf, .014*t, .091, .065, .011, .026, .009, sage).rotation.z = -t*.8
      box(leaf, 0, -.157, .054, .144, .012, .007, rust, .003)
    } else {
      box(leaf, -.045, .141, .054, .139, .021, .009, jade, .004)
      for (let i = 0; i < 5; i++) {
        const w = .134 + .029 * (i % 3)
        ball(leaf, -.109, .071-.055*i, .054, .011, .011, .005, rust)
        box(leaf, w/2-.078, .071-.055*i, .054, w, .011, .007, honey, .003)
      }
    }
  }
  box(book, .092, -.258, .044, .049, .126, .012, tomato, .005)
  for (const s of sides) ball(base, s*.217, .119, .188, .052, .047, .027, butter)
}

export function stovePot(p) {
  const g = moving(group(p, 5.674, 1.132, 5.349, -PI/2, 'cooking'))
  g.name = 'Knettopf'
  pottery(g, 0, 0, 0, .298, .279, tomato, porcelain, .75)
  for (const s of sides) {
    thread(g, [[s*.258,.207,-.082],[s*.36,.228,-.109],[s*.402,.235,0],
      [s*.36,.228,.109],[s*.258,.207,.082]], .031, rust)
  }
  for (let i = 0; i < 14; i++)
    ball(g, .279*sin(i*PI/7), .146, .279*cos(i*PI/7), .024, .024, .024, butter)
  cyl(g, 0, .201, 0, .252, .041, 0xeb812c, .259, 32)
  const swirl = Array.from({length: 24}, (_, i) => {
    const a = i*.436
    return [(.022 + .007*i)*sin(a), .222, (.022+.007*i)*cos(a)]
  })
  thread(g, swirl, .009, milk)
  for (let i = 0; i < 3; i++) {
    const a = 2*PI*i/3
    ball(g, sin(a)*.045, .243, cos(a)*.045, .031, .014, .062, i ? 0x739743 : pine)
      .rotation.set(.22, a, .09)
  }
  for (let i = 0; i < 6; i++)
    ball(g, .203*cos(i*1.1), .222, .203*sin(i*1.1), .013, .008, .015, tomato)
  return g
}

function tools(p) {
  const rack = group(p, 5.946, top, 4.368, -PI/2, 'cooking')
  shadow(rack, 0, 0, .49, .49, .003)
  pottery(rack, 0, 0, 0, .137, .283, 0xe7a344, porcelain, .82)
  for (const s of [-1, 0, 1]) {
    const spoon = group(rack, .037*s, .076, .034*cos(4*s))
    spoon.rotation.z = -.32*s
    cyl(spoon, 0, .231, 0, .017, .438, s ? walnut : oak, .018, 12)
    if (s === 1) {
      box(spoon, 0, .477, 0, .123, .176, .036, jade, .017)
      for (let j = -1; j <= 1; j++) box(spoon, j*.03, .488, .02, .014, .091, .006, pine, .003)
    } else ball(spoon, 0, s ? .486 : .528, 0, .069, .11, .035, s ? oak : honey)
  }
  const board = group(p, 5.71, top, 3.968, -1.32, 'cooking')
  box(board, 0, .021, 0, .485, .043, .476, walnut, .02)
  box(board, 0, .043, 0, .49, .022, .474, 0xb77648, .01)
  for (const [x, z] of [[-.092, .098],[-.098,-.091],[.088, .048]]) {
    const fruit = group(board,x,.127,z, 4*z)
    ball(fruit, 0, 0, 0, .096, .087, .094, z < 0 ? 0xe26037 : tomato)
    for (let i = 0; i < 4; i++) {
      const a = i * PI/2
      ball(fruit, .026*cos(a), .082, .026*sin(a), .038, .01, .014, pine).rotation.y = -a
    }
    rod(fruit, [0,.084,0], [.016,.124,0], .01, sage)
  }
}

function upper(p) {
  // Leave the entire hob visible from overhead. The old right cupboard
  // extended over its back two cooking zones.
  for (const i of sides) {
    const g = group(p, 5.956, 0, 4.143 + i*.323, -PI/2)
    box(g, 0, 2.361, 0, .646, 1.06, .48, jade, .052)
    box(g, 0, 2.366, .235, .622, 1.005, .102, 0xa2c2a9, .049)
    box(g, 0, 2.381, .288, .507, .84, .044, mint, .021)
    pull(g, -i*.215, 2.154, .309, .216, true, porcelain, .024)
    box(g, 0, 1.839, .018, .646, .074, .546, oak, .023)
  }
  for (let i = 0; i < 2; i++) box(p, 5.984, 1.777+i*.644, 3.177, .483, .064, .72, oak, .021)
  plant(p, 5.963, 3.143, .371, 1.809, rust)
  for (let i = 0; i < 2; i++) {
    const cup = pottery(p, 5.968, 2.454, 3.022+i*.305, .12, .198, i ? butter : rust, milk)
    ring(cup, 0, .119, .123, .052, .018, i ? butter : rust).rotation.set(0, PI/2, 0)
  }
  const shelf = group(p, 6.01, 2.158, 5.675, -PI/2)
  box(shelf, 0, 0, 0, 1.83, .088, .389, oak, .033)
  for (const s of sides) box(shelf, s*.704, -.109, -.093, .074, .189, .157, walnut, .022)
  for (let i = 0; i < 3; i++) {
    const h = .231+.064*i, x = -.658+i*.297
    cyl(shelf, x, .044+h/2, .008, .115, h, [butter, porcelain, rust][i], .125)
    cyl(shelf, x, .055+h, .008, .135, .046, walnut, .115)
    ball(shelf, x, .092+h, .008, .038, .027, .038, honey)
    box(shelf, x, .043+h/2, .129, .129, .072, .013, i === 1 ? mint : porcelain, .006)
  }
  for (let i = 0; i < 3; i++)
    pottery(shelf, .448, .046+.066*i, 0, .216, .117, [jade,rust,butter][i], porcelain, .58)
  tools(p)
  cookbook(p)
}

function sink(p) {
  const sink = group(p, 4.094, top, 7.164)
  box(sink, 0, .026, 0, 1.17, .058, .705, porcelain, .026)
  box(sink, 0, .054, 0, 1.008, .016, .562, sage, .008)
  box(sink, 0, .065, 0, .94, .012, .491, mint, .006)
  cyl(sink, 0, .072, .069, .074, .008, pine)
  ring(sink, 0, .076, .069, .064, .009, brass)
  thread(sink, [[.317,.026,.354],[.317,.336,.354],[.278,.499,.325],
    [.134,.564,.224],[.011,.499,.122],[-.016,.402,.102]], .033, brass)
  cyl(sink, .317, .078, .354, .067, .144, brass, .06)
  cyl(sink, -.016, .399, .102, .046, .069, cocoa, .04)
  rod(sink, [.317,.116,.354],[.472,.18,.346], .018, brass)
  ball(sink, .48, .182, .346, .041, .033, .035, porcelain)
  for (let i = 0; i < 3; i++)
    pottery(p, 3.158, top+.047*i, 7.15, .252, .073, [jade, porcelain, rust][i], milk, .7)
  const basil = pottery(p, 5.129, top, 7.304, .183, .265, rust, butter)
  cyl(basil, 0, .219, 0, .154, .021, walnut)
  for (let i = 0; i < 11; i++) {
    const a = i*2.4, r = .083+.079*sin(i*1.1), y = .382+.13*cos(i*2)
    const x = r*cos(a), z = r*sin(a)
    rod(basil, [0,.222,0], [x, y, z], .009, pine)
    ball(basil, x, y, z, .093, .032, .141, [pine, 0x7fa349, sage][i%3])
      .rotation.set(-.4+.24*sin(i), a, .31)
  }
}

export function clayTiles(g, axis, line, from, to) {
  // The cutaway wall owns the tilework, so the other side stays open.
  const rear = axis === 'z' && line === 2.7 && from === 2
  if (!rear && !(axis === 'x' && line === 6.3 && from === 0 && to === 7.8)) return
  const side = rear ? 1 : -1
  const count = rear ? 10 : 14
  const tiles = group(g, rear ? .595 : -1.118, 1.093, side*.101, rear ? 0 : PI)
  box(tiles, 0, .389, 0, count*.292, .79, .023, 0xcfac87)
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < 3; j++) {
      const x = (i - (count-1)*.5)*.292, y = .13+j*.263
      const color = [0xffeac5, 0xf6d9b6, 0xfff0d7, 0xffe5c4][(i+j*3)%4]
      box(tiles, x, y, .018, .286, .257, .037, color, .018)
      if (j === 1 && i%3 === 1) {
        for (let k = 0; k < 5; k++) {
          const a = k*2*PI/5
          ball(tiles, x+.058*sin(a), y+.058*cos(a), .039, .026, .041, .011, i%2 ? mint : rose)
            .rotation.z = -a
        }
        ball(tiles, x, y, .046, .031, .031, .015, gold)
      }
    }
  }
}

export function clayKitchen() {
  const wood = worktop()
  return { base: (p, w, oven) => cabinets(p, w, oven, wood), fridge, upper, sink }
}
