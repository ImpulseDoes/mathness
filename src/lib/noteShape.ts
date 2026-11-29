export const NOTE_RADIUS = 26
export const NOTE_BODY_TOP = 16

const TAB_HEIGHT = 10

const TAB_WIDTH = 56
const LIFTED_TAB_WIDTH = 92

export function getNoteShapePath(width: number, height: number, lift: number) {

  'worklet'

  const tabHeight = TAB_HEIGHT + (NOTE_BODY_TOP - TAB_HEIGHT) * lift
  const tabWidth = TAB_WIDTH + (LIFTED_TAB_WIDTH - TAB_WIDTH) * lift
  const top = NOTE_BODY_TOP - tabHeight
  const bodyTop = NOTE_BODY_TOP
  const fillet = Math.min(tabHeight / 2, 8)
  const radius = Math.min(NOTE_RADIUS, width / 2, (height - bodyTop) / 2)
  const left = width / 2 - tabWidth / 2
  const right = width / 2 + tabWidth / 2

  return [

    `M 0 ${bodyTop + radius}`,
    `A ${radius} ${radius} 0 0 1 ${radius} ${bodyTop}`,
    `L ${left - fillet} ${bodyTop}`,
    `A ${fillet} ${fillet} 0 0 0 ${left} ${bodyTop - fillet}`,
    `L ${left} ${top + fillet}`,
    `A ${fillet} ${fillet} 0 0 1 ${left + fillet} ${top}`,
    `L ${right - fillet} ${top}`,
    `A ${fillet} ${fillet} 0 0 1 ${right} ${top + fillet}`,
    `L ${right} ${bodyTop - fillet}`,
    `A ${fillet} ${fillet} 0 0 0 ${right + fillet} ${bodyTop}`,
    `L ${width - radius} ${bodyTop}`,
    `A ${radius} ${radius} 0 0 1 ${width} ${bodyTop + radius}`,
    `L ${width} ${height - radius}`,
    `A ${radius} ${radius} 0 0 1 ${width - radius} ${height}`,
    `L ${radius} ${height}`,
    `A ${radius} ${radius} 0 0 1 0 ${height - radius} Z`,

  ].join(' ')

}

export function getMorphPath(x: number, y: number, width: number, height: number, radius: number, tab: number) {

  'worklet'

  const r = Math.min(radius, width / 2, height / 2)
  const right = x + width
  const bottom = y + height
  const tabHeight = Math.min(NOTE_BODY_TOP, TAB_HEIGHT * tab)

  if (tabHeight < 1 || width < TAB_WIDTH * 2) {

    return [

      `M ${x} ${y + r}`,
      `A ${r} ${r} 0 0 1 ${x + r} ${y}`,
      `L ${right - r} ${y}`,
      `A ${r} ${r} 0 0 1 ${right} ${y + r}`,
      `L ${right} ${bottom - r}`,
      `A ${r} ${r} 0 0 1 ${right - r} ${bottom}`,
      `L ${x + r} ${bottom}`,
      `A ${r} ${r} 0 0 1 ${x} ${bottom - r} Z`,

    ].join(' ')

  }

  const tabWidth = TAB_WIDTH * Math.min(1, tab) + Math.max(0, tab - 1) * (LIFTED_TAB_WIDTH - TAB_WIDTH)
  const fillet = Math.min(tabHeight / 2, 8)
  const center = x + width / 2
  const left = center - tabWidth / 2
  const tabRight = center + tabWidth / 2
  const top = y - tabHeight

  return [

    `M ${x} ${y + r}`,
    `A ${r} ${r} 0 0 1 ${x + r} ${y}`,
    `L ${left - fillet} ${y}`,
    `A ${fillet} ${fillet} 0 0 0 ${left} ${y - fillet}`,
    `L ${left} ${top + fillet}`,
    `A ${fillet} ${fillet} 0 0 1 ${left + fillet} ${top}`,
    `L ${tabRight - fillet} ${top}`,
    `A ${fillet} ${fillet} 0 0 1 ${tabRight} ${top + fillet}`,
    `L ${tabRight} ${y - fillet}`,
    `A ${fillet} ${fillet} 0 0 0 ${tabRight + fillet} ${y}`,
    `L ${right - r} ${y}`,
    `A ${r} ${r} 0 0 1 ${right} ${y + r}`,
    `L ${right} ${bottom - r}`,
    `A ${r} ${r} 0 0 1 ${right - r} ${bottom}`,
    `L ${x + r} ${bottom}`,
    `A ${r} ${r} 0 0 1 ${x} ${bottom - r} Z`,

  ].join(' ')

}