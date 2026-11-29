export const NOTE_RADIUS = 26
export const NOTE_BODY_TOP = 16
export const TAB_HEIGHT = 10
export const TAB_WIDTH = 56
export const SHEET_RADIUS = 32

const LIFTED_TAB_WIDTH = 92
const FALLBACK_SCALE = 0.86

export type Box = { x: number, y: number, width: number, height: number }

type MorphOrigin = Box & { isRound: boolean }

export function getNoteTab(lift: number) {

  'worklet'

  const height = TAB_HEIGHT + (NOTE_BODY_TOP - TAB_HEIGHT) * lift
  const width = TAB_WIDTH + (LIFTED_TAB_WIDTH - TAB_WIDTH) * lift

  return { width, height, fillet: Math.max(0, Math.min(height / 2, 8)) }

}

export function getFilletImage(color: string, side: '0%' | '100%') {

  return `radial-gradient(ellipse 100% 100% at ${side} 0%, ${color}00 96%, ${color} 100%)`

}

export function getMorphFrame(origin: MorphOrigin | null, offset: { x: number, y: number }, sheet: Box, progress: number) {

  'worklet'

  const horizontal = 1 - (1 - progress) ** 1.4
  const vertical = progress ** 1.3

  if (!origin) {

    const scale = FALLBACK_SCALE + (1 - FALLBACK_SCALE) * horizontal
    const width = sheet.width * scale
    const height = sheet.height * scale

    return {

      x: sheet.x + (sheet.width - width) / 2,
      y: sheet.y + (sheet.height - height) / 2,
      width,
      height,
      radius: Math.min(SHEET_RADIUS, width / 2, height / 2),
      tabWidth: 0,
      tabHeight: 0,

    }

  }

  const tabTop = origin.isRound ? 0 : NOTE_BODY_TOP
  const fromX = origin.x - offset.x
  const fromY = origin.y - offset.y + tabTop
  const fromHeight = origin.height - tabTop
  const fromRadius = origin.isRound ? origin.width / 2 : NOTE_RADIUS
  const width = origin.width + (sheet.width - origin.width) * horizontal
  const height = fromHeight + (sheet.height - fromHeight) * vertical
  const tab = origin.isRound ? 0 : (1 - progress) * (1 + Math.sin(progress * Math.PI) * 0.8)
  const tabHeight = Math.min(NOTE_BODY_TOP, TAB_HEIGHT * tab)
  const hasTab = tabHeight >= 1 && width >= TAB_WIDTH * 2

  return {

    x: fromX + (sheet.x - fromX) * horizontal,
    y: fromY + (sheet.y - fromY) * vertical,
    width,
    height,
    radius: Math.min(fromRadius + (SHEET_RADIUS - fromRadius) * horizontal, width / 2, height / 2),
    tabWidth: hasTab ? TAB_WIDTH * Math.min(1, tab) + Math.max(0, tab - 1) * (LIFTED_TAB_WIDTH - TAB_WIDTH) : 0,
    tabHeight: hasTab ? tabHeight : 0,

  }

}

export function getScaledBox({ x, y, width, height, radius }: Box & { radius: number }, baseWidth: number, baseHeight: number) {

  'worklet'

  const scale = width / baseWidth

  return {

    scale,
    translateX: x - (baseWidth * (1 - scale)) / 2,
    translateY: y - (baseHeight * (1 - scale)) / 2,
    hiddenHeight: Math.max(0, baseHeight - height / scale),
    radius: radius / scale,

  }

}