import { useRef } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { useAnimatedReaction } from 'react-native-reanimated'
import type { DialArtProps } from './dialArt'

export function DialArt({ size, fg, bg, accent, band, hatch, face, ticks, needle, track, arc, wheelStyle }: DialArtProps) {

  const trackElement = useRef<SVGPathElement>(null)
  const arcElement = useRef<SVGPathElement>(null)

  useAnimatedReaction(

    () => [track.get(), arc.get()],
    ([trackPath, arcPath]) => {

      trackElement.current?.setAttribute('d', trackPath)
      arcElement.current?.setAttribute('d', arcPath)

    },

  )

  return (

    <Animated.View pointerEvents="none" style={{ position: 'absolute', width: size, height: size }}>

      <svg width={size} height={size} style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden>
        <path d={band} fill={fg} fillOpacity={0.07} />
        <path d={hatch} fill={fg} fillOpacity={0.14} />
        <path ref={trackElement} fill={fg} fillOpacity={0.2} />
        <path ref={arcElement} fill={fg} />
        <path d={face} fill={fg} />
      </svg>

      <Animated.View style={[StyleSheet.absoluteFill, wheelStyle]}>
        <svg width={size} height={size} style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden>
          <path d={ticks} fill={bg} />
        </svg>
      </Animated.View>

      <svg width={size} height={size} style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden>
        <path d={needle} fill={accent} />
      </svg>

    </Animated.View>
  )
}