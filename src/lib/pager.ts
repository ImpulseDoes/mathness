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

const FLUID_LEAD = 1.6

export function getFluidEdges(progress: number) {

  'worklet'

  const p = Math.min(1, Math.max(0, progress))

  return { head: 1 - (1 - p) ** FLUID_LEAD, tail: p ** FLUID_LEAD }

}

export function getFluidSpan(from: number, to: number, progress: number) {

  'worklet'

  const { head: lead, tail: lag } = getFluidEdges(progress)
  const head = from + (to - from) * lead
  const tail = from + (to - from) * lag

  return { start: Math.min(head, tail), end: Math.max(head, tail) }

}