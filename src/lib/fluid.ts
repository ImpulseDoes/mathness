import { getFluidEdges } from './pager'

const FULL_STRETCH = 0.75
const THINNING = 0.14
const NECK = 0.5

export function getFluidPath(left: number, right: number, radius: number, centerY: number, spanLength: number) {

  'worklet'

  const stretch = Math.min(1, spanLength / FULL_STRETCH)
  const drop = radius * (1 - THINNING * stretch)
  const separation = Math.min(1, (right - left) / (radius * 2))
  const neck = drop * (1 - NECK * stretch * separation ** 2)
  const middle = (left + right) / 2
  const handle = (right - left) / 4
  const top = centerY - drop
  const bottom = centerY + drop

  return [

    `M ${left} ${top}`,
    `C ${left + handle} ${top} ${middle - handle} ${centerY - neck} ${middle} ${centerY - neck}`,
    `C ${middle + handle} ${centerY - neck} ${right - handle} ${top} ${right} ${top}`,
    `A ${drop} ${drop} 0 0 1 ${right} ${bottom}`,
    `C ${right - handle} ${bottom} ${middle + handle} ${centerY + neck} ${middle} ${centerY + neck}`,
    `C ${middle - handle} ${centerY + neck} ${left + handle} ${bottom} ${left} ${bottom}`,
    `A ${drop} ${drop} 0 0 1 ${left} ${top} Z`,

  ].join(' ')

}

export type SlotRect = { x: number, width: number }

export type SlideSpan = { left: number, right: number, stretch: number }

export function getSlideSpan(a: SlotRect | undefined, b: SlotRect | undefined, progress: number): SlideSpan | null {

  'worklet'

  if (!a || !b) return null

  const { head, tail } = getFluidEdges(progress)
  const isMovingRight = b.x >= a.x

  return {

    left: a.x + (b.x - a.x) * (isMovingRight ? tail : head),
    right: a.x + a.width + (b.x + b.width - a.x - a.width) * (isMovingRight ? head : tail),
    stretch: head - tail,

  }

}

export function getSlidePath(span: SlideSpan | null, radius: number, centerY: number) {

  'worklet'

  return span ? getFluidPath(span.left + radius, span.right - radius, radius, centerY, span.stretch) : ''

}

export function getCoverage(span: SlideSpan | null, rect: SlotRect | undefined) {

  'worklet'

  if (!span || !rect || rect.width === 0) return 0

  const covered = Math.min(span.right, rect.x + rect.width) - Math.max(span.left, rect.x)

  return Math.min(1, Math.max(0, covered / rect.width))

}