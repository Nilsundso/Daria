// Abend am See · the same time always produces the same frame after a world switch.
// All lengths in the drawing use a 640 × 360 view box.
const { sin, cos, PI } = Math
const tau = 2 * PI
export function ease(t, from, to) {
  const u = Math.max(0, Math.min(1, (t - from) / (to - from)))
  return u * u * (3 - 2 * u)
}
export function lake(c, t) {
  const night = ease(t, 0, 9)
  function oval(x, y, rx, ry, color, angle = 0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, rx, ry, angle, 0, tau)
    c.fill()
  }
  function poly(color, ...points) {
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  function path(color, w, ...points) {
    c.beginPath()
    c.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 4) c.quadraticCurveTo(...points.slice(i, i + 4))
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  function wash(y, h, ...colors) {
    const sky = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => sky.addColorStop(i / (colors.length - 1), v))
    c.fillStyle = sky
    c.fillRect(0, y, 640, h)
  }
  function glow(x, y, r, center = '#ffc459ac') {
    const light = c.createRadialGradient(x, y, 0, x, y, r)
    light.addColorStop(0, center)
    light.addColorStop(1, '#ffb95a00')
    oval(x, y, r, r, light)
  }
  function star(x, y, r) {
    poly(
      '#fff8c4',
      x,
      y - r,
      x + 0.22 * r,
      y - 0.21 * r,
      x + 0.82 * r,
      y,
      x + 0.22 * r,
      y + 0.21 * r,
      x,
      y + r,
      x - 0.22 * r,
      y + 0.21 * r,
      x - 0.82 * r,
      y,
      x - 0.22 * r,
      y - 0.21 * r,
    )
  }
  c.save()
  c.scale(c.canvas.width / 640, c.canvas.height / 360)
  c.lineCap = c.lineJoin = 'round'
  wash(0, 193, '#35487f', '#c6758a', '#ffbd7d', '#ffeab1')
  c.globalAlpha = night
  wash(0, 193, '#101d46', '#24437b', '#856ea4', '#f39d88')
  c.globalAlpha = 1
  const mx = 480 - 36 * night,
    my = 164 - 104 * night
  glow(mx, my, 86, '#fff2bd70')
  oval(mx, my, 23, 23, '#fff5cd')
  oval(mx - 1.6, my - 1.6, 20, 20, '#fffada')
  for (let i = 0; i < 93; i++) {
    const x = (169 * i + 57) % 639,
      y = 9 + ((i * 89) % 136)
    if (Math.hypot(x - mx, y - my) < 30) continue
    c.globalAlpha = (0.15 + 0.85 * night) * (0.72 + 0.28 * sin(i + t * 2))
    if (i % 8 === 0) star(x, y, 3 + 0.9 * sin(t + i))
    else oval(x, y, 0.84, 0.84, '#fffdda')
  }
  c.globalAlpha = 1
  for (const [x, y, size] of [
    [85, 68, 1],
    [190, 48, 0.65],
    [505, 117, 0.75],
    [370, 142, 0.61],
  ]) {
    c.save()
    c.translate(x + t * 2.7, y)
    c.scale(size, size)
    c.globalAlpha = 0.5 - 0.39 * night
    for (const [u, v, w, h] of [
      [0, 0, 63, 4],
      [-14, -3, 25, 9],
      [13, -1, 22, 6],
      [-57, 8, 19, 1.5],
    ])
      oval(u, v, w, h, '#ffe0b0')
    c.restore()
  }
  poly(
    '#665780',
    0,
    107,
    68,
    120,
    164,
    78,
    243,
    142,
    304,
    120,
    380,
    155,
    475,
    105,
    542,
    131,
    640,
    91,
    640,
    200,
    0,
    200,
  )
  poly('#b88a9d', 115, 99, 164, 78, 208, 114, 169, 94, 152, 99, 159, 91)
  poly('#b88a9d', 439, 124, 475, 105, 502, 116, 481, 115, 465, 119, 470, 114)
  poly(
    '#394e71',
    0,
    98,
    93,
    128,
    172,
    151,
    226,
    137,
    319,
    165,
    401,
    133,
    481,
    156,
    557,
    135,
    640,
    102,
    640,
    201,
    0,
    201,
  )
  function pine(x, y, h, color) {
    poly(
      color,
      x,
      y - h,
      x + h * 0.16,
      y - h * 0.51,
      x + h * 0.09,
      y - h * 0.54,
      x + h * 0.24,
      y - h * 0.21,
      x + h * 0.14,
      y - h * 0.26,
      x + h * 0.28,
      y,
      x - h * 0.28,
      y,
      x - h * 0.14,
      y - h * 0.26,
      x - h * 0.24,
      y - h * 0.21,
      x - h * 0.09,
      y - h * 0.54,
      x - h * 0.16,
      y - h * 0.51,
    )
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 64; i++) {
      const d = (i / 64) ** 2
      pine(
        320 + side * i * 5.2,
        194 - 32 * d,
        13 + 7 * sin(i * 14) + d * (43 + 27 * cos(i * 67)),
        '#253953',
      )
    }
    poly('#253953', 320, 192, 320 + side * 320, 151, 320 + side * 320, 202, 320, 197)
  }
  // The lights come on as the moon clears the ridge.
  for (const [x, y] of [
    [166, 168],
    [194, 173],
    [466, 171],
    [496, 169],
  ]) {
    c.fillStyle = '#653e46'
    c.fillRect(x, y, 20, 13)
    poly('#291e3c', x - 4, y, x + 10, y - 10, x + 24, y)
    glow(x + 10, y + 6, 15)
    for (const a of [3, 13]) {
      c.fillStyle = '#ffdc8d'
      c.fillRect(x + a, y + 3, 4, 6)
    }
  }
  wash(192, 168, '#f9b37e', '#68759d', '#305576', '#192d4a')
  c.globalAlpha = night
  wash(192, 168, '#ac78a0', '#3a6494', '#20456c', '#132844')
  c.globalAlpha = 1
  for (let i = 0; i < 111; i++) {
    const y = 194 + ((i * 47) % 144)
    const x = ((89 * i) % 630) + sin(i + t) * 7
    oval(x, y, (y - 180) * 0.09 + 3, 0.83, i % 2 ? '#aacbd337' : '#14295c55')
  }
  for (let i = 0; i < 32; i++) {
    const y = 194 + i * 3.65
    oval(
      mx + sin(54 * i + t) * i * 0.59,
      y,
      4 + 12 * Math.abs(sin(i * 12 + t)) + 0.5 * i,
      1.21,
      '#ffe7a17c',
    )
  }
  // A small light travels downstream, a pair of swallows crosses above it.
  for (let i = 0; i < 2; i++) {
    const x = 654 - 71 * t + i * 24,
      y = 110 - 40 * sin(t / 3) + i * 11
    const dy = 7 * sin(t * 8 + i)
    path('#273551', 2, x - 11, y - dy, x - 3, y - 3, x, y, x + 3, y - 3, x + 11, y - dy)
  }
  const boat = 163 + 312 * ease(t, 0.5, 20),
    water = 229 + 31 * sin(t * 0.17) + 1.4 * sin(t * 2.7)
  c.save()
  c.translate(boat, water)
  c.rotate(0.05 * sin(t * 2.4))
  glow(0, -16, 48)
  oval(0, 2, 34, 2, '#1924468a')
  for (let i = 1; i < 9; i++) oval(4 * sin(i + t * 3), i * 4, 11 - i, 1.3, '#ffce7f91')
  poly('#ffe5a7', -27, -12, 11, 0, -13, 0)
  poly('#cc7255', -27, -12, 27, -12, 11, 0)
  poly('#ffb464', -13, 0, 27, -12, 13, 0)
  poly('#ffebaf', -10, -9, 0, -21, 10, -9)
  oval(0, -22, 4, 7, '#ffce63', sin(t * 5) * 0.24)
  oval(0, -21, 2.4, 4, '#ffffe1')
  c.restore()
  // Fireflies gather above the boat and then disperse.
  const gather = ease(t, 5.6, 12) * (1 - ease(t, 16.3, 19.9))
  const beat = 1 + 0.034 * sin(4 * t)
  for (let i = 0; i < 44; i++) {
    const a = (tau * (i + 0.48)) / 44
    let x = 320 + 261 * sin(a * 7 + t * 0.18) + 6 * sin(t * 2 + a),
      y = 188 + 113 * cos(5 * a + t * 0.43)
    x += (320 + 74 * beat * sin(a) ** 3 - x) * gather
    y +=
      (99 - 4.6 * beat * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) - y) * gather
    c.globalAlpha = ease(t, 3.8, 9) * (0.78 + 0.22 * sin(i + t * 4))
    glow(x, y, 11)
    if (i % 5 === 1) star(x, y, 4.2)
    else oval(x, y, 1.8, 1.8, '#ffffac')
  }
  c.globalAlpha = 1
  for (const side of [-1, 1]) {
    c.save()
    if (side === 1) {
      c.translate(640, 0)
      c.scale(-1, 1)
    }
    pine(11, 227, 234, '#12253d')
    pine(54, 225, 129, '#1b3044')
    poly('#142a3e', 0, 189, 76, 210, 119, 226, 0, 228)
    oval(32, 359, 206, 64, '#152c38')
    for (let j = 0; j < 21; j++) {
      const x = j * 10,
        y = 310 + j * j * 0.108
      path(
        j % 2 ? '#235055' : '#21404d',
        3,
        x,
        y,
        x - 5,
        y - 23,
        x - 17 + 3 * sin(j + t),
        y - 37 + 13 * cos(j),
      )
      if (j % 3 === 0) oval(x - 14 + 3 * sin(j + t), y - 32 + 13 * cos(j), 3.7, 9, '#c38b65', -0.46)
    }
    c.restore()
  }
  animals(c, t, oval, path, poly)
  c.restore()
}

