import * as T from 'three'
import { hash, key, unit } from './voxel.js'

// A handful of small shapes per patch, in sixteenths of a block. All patches
// in a chunk share one draw call and have no hit boxes or saved cells.
const cube = new T.BoxGeometry()
const leaves = new T.MeshLambertMaterial()
const greens = [
  [0x498343, 0x97cb56, 0xc3de65],
  [0x397754, 0x70b54a, 0xbacd59],
  [0xa15a2e, 0xe7a542, 0xffc867],
  [0x36635a, 0x548879, 0xa2c6af],
]
const flowers = [0xffedb5, 0xf18f62, 0xffc443, 0xe85a7b]

export function shore(field, edits, season) {
  const parts = []
  function plant(x, z, y) {
    // Limit decorations to natural soil. Keep the house, terrace and paths free.
    if (y < -1 || y > 8 || (x >= -13 && x <= 13 && z >= -23 && z <= 22)) return
    const site = hash(x, z, 937)
    if (site > 0.41) return
    const ground = field.get(x, y - 1, z)
    if (ground !== 5 && ground !== 4) return
    if (field.get(x, y, z) || key(x, y, z) in edits || key(x, y - 1, z) in edits) return
    const wet = field.get(x - 1, y - 1, z) === 11 || field.get(x + 1, y - 1, z) === 11 ||
      field.get(x, y - 1, z - 1) === 11 || field.get(x, y - 1, z + 1) === 11
    const sand = ground === 5
    const cluster = hash(Math.floor(x / 4), Math.floor(z / 4), 406)
    if (!wet && site > (sand ? 0.07 : 0.025 + 0.21 * cluster ** 2)) return
    const choice = hash(z, x, 12)
    const [base, green, tip] = greens[season]
    const box = (i, j, k, w, h, d, ink) => {
      parts.push([x * 16 + i, y * 16 + j + h / 2, z * 16 + k, w, h, d, ink])
    }
    if ((sand && (!wet || choice < 0.34)) || choice < 0.16) {
      // A broken shell or a cluster of stones with a cap of snow.
      const light = sand ? 0xfff0cc : season === 3 ? 0xe7f7ff : 0xa8b2ad
      box(6, 0, 7, 7, 3, 5, sand ? 0xce9670 : 0x727d84)
      box(6, 3, 7, 5, 1, 4, light)
      box(12, 0, 10, 4, 2, 4, light)
    } else if (wet) {
      // Thin reed leaves alternate with brown seed heads.
      for (let i = 0; i < 4; i++) {
        const h = 5 + Math.floor(hash(x, z, 120 + i) * 8)
        box(3 + 3 * i, 0, i % 2 ? 10 : 6, 2, h, 2, i % 2 ? green : base)
        if (h >= 10) box(3 + 3 * i, h, i % 2 ? 10 : 6, 2, 3, 2, 0xad6834)
      }
    } else {
      const h = 4 + Math.floor(5 * choice)
      box(5, 0, 8, 3, h - 1, 2, base)
      box(9, 0, 6, 2, h, 3, green)
      box(12, 0, 10, 2, 3, 3, tip)
      if (choice > 0.65) {
        const bloom = season === 3 ? 0xf45c5c : flowers[Math.floor(cluster * 4)]
        box(8, h, 6, 6, 3, 3, bloom)
        box(8, h, 6, 3, 3, 6, bloom)
        box(8, h + 3, 6, 2, 1, 2, 0xffdc62)
      }
    }
  }
  function finish() {
    if (!parts.length) return
    const mesh = new T.InstancedMesh(cube, leaves, parts.length)
    const transform = new T.Matrix4(), tint = new T.Color()
    const scale = unit / 16
    parts.forEach(([x, y, z, w, h, d, ink], i) => {
      transform.makeScale(w * scale, h * scale, d * scale)
      transform.setPosition(x * scale, y * scale, z * scale)
      mesh.setMatrixAt(i, transform)
      mesh.setColorAt(i, tint.setHex(ink))
    })
    mesh.name = 'Uferbewuchs'
    mesh.raycast = () => {}
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
  return { plant, finish }
}
