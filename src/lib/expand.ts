export type Rect = {

  x: number
  y: number
  width: number
  height: number

}

const FALLBACK_INSET = 0.06
const RADIUS = 24
const RADIUS_HELD_UNTIL = 0.8

export function getExpandFrame(origin: Rect | null, progress: number, width: number, height: number) {

  'worklet'

  const from = origin ?? {

    x: width * FALLBACK_INSET,
    y: height * FALLBACK_INSET,
    width: width * (1 - FALLBACK_INSET * 2),
    height: height * (1 - FALLBACK_INSET * 2),

  }

  const rest = 1 - progress
  const startScale = from.width / width
  const scale = startScale * rest + progress
  const visibleHeight = (from.height * rest + height * progress) / scale

  return {

    translateX: from.x * rest - (width * (1 - scale)) / 2,
    translateY: from.y * rest - (height * (1 - scale)) / 2,
    scale,
    hiddenHeight: height - visibleHeight,
    radius: (RADIUS / startScale) * Math.min(1, rest / (1 - RADIUS_HELD_UNTIL)),

  }

}