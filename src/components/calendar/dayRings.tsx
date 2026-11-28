import { Canvas, Circle, Path } from '@shopify/react-native-skia'
import { useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { useAppTheme } from '@/theme/appTheme'
import { RING_WIDTH, THIN_RING_WIDTH, TODAY_GAP, ringOpacity, type DayRing, type DayRingsProps } from './dayRing'

const STAGGER = 0.6

type ProgressArcProps = {

  ring: DayRing
  radius: number
  order: number
  color: string
  reveal: SharedValue<number>

}

function ProgressArc({ ring: { x, y, progress }, radius, order, color, reveal }: ProgressArcProps) {

  const circle = `M ${x} ${y - radius} A ${radius} ${radius} 0 0 1 ${x} ${y + radius} A ${radius} ${radius} 0 0 1 ${x} ${y - radius}`

  const end = useDerivedValue(() => {

    const local = Math.max(0, Math.min(1, reveal.get() * (1 + STAGGER) - order * STAGGER))

    return progress * (1 - (1 - local) ** 3)

  })

  return <Path path={circle} style="stroke" strokeWidth={RING_WIDTH} strokeCap="round" color={color} start={0} end={end} />

}

export function DayRings({ rings, radius, width, height, reveal }: DayRingsProps & { reveal: SharedValue<number> }) {

  const { palette, fg } = useAppTheme()

  return (

    <Canvas pointerEvents="none" style={{ position: 'absolute', width, height }}>
      {rings.map((ring, index) => (

        <Circle
          key={`${index}-base`}
          cx={ring.x}
          cy={ring.y}
          r={radius}
          style="stroke"
          strokeWidth={ring.state === 'logged' ? RING_WIDTH : THIN_RING_WIDTH}
          color={ring.state === 'logged' ? palette.accent : fg}
          opacity={ringOpacity[ring.state]}
        />

      ))}

      {rings.map((ring, index) => ring.isToday && (

        <Circle key={`${index}-today`} cx={ring.x} cy={ring.y} r={radius - RING_WIDTH / 2 - TODAY_GAP} color={fg} />

      ))}

      {rings.map((ring, index) => ring.progress > 0 && (

        <ProgressArc key={`${index}-progress`} ring={ring} radius={radius} order={index / rings.length} color={fg} reveal={reveal} />

      ))}
    </Canvas>
  )
}