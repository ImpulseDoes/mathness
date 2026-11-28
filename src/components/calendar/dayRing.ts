export const RING_WIDTH = 3.25
export const THIN_RING_WIDTH = 1.5
export const TODAY_GAP = 3

export const ringOpacity = { logged: 1, missed: 0.3, idle: 0.15 }

export type DayRing = {

  date: string
  x: number
  y: number
  state: keyof typeof ringOpacity
  progress: number
  isToday: boolean

}

export type DayRingsProps = {

  rings: DayRing[]
  radius: number
  width: number
  height: number

}