// Exercise Three.js world transforms rather than a screenshot of a single frame.
import assert from 'node:assert/strict'
import './geometry.mjs'
import { activity, seatAction } from '../../wohnung/welten/plan.js'
import { bedPose } from '../../wohnung/welten/bed.js'
import { approach } from '../../wohnung/welten/seating.js'
import { route, walkingPose } from '../../wohnung/welten/gait.js'
import { dancePose } from '../../wohnung/welten/dance.js'
const { avatar } = await import('../../wohnung/welten/avatar.js')
const { cuddleHands, joinHands, danceHands } = await import('../../wohnung/welten/contacts.js')
const { snackPose } = await import('../../wohnung/welten/snack.js')
const { game } = await import('../../wohnung/welten/save.js')
const T = await import('three')
const near = (x, y, tol = 1e-6) => assert.ok(Math.abs(x - y) < tol, x + ' ≠ ' + y)
const vec = () => new T.Vector3()
const palms = ([a, b]) => [a.hands[1].palm(), b.hands[0].palm()]
let holds = 0,
  bedFeet = 0,
  bedGrips = 0,
  danceSteps = 0,
  danceGrips = 0,
  snackContacts = 0,
  steps = 0,
  seats = 0,
  curves = 0,
  garments = 0
for (const style of ['traum', 'zuhause']) {
  for (const skirt of [true, false]) {
    for (let cut = 0; cut < 5; cut++) {
      const person = structuredClone(game.avatars[0])
      Object.assign(person.clothes[person.outfit], { skirt, cut })
      const rig = avatar(person, style)
      const meshes = rig.torso.children.filter((c) => c.isMesh)
      assert.ok(meshes.length > 0)
      for (const mesh of meshes) {
        mesh.geometry.computeBoundingBox()
        const { min, max } = mesh.geometry.boundingBox
        assert.ok(
          min.z > -0.24 && max.z < 0.24,
          style + ' ' + cut + ' ' + skirt + ' ' + min.z + ' ' + max.z,
        )
      }
      rig.dispose()
      garments++
    }
  }
  for (const shapes of [
    [{}, {}],
    [
      { height: 0.93, shoulder: 0.91, build: 0.94, legs: 0.9 },
      { height: 1.13, shoulder: 1.09, build: 1.12, legs: 1.07 },
    ],
    [
      { height: 1.12, build: 1.17, legs: 1.09 },
      { height: 0.9, build: 0.93, legs: 0.89 },
    ],
  ]) {
    const rigs = game.avatars.map((person, i) => avatar({ ...person, ...shapes[i] }, style))
    for (let rot = 0; rot < 4; rot++) {
      const layout = [{ kind: 14, x: -2.75, z: -2, rot }]
      for (let n = 0; n <= 140; n++) {
        const progress = n / 140
        const action = rot % 2 ? 'sleep' : 'cuddle'
        const frames = rigs.map((rig, i) => {
          const { root, dimensions: m } = rig
          const { at: [x, z], finish } = activity(action, i, null, layout)
          const frame = bedPose([x, 0, z, 0.63], finish, progress, m, i ? -1 : 1, action)
          root.position.set(frame.x, frame.height - m.upper - m.lower - m.ankle, frame.z)
          root.rotation.y = frame.yaw
          rig.pose(14 * Math.min(progress, 1 - progress), 0, 0, action, progress, frame)
          for (const [j, key] of ['negative', 'positive'].entries()) {
            const shoe = root.getObjectByName('ankle-' + key)
            near(shoe.getWorldPosition(vec()).distanceTo(vec().copy(frame.feet[j])), 0)
            near(shoe.getWorldDirection(vec()).y, -Math.sin(frame.toes[j]))
            bedFeet++
          }
          return frame
        })
        if (action === 'cuddle' && frames[0].weight === 1) {
          cuddleHands(...rigs, 1)
          const separation = rigs[0].hands[0].palm().distanceTo(rigs[1].hands[1].palm())
          near(separation, 0.072 * Math.min(...rigs.map((r) => r.root.scale.y)), 0.003)
          bedGrips++
        }
      }
    }
    for (let n = 0; n <= 280; n++) {
      const progress = n / 280
      const frames = rigs.map((rig, i) => {
        const { root, dimensions: m } = rig
        const { at: [x, z, yaw] } = activity('dance', i)
        const frame = dancePose([x, 0, z, i ? 0 : -Math.PI / 2], yaw, progress, m)
        root.position.set(x, frame.height - m.upper - m.lower - m.ankle, frame.z)
        root.rotation.y = frame.yaw
        rig.pose(7 * progress, 1 / 40, 0, 'dance', progress, frame)
        for (const [j, key] of ['negative', 'positive'].entries()) {
          const shoe = root.getObjectByName('ankle-' + key)
          near(shoe.getWorldPosition(vec()).distanceTo(vec().copy(frame.feet[j])), 0)
          near(shoe.getWorldDirection(vec()).y, 0)
          danceSteps++
        }
        return frame
      })
      const { weight, sway } = frames[0]
      danceHands(...rigs, weight, sway)
      if (weight === 1) {
        for (const i of [0, 1]) {
          const a = rigs[0].hands[i].palm()
          const b = rigs[1].hands[1 - i].palm()
          near(a.distanceTo(b), 0.072 * Math.min(...rigs.map((r) => r.root.scale.y)), 0.003)
          near(a.y, b.y, 0.003)
          danceGrips++
        }
      }
    }
    const prepare = (key, layout = []) => {
      for (const [i, rig] of rigs.entries()) {
        const { at, finish } = activity(key, i, null, layout)
        const [x, y, z, angle] = finish ?? [at[0], 0, at[1], at[2]]
        rig.root.position.set(x, y - rig.support(key), z)
        rig.root.rotation.y = angle
        rig.pose(2.4, 0.15, 0, key, 0.5)
      }
    }
    for (const rot of [null, 0, 1, 2, 3]) {
      const sitting = rot !== null,
        key = sitting ? 'hug' : 'hold'
      const layout = sitting ? [{ kind: 12, rot, x: -2.75, z: 9.25 }] : []
      prepare(key, layout)
      const free = palms(rigs)
      const separation = 0.072 * Math.min(...rigs.map((r) => r.root.scale.y))
      for (let frame = 0; frame < 24; frame++) {
        for (const rig of rigs) rig.pose(2.4 + frame * 0.1, 0.1, 0, key, 0.5)
        joinHands(...rigs, 1, sitting)
        const [a, b] = palms(rigs)
        near(a.distanceTo(b), separation, 0.003)
        near(a.y, b.y, 0.003)
        holds++
      }
      // Regenerate the same free pose after sustained IK. No previous
      // elbow twist, grip or head rotation may leak into the next action.
      prepare(key, layout)
      palms(rigs).forEach((p, i) => near(p.distanceTo(free[i]), 0))
      if (sitting)
        for (const [i, rig] of rigs.entries()) {
          const { at, finish } = activity('eat', i, null, layout)
          const m = rig.dimensions
          for (const n of [0, 1, 2])
            for (const phase of [0.05, 0.22, 0.46]) {
              const progress = 0.29 + 0.139 * (n + phase)
              const pose = approach([at[0], 0, at[1], at[2]], finish, progress, false, m)
              rig.root.position.set(pose.x, pose.height - m.upper - m.lower - m.ankle, pose.z)
              rig.root.rotation.y = pose.yaw
              rig.pose(progress * 7, 0.06, 0, 'eat', progress, pose)
              snackPose(rig, { key: 'eat', started: true, progress, snack: i ? 'bread' : 'fruit' })
              const { dish, pieces } = rig.snack
              const tray = dish.localToWorld(new T.Vector3(-0.097, -0.015, -0.034))
              near(tray.distanceTo(rig.hands[0].palm()), 0)
              const piece = pieces[n]
              assert.ok(piece.visible)
              const grip = piece.localToWorld(new T.Vector3(0.055, 0.021, 0.007))
              near(grip.distanceTo(rig.hands[1].palm()), 0)
              if (phase === 0.46) {
                const p = piece.localToWorld(new T.Vector3(0, 0.02, 0))
                near(p.distanceTo(rig.smile.getWorldPosition(vec())), 0.049 * m.scale)
                assert.ok(rig.smile.scale.y > 2)
              }
              snackContacts++
            }
          snackPose(rig)
          assert.ok(!rig.root.getObjectByName('Snackteller'))
        }
    }
    for (const rig of rigs) {
      const root = rig.root
      const foot = root.getObjectByName('ankle-positive')
      const free = root.getObjectByName('ankle-negative')
      const ankle = style === 'traum' ? 0.0745 : 0.0785
      const lower = -foot.position.y
      const leg = lower - foot.parent.position.y
      const step = Math.min(0.55, leg * 0.78 * root.scale.y)
      root.rotation.y = 0.628
      root.position.set(1, 0, 2)
      const forward = new T.Vector3(0, 0, 1).applyQuaternion(root.quaternion)
      const speed = 1.5
      const dt = step / (speed * 50)
      rig.pose(0, 0, speed)
      const plant = foot.getWorldPosition(vec())
      let lift = 0
      for (let i = 1; i < 50; i++) {
        root.position.addScaledVector(forward, dt * speed)
        rig.pose(i * dt, dt, speed)
        const p = foot.getWorldPosition(vec())
        near(p.distanceTo(plant), 0)
        near(p.y, ankle * root.scale.y)
        near(foot.getWorldDirection(vec()).y, 0)
        lift = Math.max(lift, free.getWorldPosition(vec()).y - p.y)
        steps++
      }
      assert.ok(lift > 0.07)
      const chair = { kind: 1, x: 0, z: 2, rot: 3 }
      const { finish } = seatAction(chair, 0, 'sit', [chair], [0, 3.55])
      rig.pose(8, 0.15, 0, 'sit', 0.5)
      root.position.y = finish[1] - rig.support('sit')
      const hip = foot.parent.parent.getWorldPosition(vec())
      near(hip.y - 0.096 * root.scale.y, 0.736)
      const m = rig.dimensions
      const walk = route(
        [
          [0, 1],
          [0, 2.5],
          [1, 2.5],
          [1, 2.5],
          [1, 1],
          [0.5, 1],
        ],
        -Math.PI,
      )
      for (let j = 0; j <= 320; j++) {
        walk.elapsed = walk.duration * Math.min(1, j / 40)
        walk.distance = walk.length * Math.max(0, (j - 40) / 280)
        const frame = walkingPose(walk, m)
        root.position.set(frame.x, 0, frame.z)
        root.rotation.y = frame.yaw
        rig.pose(j / 120, 1 / 120, j > 40 ? 1.5 : 0, 'idle', 0, frame)
        for (const [i, joint] of [free, foot].entries()) {
          const target = frame.feet[i]
          near(joint.getWorldPosition(vec()).distanceTo(vec().copy(target)), 0)
          near(joint.getWorldDirection(vec()).y, 0)
          near(joint.getWorldDirection(vec()).x, Math.sin(target.yaw))
        }
        curves++
      }
      for (const key of ['dine', 'hug']) {
        const { at, finish } = activity(key, rigs.indexOf(rig))
        for (let j = 0; j <= 250; j++) {
          const progress = j / 840
          const frame = approach([at[0], 0, at[1], 1.87], finish, progress, key === 'dine', m)
          root.position.set(frame.x, frame.height - m.upper - m.lower - m.ankle, frame.z)
          root.rotation.y = frame.yaw
          rig.pose(j / 120, 1 / 120, 0, key, progress, frame)
          for (const [i, joint] of [free, foot].entries()) {
            const goal = frame.feet[i]
            near(joint.getWorldPosition(vec()).distanceTo(vec().copy(goal)), 0)
            near(joint.getWorldDirection(vec()).y, 0)
            near(joint.getWorldDirection(vec()).x, Math.sin(goal.yaw))
          }
          seats++
        }
      }
      rig.pose(8, 0, 0)
      near(foot.getWorldDirection(vec()).y, 0)
      near(foot.getWorldDirection(vec()).x, Math.sin(root.rotation.y))
      rig.dispose()
    }
  }
}
console.log(
  { holds, steps, seats, curves, garments, snackContacts, danceSteps, danceGrips, bedFeet, bedGrips },
  'Hand positions, release, level planted soles and seat contacts OK',
)
