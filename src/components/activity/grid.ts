import { getActivityLevel, type ActivityDay } from '@/lib/activity'
import type { Palette } from '@/theme/palettes'

export const CELL_SIZE = 12
export const CELL_STEP = 15
export const CELL_RADIUS = 3.5
export const GRID_HEIGHT = CELL_STEP * 7 - (CELL_STEP - CELL_SIZE)

export type ActivityGridProps = {

  weeks: ActivityDay[][]
  selectedDate: string | null
  width: number
  firstVisibleWeek: number

}

export type CellColors = {

  levels: string[]
  future: string

}

function rgba(hex: string, alpha: number) {

  const value = parseInt(hex.slice(1), 16)

  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`

}

export function getCellColors(palette: Palette, isDark: boolean): CellColors {

  if (isDark) {

    const glow = (alpha: number) => `rgba(${palette.dark.glow}, ${alpha})`

    return {

      levels: [glow(0.1), rgba(palette.dark.stops[3], 0.55), rgba(palette.dark.stops[3], 1), glow(0.75), glow(1)],
      future: glow(0.04),

    }
  }

  return {

    levels: [rgba(palette.dark.stops[2], 0.08), rgba(palette.light.stops[3], 0.75), rgba(palette.accent, 0.75), rgba(palette.dark.stops[2], 0.8), rgba(palette.dark.stops[1], 1)],
    future: rgba(palette.dark.stops[2], 0.03),

  }
}

export function getCellColor({ count, isFuture }: ActivityDay, colors: CellColors) {

  return isFuture ? colors.future : colors.levels[getActivityLevel(count)]

}