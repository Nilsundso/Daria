import * as T from 'three'
import { box, cyl, group, ivory, moving, state } from '../model.js'

// Both styles keep the same external footprint, door pivot and working height.
// The maximum opening leaves space for the low wall opposite the hinge.
export function refrigerator(g, classic, casing) {
  const width = classic ? 1.097 : 1.076
  const bottom = classic ? 0.012 : 0.118,
    top = classic ? 2.406 : 2.332
  const front = classic ? 0.532 : 0.489
  const height = top - bottom
  box(g, 0, bottom + height / 2, -0.188, width, height, 0.676, casing, 0.046)
  for (const s of [-1, 1]) {
    box(g, s * (width / 2 - 0.022), 1.526, 0.297, 0.044, 1.595, 0.412, casing, 0.012)
    box(g, 0, 1.552 + s * 0.38, 0.313, width - 0.083, 0.025, 0.292, ivory, 0.005)
  }
  box(g, 0, top - 0.037, 0.272, width, 0.074, 2 * (front - 0.272), casing, 0.012)
  box(g, 0, (bottom + 0.782) / 2, 0.26, width, 0.782 - bottom, 2 * (front - 0.26), casing, 0.019)
  box(g, 0, 1.53, 0.152, width - 0.078, 1.52, 0.012, 0xc3dadb)
  for (let i = 0; i < 4; i++) {
    const x = -0.36 + i * 0.189
    const h = 0.231 + (i % 2) * 0.072
    cyl(g, x, 1.187 + h * 0.5, 0.319, 0.07, h, [0xd69247, 0x93af63, ivory, 0xc05246][i], 0.058)
    cyl(g, x, 1.189 + h, 0.319, 0.059, 0.028, 0xe4c6a9)
  }
  const pivot = moving(group(g, -0.529, 0, 0.531, 0, 'fridge'))
  pivot.name = 'Kühlschranktür'
  const door = group(pivot, 0.529, 0, -0.531)
  const handle = group(door, 0.445, 1.268, classic ? 0.657 : 0.649)
  const center = new T.Vector3()
  return {
    door,
    grip: () => handle.getWorldPosition(center),
    set(amount) {
      const angle = amount ? -0.49 * amount : 0
      if (pivot.rotation.y !== angle) state.shadows = true
      pivot.rotation.y = angle
    },
  }
}
