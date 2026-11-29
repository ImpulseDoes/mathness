import { getActivityLevel, type ActivityDay } from '@/lib/activity'

export const CELL_SIZE = 12
export const CELL_STEP = 15
export const CELL_RADIUS = 3.5
export const GRID_HEIGHT = CELL_STEP * 7 - (CELL_STEP - CELL_SIZE)

const FUTURE_OPACITY = 0.06

const levelOpacity = [0.14, 0.34, 0.54, 0.76, 1]

export type ActivityGridProps = {

  weeks: ActivityDay[][]
  selectedDate: string | null
  width: number
  firstVisibleWeek: number

}

export function cellOpacity({ count, isFuture }: ActivityDay) {

  return isFuture ? FUTURE_OPACITY : levelOpacity[getActivityLevel(count)]

}