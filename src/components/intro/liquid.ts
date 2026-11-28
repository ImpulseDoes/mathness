export const INTRO_BACKGROUND = '#020309'
export const SHEET_DELAYS = [0.2, 0.1, 0]

const SHEET_SPAN = 0.8
const COLUMN_LAGS = [0.22, 0, 0.3, 0.1]
const MAX_LAG = 0.3

function easeInOut(value: number) {

  'worklet'

  return value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2

}

function clamp(value: number) {

  'worklet'

  return Math.min(1, Math.max(0, value))

}

function columnY(reveal: number, delay: number, lag: number, height: number) {

  'worklet'

  const progress = clamp((reveal - delay) / SHEET_SPAN)

  return height * (1 - easeInOut(clamp(progress * (1 + MAX_LAG) - lag)))

}

export function liquidCrestY(reveal: number, height: number) {

  'worklet'

  return columnY(reveal, 0, 0, height)

}

export function liquidSheetPath(reveal: number, delay: number, width: number, height: number) {

  'worklet'

  const step = width / (COLUMN_LAGS.length - 1)
  let path = `M 0 0 L 0 ${columnY(reveal, delay, COLUMN_LAGS[0], height)}`

  for (let index = 1; index < COLUMN_LAGS.length; index++) {

    const x = step * index
    const middleX = x - step / 2
    const previousY = columnY(reveal, delay, COLUMN_LAGS[index - 1], height)
    const y = columnY(reveal, delay, COLUMN_LAGS[index], height)

    path += ` C ${middleX} ${previousY} ${middleX} ${y} ${x} ${y}`

  }

  return `${path} L ${width} 0 Z`

}