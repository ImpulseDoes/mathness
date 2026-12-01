import { Easing } from 'react-native-reanimated'

export type MorphRect = { x: number, y: number, width: number, height: number }

export const MORPH_MS = 1100
export const REDUCED_MORPH_MS = 300

const SETTLE = Easing.bezierFn(0.65, 0, 0.3, 1.2)
const TRAVEL_END = 0.5
const WOBBLE = 16
const WOBBLE_HZ = 3.2
const DECAY = 3.6
const SWELL = 36
const STRETCH = 0.06
const KAPPA = 0.5523

export function ramp(t: number, start: number, end: number) {

  'worklet'

  return Math.min(1, Math.max(0, (t - start) / (end - start)))

}

function mix(from: number, to: number, progress: number) {

  'worklet'

  return from + (to - from) * progress

}

function side(x0: number, y0: number, x1: number, y1: number, nx: number, ny: number, bulge: number) {

  'worklet'

  const push = bulge / 0.75
  const dx = (x1 - x0) / 3
  const dy = (y1 - y0) / 3

  return `C ${x0 + dx + nx * push} ${y0 + dy + ny * push} ${x1 - dx + nx * push} ${y1 - dy + ny * push} ${x1} ${y1}`

}

export function getMorphPath(from: MorphRect, to: MorphRect, fromRadius: number, toRadius: number, t: number) {

  'worklet'

  const travel = SETTLE(ramp(t, 0, TRAVEL_END))
  const swell = Math.sin(Math.PI * travel)
  const seconds = (t * MORPH_MS) / 1000
  const wobble = WOBBLE * Math.exp(-seconds * DECAY) * Math.sin(2 * Math.PI * WOBBLE_HZ * seconds)

  const width = mix(from.width, to.width, travel) * (1 - STRETCH * swell)
  const height = mix(from.height, to.height, travel) * (1 + STRETCH * swell)
  const centerX = mix(from.x + from.width / 2, to.x + to.width / 2, travel)
  const centerY = mix(from.y + from.height / 2, to.y + to.height / 2, travel)

  const left = centerX - width / 2
  const right = centerX + width / 2
  const top = centerY - height / 2
  const bottom = centerY + height / 2
  const radius = Math.min(mix(fromRadius, toRadius, travel) + SWELL * swell, width / 2, height / 2)
  const handle = radius * (1 - KAPPA)
  const across = -wobble * 0.8

  return [

    `M ${left + radius} ${top}`,
    side(left + radius, top, right - radius, top, 0, -1, wobble),
    `C ${right - handle} ${top} ${right} ${top + handle} ${right} ${top + radius}`,
    side(right, top + radius, right, bottom - radius, 1, 0, across),
    `C ${right} ${bottom - handle} ${right - handle} ${bottom} ${right - radius} ${bottom}`,
    side(right - radius, bottom, left + radius, bottom, 0, 1, wobble),
    `C ${left + handle} ${bottom} ${left} ${bottom - handle} ${left} ${bottom - radius}`,
    side(left, bottom - radius, left, top + radius, -1, 0, across),
    `C ${left} ${top + handle} ${left + handle} ${top} ${left + radius} ${top} Z`,

  ].join(' ')

}