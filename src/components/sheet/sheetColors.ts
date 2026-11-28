import type { Palette } from '@/theme/palettes'

export const SHEET_GRADIENT_LENGTH = 1.4

export function getSheetColors(palette: Palette, isDark: boolean) {

  return isDark ? [palette.dark.stops[2], palette.dark.stops[1]] : [palette.light.stops[1], palette.light.stops[2]]

}