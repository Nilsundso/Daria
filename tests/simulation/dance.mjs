import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import {
  $, ctx, command, dialog, game, id, local, render, scene, seen, state, url,
} from './setup.mjs'

if (!local.people) {
  command('#camera', 'Figuren und Alltag')
  command('main', 'Figuren einblenden')
}
const people = [0, 1].map((i) => scene.children.find((o) => o.userData.action === 'person' + i))
function pose() {
  const values = []
  for (const root of people) {
    root.updateWorldMatrix(true, true)
    root.traverseVisible((o) => {
      if (o.isMesh) values.push(...o.matrixWorld.toArray())
    })
  }
  return values
}
function match(values) {
  const current = pose()
  assert.equal(current.length, values.length)
  current.forEach((v, i) => assert.ok(Math.abs(v - values[i]) < 1e-8, [i, v, values[i]].join(' ')))
}
if (state) {
  assert.equal(game.speed, 0)
  match(state.pose)
  render(6)
  match(state.pose)
  command('#life', 'Weiter')
  ctx.step(10)
  assert.ok(ctx.save())
  assert.equal(local.agenda, undefined)
  assert.equal(game.bond, state.expected)
  process.exit(0)
}
assert.ok(ctx.interact('music'))
command('main', 'Zusammen tanzen')
for (let n = 0; n < 180 && $('#now').textContent !== 'Tanzen'; n++) ctx.step(0.1)
assert.equal($('#now').textContent, 'Tanzen')
command('#camera', 'Kamerawinkel')
command('main', 'Tanz aus der Nähe')
function restore(expected) {
  assert.ok(ctx.save())
  const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--journey'], {
    encoding: 'utf8', timeout: 60000,
    input: JSON.stringify({ href: url.href, values: [...seen], pose: pose(), expected }),
  })
  assert.equal(child.status, 0, child.error?.message || child.stderr)
}
for (const seconds of [0.42, 2.66]) {
  assert.ok(ctx.save())
  ctx.step(seconds - local.agenda[0][0].elapsed)
  command('#life', 'Pause')
  const before = pose()
  render(2)
  match(before)
  restore(1)
  command('#life', 'Weiter')
}
ctx.step(2)
command('#life', 'Pause')
const before = pose()
command('#life', 'Tagesablauf')
command('.routine', '1. Tanzen abbrechen')
dialog.close()
render(2)
match(before)
restore(0)
assert.ok(local.agenda.every(([item]) => item.stopping && item.elapsed > 4.65))
console.log(id, 'Turn, paired step, pause, cancellation and three fresh loads OK')
