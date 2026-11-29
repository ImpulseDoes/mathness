import { useRef } from 'react'
import { useAnimatedReaction } from 'react-native-reanimated'
import type { DialArtProps } from './dialArt'

export function DialArt({ size, fg, bg, band, hatch, face, ticks, track, arc, needle }: DialArtProps) {

  const trackElement = useRef<SVGPathElement>(null)
  const arcElement = useRef<SVGPathElement>(null)
  const needleElement = useRef<SVGPathElement>(null)

  useAnimatedReaction(

    () => [track.get(), arc.get(), needle.get()],
    ([trackPath, arcPath, needlePath]) => {

      trackElement.current?.setAttribute('d', trackPath)
      arcElement.current?.setAttribute('d', arcPath)
      needleElement.current?.setAttribute('d', needlePath)

    },

  )

  return (

    <svg width={size} height={size} style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden>
      <path d={band} fill={fg} fillOpacity={0.07} />
      <path d={hatch} fill={fg} fillOpacity={0.14} />
      <path ref={trackElement} fill={fg} fillOpacity={0.2} />
      <path ref={arcElement} fill={fg} />
      <path d={face} fill={fg} />
      <path d={ticks} fill={bg} />
      <path ref={needleElement} fill={bg} />
    </svg>
  )
}