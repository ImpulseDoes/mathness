export type Rect = {

  x: number
  y: number
  width: number
  height: number

}

const FALLBACK_INSET = 0.06
const RADIUS = 24
const RADIUS_HELD_UNTIL = 0.8
const FULL_PULL = 0.5
const PULL_SHRINK = 0.25
const ROUNDED_AT_PULL = 0.15
const CLOSE_DISTANCE = 110
const CLOSE_VELOCITY = 700
const CANCEL_VELOCITY = -200

export function getPull(dragY: number, height: number) {

  'worklet'

  return Math.max(0, Math.min(1, dragY / (height * FULL_PULL)))

}

export function shouldClose(dragY: number, velocityY: number) {

  'worklet'

  if (dragY <= 0 || velocityY < CANCEL_VELOCITY) return false

  return dragY > CLOSE_DISTANCE || velocityY > CLOSE_VELOCITY

}

export function getExpandFrame(origin: Rect | null, progress: number, width: number, height: number, dragX: number, dragY: number) {

  'worklet'

  const from = origin ?? {

    x: width * FALLBACK_INSET,
    y: height * FALLBACK_INSET,
    width: width * (1 - FALLBACK_INSET * 2),
    height: height * (1 - FALLBACK_INSET * 2),

  }

  const rest = 1 - progress
  const pull = getPull(dragY, height)
  const startScale = from.width / width
  const openScale = 1 - PULL_SHRINK * pull
  const openX = dragX + (width * (1 - openScale)) / 2
  const scale = startScale * rest + openScale * progress
  const visibleHeight = (from.height * rest + height * openScale * progress) / scale
  const roundness = Math.max(rest / (1 - RADIUS_HELD_UNTIL), pull / ROUNDED_AT_PULL)

  return {

    translateX: from.x * rest + openX * progress - (width * (1 - scale)) / 2,
    translateY: from.y * rest + dragY * progress - (height * (1 - scale)) / 2,
    scale,
    hiddenHeight: height - visibleHeight,
    radius: (RADIUS / startScale) * Math.min(1, roundness),

  }

}