function animals(c, t, oval, path, poly) {
  const up = ease(t, 6.6, 11) * (1 - ease(t, 16.3, 19.5))
  const smile = ease(t, 11, 12.5) * (1 - ease(t, 17, 19))
  const ink = '#24273e',
    cream = '#ffdfb1'
  function eye(x, y, blink) {
    if (blink || smile > 0.8) path(ink, 3.8, x - 5, y + 1, x, y - 6, x + 5, y + 1)
    else {
      oval(x, y, 4.7, 6.4, ink)
      oval(x + 1.6, y - 2.6, 1.5, 1.8, '#fffada')
    }
  }
  c.save()
  c.translate(123, 281 + sin(t * 2))
  // Cream calf with chestnut patches, a small bell and a flicking tail.
  const flick = 18 * sin(t * 2.7)
  path('#ac5b42', 4, -58, 30, -93, 27, -93 + flick / 3, -3 + flick)
  oval(-93 + flick / 3, -4 + flick, 7, 10, '#563145', 0.35)
  oval(-26, 38, 53, 41, '#dea47b')
  oval(-19, 31, 53, 39, cream)
  oval(-44, 25, 24, 21, '#783c3e')
  for (const x of [-55, 9]) {
    path(cream, 19, x, 48, x + 2, 57, x + 14, 60)
    oval(x + 13, 60, 11, 8, '#533143', -0.32)
  }
  path('#d85a40', 8, -10, 11, 13, 28, 44, 21)
  oval(30, 29, 6, 9, '#f8a53f')
  oval(32, 27, 3, 4, '#ffe7a7')
  c.rotate(-0.05 - 0.35 * up + 0.045 * sin(t * 2.4))
  for (const s of [-1, 1]) {
    const x = 18 + s * 32
    oval(x + s * 10, -22, 17, 9, '#5b3240', -s * 0.52 + sin(t * 5) * 0.11)
    oval(x + s * 10, -20, 11, 4, '#c2766b', -s * 0.52 + sin(t * 5) * 0.11)
    path('#f4b65d', 9, x - s * 12, -30, x - s * 3, -37, x - s * 7, -44)
  }
  oval(17, -4, 36, 35, '#f7bc84')
  oval(17, -8, 35, 32, cream)
  oval(3, -14, 18, 22, '#864243', 0.42)
  oval(5, -35, 11, 7, '#864243', -0.55)
  for (const x of [11, 41]) eye(x, -11, cos(t * 2.45 + 2) > 0.987)
  oval(32, 8, 27, 16, '#e99880')
  oval(32, 6, 26, 14, '#ffc1a2')
  for (const x of [23, 43]) oval(x, 4, 3.4, 2.4, '#813f49')
  path('#a65555', 2, 27, 12, 33, 15 + 2 * smile, 38, 11)
  c.restore()
  // Lavender hippo on the far bank.
  c.save()
  c.translate(500, 282 + 1.8 * cos(t * 2.13))
  oval(28, 36, 65, 41, '#554c7c')
  oval(30, 27, 57, 38, '#8076a4')
  for (const x of [0, 54]) {
    oval(x, 52, 21, 15, '#73668f', -0.1)
    for (let i = 0; i < 3; i++) oval(x - 13 + i * 8, 59, 3.6, 4.2, '#d7adad')
  }
  c.rotate(0.28 * up + 0.04 * sin(t * 2.7))
  for (const x of [-35, 19]) {
    oval(x, -34, 11, 13, '#9784a4', x * 0.012)
    oval(x, -35, 6.7, 7.5, '#da939e')
  }
  oval(-6, -3, 43, 38, '#a494b9')
  oval(-2, -5, 40, 36, '#9180ad')
  for (const x of [-32, 0]) {
    oval(x, -19, 12, 16, '#a597be')
    eye(x, -21, cos(t * 2.95 + 1) > 0.977)
  }
  oval(16, -4, 10, 5, '#de93a0')
  oval(-21, 16, 39, 20, '#675885')
  oval(-24, 17, 37, 11 + 4 * smile, '#432d48')
  for (const x of [-48, -6]) oval(x, 20, 5, 7, '#ffe7bc')
  oval(-25, 4, 42, 19, '#b895ad')
  oval(-27, 1, 39, 17, '#d4a9b5')
  for (const x of [-50, -16]) oval(x, -4, 4, 3, '#654c68', 0.36)
  c.restore()
  for (let i = 0; i < 48; i++) {
    const x = i < 24 ? i * 11 : 640 - (i - 24) * 11,
      y = 360 + 5 * sin(i)
    oval(x, y, 5, 8 + 8 * cos(i * 12.23), '#315252', sin(i * 4))
    if (i % 4 === 0) oval(x, y - 8, 3, 3, '#ffb768')
  }
}
