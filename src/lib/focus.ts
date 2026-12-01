export const MINUTE_MS = 60_000
export const DIAL_MINUTES = 60
export const DIAL_MS = DIAL_MINUTES * MINUTE_MS
export const DIAL_SECONDS = 60

const TURN = Math.PI * 2
const SAMPLE = (3 * Math.PI) / 180
const CAP_STEPS = 14
const ARC_PARTS = 3

export type DialGeometry = {

  center: number
  bandOuter: number
  bandInner: number
  arcRadius: number
  arcThickness: number
  faceOuter: number
  faceInner: number

}

export function getDialGeometry(size: number): DialGeometry {

  const center = size / 2
  const bandOuter = center
  const bandInner = center - size * 0.15
  const faceOuter = bandInner - size * 0.025
  const faceInner = faceOuter - size * 0.09

  return { center, bandOuter, bandInner, arcRadius: (bandOuter + bandInner) / 2, arcThickness: (bandOuter - bandInner) * 0.84, faceOuter, faceInner }

}

export function getPlannedMs(minutes: number, seconds: number) {

  return Math.min(DIAL_MS, minutes * MINUTE_MS + seconds * 1000)

}

export function formatClock(ms: number) {

  const total = Math.ceil(Math.max(0, ms) / 1000)

  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`

}

function point(center: number, radius: number, angle: number) {

  'worklet'

  return `${center + radius * Math.sin(angle)} ${center - radius * Math.cos(angle)}`

}

function circle(center: number, radius: number, sweep: 0 | 1) {

  return `M${center} ${center - radius}A${radius} ${radius} 0 1 ${sweep} ${center} ${center + radius}A${radius} ${radius} 0 1 ${sweep} ${center} ${center - radius}Z`

}

export function getRingPath(center: number, outer: number, inner: number) {

  return circle(center, outer, 1) + circle(center, inner, 0)

}

export function getTicksPath(center: number, outer: number, inner: number, count: number, width: number, majorEvery = 0, minorInset = 0) {

  return Array.from({ length: count }, (_, index) => {

    const angle = (index / count) * TURN
    const start = majorEvery > 0 && index % majorEvery === 0 ? inner : inner + minorInset
    const dx = (Math.cos(angle) * width) / 2
    const dy = (Math.sin(angle) * width) / 2
    const [ax, ay] = [center + outer * Math.sin(angle), center - outer * Math.cos(angle)]
    const [bx, by] = [center + start * Math.sin(angle), center - start * Math.cos(angle)]

    return `M${ax - dx} ${ay - dy}L${ax + dx} ${ay + dy}L${bx + dx} ${by + dy}L${bx - dx} ${by - dy}Z`

  }).join('')

}

export function getCapsulePath({ center, arcRadius, arcThickness }: DialGeometry, fraction: number) {

  'worklet'

  if (fraction <= 0.0005) return ''

  const angle = Math.min(fraction, 0.9999) * TURN
  const cap = arcThickness / 2
  const outer = arcRadius + cap
  const inner = arcRadius - cap
  const isLarge = angle > Math.PI ? 1 : 0

  return [

    `M${point(center, outer, 0)}`,
    `A${outer} ${outer} 0 ${isLarge} 1 ${point(center, outer, angle)}`,
    `A${cap} ${cap} 0 0 1 ${point(center, inner, angle)}`,
    `A${inner} ${inner} 0 ${isLarge} 0 ${point(center, inner, 0)}`,
    `A${cap} ${cap} 0 0 1 ${point(center, outer, 0)}Z`,

  ].join('')

}

function getArc(center: number, radius: number, from: number, to: number) {

  'worklet'

  const sweep = to > from ? 1 : 0
  let arc = ''

  for (let part = 1; part <= ARC_PARTS; part++) arc += `A${radius} ${radius} 0 0 ${sweep} ${point(center, radius, from + ((to - from) * part) / ARC_PARTS)}`

  return arc

}

function offset(x: number, y: number) {

  'worklet'

  return `${x.toFixed(2)} ${y.toFixed(2)}`

}

export function getLiquidArcPath({ center, arcRadius, arcThickness }: DialGeometry, fraction: number, stretch: number) {

  'worklet'

  if (fraction <= 0.0005) return ''

  const head = Math.min(fraction, 0.9999) * TURN
  const cap = arcThickness / 2
  const grow = Math.max(0, Math.min(1, stretch))
  const squash = Math.max(0, Math.min(1, -stretch))
  const neckSpan = Math.min(head, (cap * 3.2) / arcRadius)
  const body = head - neckSpan
  const steps = Math.max(2, Math.ceil(neckSpan / SAMPLE))
  const outer: string[] = []
  const inner: string[] = []

  for (let index = 0; index <= steps; index++) {

    const into = index / steps
    const angle = body + neckSpan * into
    const neck = Math.sin(Math.PI * into) * 0.34 * grow
    const bulge = into * into * 0.12 * squash
    const width = cap * (1 - neck + bulge)

    outer.push(point(center, arcRadius + width, angle))
    inner.push(point(center, arcRadius - width, angle))

  }

  const headWidth = cap * (1 + 0.12 * squash)
  const headLength = cap * (1 + 1.1 * grow - 0.35 * squash)
  const [headX, headY] = [center + arcRadius * Math.sin(head), center - arcRadius * Math.cos(head)]
  const [normalX, normalY, tangentX, tangentY] = [Math.sin(head), -Math.cos(head), Math.cos(head), Math.sin(head)]
  const headCap: string[] = []

  for (let index = 1; index < CAP_STEPS; index++) {

    const phi = (Math.PI * index) / CAP_STEPS

    headCap.push(offset(headX + normalX * headWidth * Math.cos(phi) + tangentX * headLength * Math.sin(phi), headY + normalY * headWidth * Math.cos(phi) + tangentY * headLength * Math.sin(phi)))

  }

  const start = point(center, arcRadius + cap, 0)

  return [

    `M${start}`,
    body > 0 ? getArc(center, arcRadius + cap, 0, body) : '',
    `L${[...outer, ...headCap, ...inner.reverse()].join('L')}`,
    body > 0 ? getArc(center, arcRadius - cap, body, 0) : '',
    `A${cap} ${cap} 0 0 1 ${start}Z`,

  ].join('')

}

export function getNeedlePath({ center, bandInner, faceOuter, faceInner }: DialGeometry) {

  const half = (faceOuter - faceInner) * 0.15
  const top = center - (faceOuter + bandInner) / 2
  const tip = center - faceInner + (faceOuter - faceInner) * 0.1
  const waist = top + (tip - top) * 0.55

  return `M${center - half} ${top}A${half} ${half} 0 0 1 ${center + half} ${top}L${center + half * 0.35} ${waist}L${center} ${tip}L${center - half * 0.35} ${waist}Z`

}

export function getCoveredUntil({ arcRadius, arcThickness }: DialGeometry, fraction: number) {

  'worklet'

  if (fraction <= 0.0005) return -1

  return fraction * DIAL_MINUTES + ((arcThickness / 2) / arcRadius / TURN) * DIAL_MINUTES * 0.6

}

export function getDialMinutes(center: number, x: number, y: number, previous: number) {

  'worklet'

  const angle = (Math.atan2(x - center, center - y) + TURN) % TURN
  const minutes = Math.round((angle / TURN) * DIAL_MINUTES)

  if (Math.abs(minutes - previous) > DIAL_MINUTES / 2) return previous > DIAL_MINUTES / 2 ? DIAL_MINUTES : 1

  return Math.min(DIAL_MINUTES, Math.max(1, minutes))

}

export function getDialDistance(center: number, x: number, y: number) {

  'worklet'

  return Math.hypot(x - center, y - center)

}

export function getDialAngle(center: number, x: number, y: number) {

  'worklet'

  return (Math.atan2(x - center, center - y) + TURN) % TURN

}