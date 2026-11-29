const OVERSCROLL_LIMIT = 0.3
const FLING_VELOCITY = 500
const COMMIT_PROGRESS = 0.4

type Grab = {

  from: number
  to: number
  offset: number

}

export function getGrabOffset(from: number, to: number, progress: number) {

  'worklet'

  return Math.sign(to - from) * progress

}

export function getDrag({ from, to, offset }: Grab, delta: number, count: number) {

  'worklet'

  const position = offset + delta
  const direction = position < 0 ? -1 : 1
  const target = Math.sign(to - from) === direction ? to : from + direction

  if (target >= 0 && target < count) return { to: target, progress: Math.min(1, Math.abs(position)), overscroll: 0 }

  const distance = Math.abs(position)

  return { to: from, progress: 0, overscroll: (-direction * OVERSCROLL_LIMIT * distance) / (distance + 1) }

}

export function shouldCommit(from: number, to: number, progress: number, velocityX: number) {

  'worklet'

  const speed = -velocityX * Math.sign(to - from)

  if (from === to) return false

  return speed > FLING_VELOCITY || (progress > COMMIT_PROGRESS && speed > -FLING_VELOCITY)

}

export function getPageDistance(index: number, from: number, to: number, progress: number) {

  'worklet'

  const direction = Math.sign(to - from)

  if (index === from) return -direction * progress
  if (index === to) return direction * (1 - progress)

  return null

}

export function getFluidSpan(from: number, to: number, progress: number) {

  'worklet'

  const head = from + (to - from) * (1 - (1 - progress) ** 3)
  const tail = from + (to - from) * progress ** 3

  return { start: Math.min(head, tail), end: Math.max(head, tail) }

}