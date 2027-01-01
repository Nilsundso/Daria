import * as T from 'three'

const V = T.Vector3
const down = new V(0, -1, 0)
const clamp = T.MathUtils.clamp

// Work in the actor's chest coordinates, so a change to shoulder width,
// stature or outfit doesn't require a new set of keyframes.
export function armContact(torso, { a, fore, s }, life) {
  const grip = life ? new V(0, -0.325, 0.012) : new V(0, -0.284, 0)
  const upper = -fore.position.y,
    lower = grip.length()
  const direction = grip.clone().normalize()
  const vector = new V(),
    elbow = new V(),
    pole = new V()
  const upperAim = new T.Quaternion(),
    lowerAim = new T.Quaternion()
  const local = (point) => torso.worldToLocal(vector.copy(point)).sub(a.position)
  const limit = upper + lower - 0.002
  const minimum = Math.abs(upper - lower) + 0.002
  const preferred = new V(),
    fallback = new V(),
    handle = new V()
  function reachable(point) {
    const r = local(point).lengthSq()
    return r >= minimum ** 2 && r <= limit ** 2
  }
  return {
    shoulder: () => a.getWorldPosition(new V()),
    palm: () => fore.localToWorld(grip.clone()),
    // The spoon is rigid. Rotate its handle around a fixed tip rather
    // than shortening the utensil or stretching the arm to meet it.
    // Test reach in torso space since the chest can be wider than tall.
    gripTarget(end, aim, length) {
      preferred.subVectors(aim, end).normalize()
      handle.copy(end).addScaledVector(preferred, length)
      if (reachable(handle)) return handle
      a.getWorldPosition(fallback).sub(end).normalize()
      handle.copy(end).addScaledVector(fallback, length)
      // If the shaft nearly reaches the shoulder itself, tilting the handle
      // slightly down gives the folded elbow room. Flipping it 180° would
      // put the palm beyond the reach of a short arm.
      if (local(handle).length() < minimum) {
        const axis = Math.abs(fallback.y) < 0.9 ? down : pole.set(s, 0, 0)
        fallback.addScaledVector(axis, 0.28).normalize()
        handle.copy(end).addScaledVector(fallback, length)
      }
      if (!reachable(handle)) return handle
      let low = 0,
        high = 1
      for (let n = 0; n < 10; n++) {
        const mid = (low + high) * 0.5
        handle.lerpVectors(preferred, fallback, mid).setLength(length).add(end)
        if (reachable(handle)) high = mid
        else low = mid
      }
      return handle.lerpVectors(preferred, fallback, high).setLength(length).add(end)
    },
    constrain(point, offset) {
      const delta = local(point.add(offset))
      if (delta.lengthSq() > limit ** 2)
        point.copy(torso.localToWorld(delta.setLength(limit).add(a.position)))
      point.sub(offset)
    },
    reach(point, weight, spread = 0.21) {
      const target = local(point)
      const distance = clamp(target.length(), minimum, limit)
      if (target.lengthSq() < 1e-10) return
      target.normalize()
      const along = (distance ** 2 + upper ** 2 - lower ** 2) / (2 * distance)
      // The elbow bends behind and just outside the arm, even if the
      // shoulder rotates while the other character is moving.
      pole.set(spread * s, -0.55, -1)
      pole.addScaledVector(target, -pole.dot(target))
      if (pole.lengthSq() < 1e-7) pole.crossVectors(target, down)
      elbow
        .copy(target)
        .multiplyScalar(along)
        .addScaledVector(pole.normalize(), Math.sqrt(Math.max(0, upper ** 2 - along ** 2)))
      upperAim.setFromUnitVectors(down, pole.copy(elbow).normalize())
      a.quaternion.slerp(upperAim, weight)
      const foreDirection = target
        .multiplyScalar(distance)
        .sub(elbow)
        .normalize()
        .applyQuaternion(upperAim.invert())
      lowerAim.setFromUnitVectors(direction, foreDirection)
      fore.quaternion.slerp(lowerAim, weight)
    },
  }
}

