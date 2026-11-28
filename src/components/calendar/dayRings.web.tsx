import { useAppTheme } from '@/theme/appTheme'
import { RING_WIDTH, THIN_RING_WIDTH, TODAY_GAP, ringOpacity, type DayRingsProps } from './dayRing'

export function DayRings({ rings, radius, width, height }: DayRingsProps) {

  const { palette, fg } = useAppTheme()

  return (

    <svg width={width} height={height} fill="none" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden>
      {rings.map((ring) => (

        <g key={ring.date}>

          <circle
            cx={ring.x}
            cy={ring.y}
            r={radius}
            stroke={ring.state === 'logged' ? palette.accent : fg}
            strokeWidth={ring.state === 'logged' ? RING_WIDTH : THIN_RING_WIDTH}
            opacity={ringOpacity[ring.state]}
          />

          {ring.isToday && <circle cx={ring.x} cy={ring.y} r={radius - RING_WIDTH / 2 - TODAY_GAP} fill={fg} />}

          {ring.progress > 0 && (

            <circle
              cx={ring.x}
              cy={ring.y}
              r={radius}
              stroke={fg}
              strokeWidth={RING_WIDTH}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={`${ring.progress} 1`}
              transform={`rotate(-90 ${ring.x} ${ring.y})`}
            />

          )}

        </g>

      ))}
    </svg>
  )
}