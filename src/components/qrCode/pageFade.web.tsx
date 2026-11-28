import { FADE_HEIGHT, fadeColors, fadePositions, type PageFadeProps } from './fade'

export function PageFade({ color }: PageFadeProps) {

  const stops = fadeColors(color).map((stop, index) => `${stop} ${fadePositions[index] * 100}%`)

  return <div style={{ width: '100%', height: FADE_HEIGHT, pointerEvents: 'none', backgroundImage: `linear-gradient(${stops.join(', ')})` }} />

}