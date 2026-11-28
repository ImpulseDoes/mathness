import { useAppTheme } from '@/theme/appTheme'
import { CELL_RADIUS, CELL_SIZE, CELL_STEP, GRID_HEIGHT, cellOpacity, type ActivityGridProps } from './grid'

export function ActivityGrid({ weeks, selectedDate, width }: ActivityGridProps) {

  const { fg } = useAppTheme()

  return (

    <svg width={width} height={GRID_HEIGHT} style={{ display: 'block', pointerEvents: 'none' }} aria-hidden>
      {weeks.map((days, week) => days.map((day) => {

        const cell = { x: week * CELL_STEP, y: day.row * CELL_STEP, width: CELL_SIZE, height: CELL_SIZE, rx: CELL_RADIUS }

        return (

          <g key={day.date}>
            <rect {...cell} fill={fg} opacity={cellOpacity(day)} />
            {day.date === selectedDate && <rect {...cell} fill="none" stroke="#fb923c" strokeWidth={2} />}
          </g>

        )

      }))}
    </svg>
  )
}