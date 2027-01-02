import * as T from 'three'
import { ball, box, cyl, group, ink, milk, pi, rod, rose, sage, shadow, walnut } from '../model.js'

// All of these parts are baked with the furniture in model.batch. Local -Z
// is the front of the couch. Keep the existing seat and hand-contact heights.
const cream = 0xffe6bd, terracotta = 0xc66046, plum = 0xa284a7
const point = (x, y, z) => new T.Vector3(x, y, z)
const edge = (v, exponent) => Math.sign(v) * Math.pow(Math.abs(v), exponent)
function cord(parent, points, radius, color, loop = false) {
  const curve = new T.CatmullRomCurve3(points, loop)
  const tube = new T.TubeGeometry(curve, points.length * 2, radius, 5, loop)
  const part = new T.Mesh(tube, new T.MeshStandardMaterial({ color }))
  parent.add(part)
}

// Rounded square cushions with pressed-in surfaces and an uneven piped edge.
function cushion(parent, x, y, z, w, h, depth, color, seam, angle, back) {
  const g = group(parent, x, y, z)
  g.rotation.x = angle
  const pad = ball(g, 0, 0, 0, 1, 1, 1, color)
  const geo = pad.geometry = new T.SphereGeometry(1, 32, 18)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = edge(pos.getX(i), .45), v = edge(pos.getY(i), .45)
    const p = edge(pos.getZ(i), .5)
    const dimple = Math.exp(-7 * (u*u + v*v))
    const fold = .021 * Math.cos(13 * u + 2 * v) * v ** 4
    pos.setXYZ(i, u*w, v*h, p * depth * (1 - .16*dimple + fold))
  }
  geo.computeVertexNormals()
  const outline = Array.from({ length: 32 }, (_, i) => {
    const a = i * pi / 16
    return point(edge(Math.cos(a), .45)*w, edge(Math.sin(a), .45)*h, -.01)
  })
  cord(g, outline, .014, seam, true)
  if (back) {
    for (const s of [-1, 1]) {
      ball(g, s*.24, .038, -depth*.96, .047, .047, .02, seam)
      ball(g, s*.24, .038, -depth, .03, .03, .018, cream)
    }
  }
  return g
}

function animalPillow(sofa, side) {
  const cow = side > 0
  const color = cow ? milk : plum
  const g = cushion(sofa, side*1.35, 1.13, -.155, .317, .319, .172,
                     color, cow ? 0xc79a77 : 0x805987, .24, false)
  g.userData.action = cow ? 'cow' : 'hippo'
  g.rotation.y = side*.34
  g.rotation.z = side*.23
  if (cow) {
    ball(g, .118, .097, -.166, .128, .146, .032, walnut)
    ball(g, -.218, .219, -.124, .078, .063, .041, walnut)
  }
  ball(g, 0, -.087, -.174, .231, .132, .074, cow ? 0xf3b695 : 0xc69abb)
  for (const s of [-1, 1]) {
    const ear = group(g, s*.269, .244, -.014)
    ear.rotation.z = -s * (cow ? 1.09 : .55)
    ball(ear, 0, .04, 0, .066, .111, .049, cow ? walnut : plum)
    ball(ear, 0, .064, -.034, .038, .074, .019, rose)
    if (cow) ball(g, s*.16, .322, -.02, .041, .073, .045, 0xefbd66).rotation.z = -s*.38
    ball(g, s*.122, .089, -.197, .034, .043, .026, ink)
    ball(g, s*.122-.008, .101, -.222, .01, .01, .007, milk)
    ball(g, s*.083, -.069, -.243, .022, .029, .011, cow ? 0xa65748 : 0x74466d)
    if (!cow) box(g, s*.092, -.206, -.206, .057, .065, .035, milk, .016)
    ball(g, s*.226, .012, -.173, .043, .019, .017, rose)
  }
}

