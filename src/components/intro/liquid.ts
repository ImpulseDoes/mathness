export const INTRO_BACKGROUND = '#020309'
export const SHEET_DELAYS = [0.2, 0.1, 0]

const SHEET_SPAN = 0.8
const COLUMN_LAGS = [0.22, 0, 0.3, 0.1]
const MAX_LAG = 0.2
const MAX_DELAY = 0.2
const LOGO_LAG = 0.10

function easeInOut(value: number) {

  'worklet'

  return value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2

}

function clamp(value: number) {

  'worklet'

  return Math.min(1, Math.max(0, value))

}

function columnY(progress: number, delay: number, lag: number, height: number) {

  'worklet'

  const sheetProgress = clamp((progress - delay) / SHEET_SPAN)

  return height * (1 - easeInOut(clamp(sheetProgress * (1 + MAX_LAG) - lag)))

}

function edgePath(progress: number, delay: number, width: number, height: number, isReversed: boolean) {

  'worklet'

  const last = COLUMN_LAGS.length - 1
  const step = width / last
  let path = ''

  for (let index = 1; index <= last; index++) {

    const from = isReversed ? last - index + 1 : index - 1
    const to = isReversed ? last - index : index
    const middleX = ((from + to) / 2) * step
    const toY = columnY(progress, delay, COLUMN_LAGS[to], height)

    path += ` C ${middleX} ${columnY(progress, delay, COLUMN_LAGS[from], height)} ${middleX} ${toY} ${to * step} ${toY}`

  }

  return path

}

export function liquidCrestY(reveal: number, height: number) {

  'worklet'

  return columnY(reveal, 0, 0, height)

}

export function liquidCarryY(enter: number, distance: number) {

  'worklet'

  return columnY(enter, MAX_DELAY, LOGO_LAG, distance)

}

export function liquidSheetPath(enter: number, reveal: number, delay: number, width: number, height: number) {

  'worklet'

  const enterDelay = MAX_DELAY - delay
  const topLeftY = columnY(enter, enterDelay, COLUMN_LAGS[0], height)
  const bottomRightY = columnY(reveal, delay, COLUMN_LAGS[COLUMN_LAGS.length - 1], height)
  const topEdge = edgePath(enter, enterDelay, width, height, false)
  const bottomEdge = edgePath(reveal, delay, width, height, true)

  return `M 0 ${topLeftY}${topEdge} L ${width} ${bottomRightY}${bottomEdge} Z`

}