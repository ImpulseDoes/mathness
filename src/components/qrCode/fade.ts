export const FADE_SOLID_HEIGHT = 156
export const FADE_RAMP_HEIGHT = 250
export const FADE_OVERSCROLL = 160
export const FADE_HEIGHT = FADE_RAMP_HEIGHT + FADE_SOLID_HEIGHT + FADE_OVERSCROLL

const STRENGTH = 0.7
const easedSteps = [[0, 0], [0.15, 0.06], [0.32, 0.22], [0.5, 0.5], [0.68, 0.78], [0.85, 0.94], [1, 1]]

export const fadePositions = [...easedSteps.map(([position]) => position * FADE_RAMP_HEIGHT / FADE_HEIGHT), 1]

export type PageFadeProps = {

  color: string

}

export function fadeColors(hex: string) {

  const value = parseInt(hex.slice(1), 16)
  const rgb = `${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}`

  return [...easedSteps.map(([, amount]) => amount), 1].map((amount) => `rgba(${rgb}, ${amount * STRENGTH})`)

}