// A striped throw wraps over the top of the backrest. The varying drop,
// folds and fringes follow the same spline, including at the curved ends.
function blanket(sofa) {
  const path = new T.CatmullRomCurve3([
    point(0,1.255,.031),point(0,1.55,.09),point(0,1.669,.192),
    point(0,1.668,.447),point(0,1.556,.616),point(0,1.412,.708),
    point(0,.977,.725),point(0,.604,.731),
  ])
  const nx = 30, ny = 48
  const cloth = new T.PlaneGeometry(1, 1, nx, ny)
  const { position } = cloth.attributes
  const colors = []
  const stripe = [0xbb5948,0xe68c65,0xffcf8d,0xf6ce89,0xe68c65,0xb35043]
  const at = (u, t) => {
    const p = path.getPointAt(t), n = path.getTangentAt(t)
    const ripple = .021*Math.sin(u*19 - t*3) + .008*Math.cos(u*32 + t*8)
    p.x = -.99 + .812*u + .046*Math.cos(4*t)
    p.y += ripple*n.z + .068*t*t*Math.sin(5*u+.23) + .016
    p.z -= ripple*n.y
    return p
  }
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const p = at(i/nx, j/ny)
      position.setXYZ(j*(nx+1)+i, p.x, p.y, p.z)
      const idx = Math.min(j,ny-j)
      const color = new T.Color(idx < 6 ? stripe[idx] : terracotta)
      if (i === 1 || i === nx-1) color.lerp(new T.Color(cream), .45)
      colors.push(...color.toArray())
    }
  }
  cloth.setAttribute('color', new T.Float32BufferAttribute(colors,3))
  cloth.computeVertexNormals()
  // Keep the folded surface two-sided during the static batching pass.
  const fabric = new T.MeshStandardMaterial({ vertexColors:true, roughness:1, side:T.DoubleSide })
  fabric.userData.live = true
  sofa.add(new T.Mesh(cloth,fabric))
  for (const u of [0,1]) {
    cord(sofa,Array.from({ length:23 },(_,j)=>at(u,j/22)),.017,terracotta)
  }
  for (let i=0;i<13;i++) {
    const p = at((i+.5)/13,1)
    rod(sofa, p.toArray(),[p.x+.023*Math.sin(i),p.y-.086,p.z+.022],.015,cream)
    ball(sofa,p.x,p.y-.016,p.z,.024,.026,.023,cream)
  }
}

export function claySofa(sofa, linen) {
  shadow(sofa, 0, 0, 4.78, 2.27, .05)
  box(sofa, 0, .36, 0, 3.91, .488, 1.405, linen, .168)
  box(sofa, 0, .818, .51, 3.92, 1.197, .351, linen, .152)
  box(sofa, 0, .264, -.686, 3.74, .056, .064, 0xbd927a, .026)
  for (let i=-1;i<=1;i++) {
    cushion(sofa, i*1.105, .651, -.165, .548, .565, .182, 0xead7c5, 0xc79e89, pi/2, false)
    cushion(sofa, i*1.105, 1.162, .25, .548, .46, .194, 0xe7d1b8, 0xbe987d, .178, true)
  }
  for (const s of [-1,1]) {
    box(sofa, 1.781*s, .715, 0, .335, .866, 1.39, linen, .148)
    for (const a of [-1,1]) cyl(sofa,1.712*s,.106,.5*a,.088,.212,walnut,.113)
    animalPillow(sofa,s)
  }
  blanket(sofa)
}

export function teaTime(table) {
  const plate = group(table,-.173,.63,-.212,.1)
  cyl(plate,0,.009,0,.138,.022,sage,.155)
  cyl(plate,0,.022,0,.124,.012,cream)
  for (const s of [-1,1]) {
    const bun = group(plate,.047*s,s===1?.051:.072,.03*s)
    bun.rotation.z = s===1 ? 0 : -.24
    cyl(bun,0,0,0,.073,.041,0xc3894e,.066,14)
    for (let i=0;i<5;i++) {
      const a=i*2*pi/5
      ball(bun,.043*Math.sin(a),.02,.04*Math.cos(a),.011,.008,.01,walnut)
    }
  }
}
