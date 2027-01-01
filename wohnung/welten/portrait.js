// A small hand-drawn likeness of each editor draft. Canvas paths keep the
// portrait independent of the scene camera, hats, lighting and WebGL budget.
const tau = Math.PI * 2
export function portrait(canvas, person, mini = false) {
  canvas.width = canvas.height = 112
  const p = canvas.getContext('2d')
  const { hair, skin, eyes, style, face } = person
  const suit = person.clothes[person.outfit]
  const ink = '#292331',
    shadow = '#67253738',
    glow = '#fff5dc44'
  function ellipse(x, y, rx, ry, color, angle = 0) {
    p.beginPath()
    p.ellipse(x, y, rx, ry, angle, 0, tau)
    p.fillStyle = color
    p.fill()
  }
  function shape(color, points) {
    p.beginPath()
    p.moveTo(...points[0])
    for (const segment of points.slice(1)) {
      if (segment.length === 2) p.lineTo(...segment)
      else p.bezierCurveTo(...segment)
    }
    p.fillStyle = color
    p.fill()
  }
  function curve(color, width, x, y, ...coords) {
    p.beginPath()
    p.moveTo(x, y)
    p.bezierCurveTo(...coords)
    p.strokeStyle = color
    p.lineWidth = width
    p.lineCap = 'round'
    p.stroke()
  }
  p.translate(56, 56)
  ellipse(0, 0, 56, 56, mini ? '#ffdfaa' : '#d7e8d9')
  p.clip()
  p.scale(0.9 + 0.1 * face, 1)
  const long = [1, 2, 4].includes(style)
  if (long) {
    const base = style === 2 ? 24 : 46
    shape(hair, [
      [-38, base],
      [-40, -15, -38, -43, 0, -43],
      [38, -42, 40, -15, 38, base],
      [22, base + 11, -26, base + 10, -38, base],
    ])
    ellipse(0, base - 6, 32, 14, '#110e1944')
  }
  if (style === 3) {
    ellipse(6, -40, 21, 17, hair)
    curve(glow, 3, -4, -48, 2, -51, 9, -51, 14, -49)
  }
  if (style === 4)
    for (const side of [-1, 1]) {
      ellipse(side * 32, -26, 15, 16, hair)
      ellipse(side * 34, -35, 7, 3, glow)
    }
  ellipse(0, 58, 43 * person.shoulder, 29, suit.top)
  ellipse(0, 33, 16, 8, '#2c162d55')
  if (suit.cut === 4) ellipse(0, 36, 26, 11, '#ebac60')
  ellipse(0, 29, 11, 10, skin)
  ellipse(0, 26, 11, 9, shadow)
  p.scale(face ** 0.45, mini ? 1.06 : 1)
  ellipse(0, -11, 35, 34, hair)
  for (const s of [-1, 1]) {
    ellipse(s * 29, 3, 7, 10 * person.ears, skin)
    ellipse(s * 30, 4, 4, 6 * person.ears, shadow)
    if (suit.pendant) ellipse(s * 31, 12, 3, 4, '#ffca65')
  }
  const jaw = mini ? 0 : 18 * ((person.jaw ?? 1) - 1)
  const cheek = mini ? 0 : 12 * ((person.cheek ?? 1) - 1)
  shape(skin, [
    [-30, -12],
    [-30, -29, -14, -32, 0, -32],
    [22, -32, 32, -21, 30, -5],
    [29 + cheek, 11, 25 + jaw, 24, 7, 30],
    [2, 32, -3, 32, -9, 29],
    [-25 - jaw, 22, -30 - cheek, 10, -30, -12],
  ])
  if (person.beard === 2)
    shape(hair, [
      [-28, 5],
      [-13, 26, 12, 26, 27, 6],
      [24, 39, -24, 42, -28, 5],
    ])
  for (const s of [-1, 1]) {
    p.save()
    p.scale(s, 1)
    const h = person.eye
    curve(hair, 3.8 * person.brow, 7, -9, 11, -12, 16, -12, 21, -9)
    const tilt = mini ? 0 : ((person.tilt ?? 1) - 1) * 0.95
    ellipse(13, 1, 7, 5.6 * h, '#fff9e9', -tilt)
    ellipse(12, 1, 4.9, 5.6 * h, eyes)
    ellipse(11.9, 1, 3.2, 4 * h, ink)
    ellipse(12.8 - 0.9 * s, -1, 1.45, 1.45, '#ffffff')
    curve(ink, 1.7, 6, 0, 8, -5 * h, 16, -6 * h, 20, -1 - 7 * tilt)
    if (person.blush) ellipse(20, 10, 6, 3, '#ec756688')
    if (person.freckles)
      for (let j = 0; j < 3; j++) ellipse(11 + j * 4, 9 + (j % 2) * 2, 1.08, 1.08, '#823833b0')
    if (person.glasses) {
      p.strokeStyle = ink
      p.lineWidth = 2.6
      p.beginPath()
      p.ellipse(14, 1, 11, 9, 0, 0, tau)
      p.stroke()
      p.fillStyle = ink
      p.fillRect(25, -2, 6, 3)
      p.fillRect(0, -1, 4, 2.4)
    }
    p.restore()
  }
  ellipse(0, 10, 3.5 * person.nose, 2.3, shadow)
  if (person.beard > 0) for (const s of [-1, 1]) ellipse(s * 5, 14, 7, 2.8, hair, s * 0.15)
  const width = mini ? 7 : 7 * (person.mouth ?? 1)
  const inkLip = ['#843841', '#b04260', '#da4b37', '#902547'][mini ? 0 : person.makeup ?? 0]
  curve(inkLip, 2.8 * person.lip, -width, 17, -4, 21, 4, 21, width, 17)
  if (style === 5) {
    for (let i = -4; i <= 4; i++) ellipse(i * 8, -29 + 0.98 * i * i, 9, 10, hair)
    for (let i = -3; i <= 3; i++) ellipse(i * 8, -37 + 1.12 * i * i, 4, 2, glow)
  } else {
    shape(hair, [
      [-32, 3],
      [-38, -24, -27, -41, 0, -41],
      [26, -42, 37, -25, 31, 3],
      [25, 0, 25, -20, 17, -26],
      [4, -17, -22, -13, -25, -14],
      [-27, -8, -27, -2, -32, 3],
    ])
    curve(glow, 3, -23, -25, -13, -26, -6, -29, 0, -34)
  }
}