// Find one reachable point for the pair, with a small offset between
// their palm centres. The forward axis follows a rotated sofa as well.
function contact(first, second, weight, hand, down, out) {
  const right = first.hands[hand],
    left = second.hands[1 - hand]
  const a = right.shoulder(),
    b = left.shoulder()
  const span = second.root.position.clone().sub(first.root.position).setY(0).normalize()
  const forward = new V().crossVectors(span, new V(0, 1, 0))
  const scale = Math.min(first.root.scale.y, second.root.scale.y)
  const target = a.lerp(b, 0.5)
  target.y -= down * scale
  target.addScaledVector(forward, out * scale)
  const offset = span.multiplyScalar(-0.036 * scale),
    other = offset.clone().negate()
  for (let n = 0; n < 3; n++) {
    right.constrain(target, offset)
    left.constrain(target, other)
  }
  right.reach(target.clone().add(offset), weight)
  left.reach(target.add(other), weight)
}

// Partners face one another. Raise one pair of hands as the other lowers.
export function danceHands(first, second, weight, sway) {
  if (weight <= 0) return
  contact(first, second, weight, 1, 0.105 + 0.154 * sway, -0.081)
  contact(first, second, weight, 0, 0.105 - 0.154 * sway, 0.081)
}

// In bed the first actor is on the positive local X side. Their inner
// hands meet above the blanket, in front of the reclining shoulders.
export function cuddleHands(first, second, weight) {
  if (weight > 0) contact(first, second, weight, 0, -0.023, -0.285)
}

export function joinHands(first, second, weight, seated = false) {
  if (weight <= 0) return
  contact(first, second, weight, 1, seated ? 0.28 : 0.49, seated ? 0.355 : 0.18)
  first.head.rotation.y += weight * (seated ? 0.23 : 0.49)
  second.head.rotation.y -= weight * (seated ? 0.23 : 0.49)
}

// The planted foot moves opposite the root over one step. The other
// foot returns on a raised arc. Solve hip and knee with fixed bone lengths.
export function stepPose(legs, body, upper, lower, phase, stride, amount, ankle) {
  const u = phase % 1
  const supportZ = (0.5 - u) * stride * amount
  const swingZ = -0.5 * stride * Math.cos(u * Math.PI) * amount
  const lift = 0.115 * Math.sin(u * Math.PI) ** 2 * amount
  const length = upper + lower
  const height =
    Math.min(Math.sqrt(length ** 2 - supportZ ** 2), Math.sqrt(length ** 2 - swingZ ** 2) + lift) -
    0.006 * amount
  body.position.y = height + ankle
  for (const { thigh, shin, foot, s } of legs) {
    const planted = phase % 2 < 1 === (s === 1)
    const drop = planted ? height : height - lift
    const z = planted ? supportZ : swingZ
    const knee = Math.acos(
      clamp((drop ** 2 + z ** 2 - upper ** 2 - lower ** 2) / (2 * upper * lower), -1, 1),
    )
    thigh.rotation.set(0, 0, 0)
    foot.quaternion.identity()
    thigh.rotation.x =
      -Math.atan2(z, drop) - Math.atan2(lower * Math.sin(knee), upper + lower * Math.cos(knee))
    shin.rotation.x = knee
    foot.rotation.x = -(thigh.rotation.x + knee)
  }
}

const up = new V(0, 1, 0)
const facing = new T.Quaternion()
// First rotate the plane of the knee towards the lateral ankle offset.
// Solve within that plane and counter-rotate the shoe to keep it level.
export function solveSteps(legs, scale, upper, lower, frame) {
  const c = Math.cos(frame.yaw),
    s = Math.sin(frame.yaw)
  for (const [i, { thigh, shin, foot }] of legs.entries()) {
    const target = frame.feet[i]
    const dx = target.x - frame.x,
      dz = target.z - frame.z
    const x = (c * dx - s * dz) / scale - thigh.position.x
    const z = (s * dx + c * dz) / scale
    const drop = (frame.height - target.y) / scale
    const h = Math.hypot(x, drop)
    const knee = Math.acos(
      clamp((h * h + z * z - upper * upper - lower * lower) / (2 * upper * lower), -1, 1),
    )
    const angle =
      -Math.atan2(z, h) - Math.atan2(lower * Math.sin(knee), upper + lower * Math.cos(knee))
    thigh.rotation.set(angle, 0, Math.atan2(x, drop), 'ZXY')
    shin.rotation.x = knee
    foot.quaternion
      .copy(thigh.quaternion)
      .multiply(shin.quaternion)
      .invert()
      .multiply(facing.setFromAxisAngle(up, target.yaw - frame.yaw))
  }
}
