import { useRef } from 'react'
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated'

type FluidIndicatorProps = {

  width: number | '100%'
  height: number
  color: string
  path: SharedValue<string>

}

export function FluidIndicator({ width, height, color, path }: FluidIndicatorProps) {

  const element = useRef<SVGPathElement>(null)

  useAnimatedReaction(

    () => path.get(),
    (value) => element.current?.setAttribute('d', value),

  )

  return (

    <svg width={width} height={height} style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden>
      <path ref={element} fill={color} />
    </svg>
  )
}