// Canvas for procedural materials and local Three.js module resolution.
// No DOM or rendering stubs are needed by the joint tests.
import assert from 'node:assert/strict'
import { registerHooks, createRequire } from 'node:module'
const { createCanvas } = createRequire(import.meta.url)('@napi-rs/canvas')
globalThis.document = {
  createElement: (tag) => {
    assert.equal(tag, 'canvas')
    return createCanvas(1, 1)
  },
}
registerHooks({
  resolve(id, context, next) {
    return id === 'three'
      ? {
          shortCircuit: true,
          url: new URL('../../wohnung/vendor/three.module.min.js', import.meta.url).href,
        }
      : next(id, context)
  },
})
