import { useAppTheme } from '@/theme/appTheme'
import { CELL_RADIUS, CELL_SIZE, CELL_STEP, GRID_HEIGHT, getCellColor, getCellColors, type ActivityGridProps } from './grid'

export function ActivityGrid({ weeks, selectedDate, width }: ActivityGridProps) {

  const { fg, palette, isDark } = useAppTheme()
  const colors = getCellColors(palette, isDark)

  return (

    <svg width={width} height={GRID_HEIGHT} style={{ display: 'block', pointerEvents: 'none', overflow: 'visible' }} aria-hidden>
      {weeks.map((days, week) => days.map((day) => {

        const cell = { x: week * CELL_STEP, y: day.row * CELL_STEP, width: CELL_SIZE, height: CELL_SIZE, rx: CELL_RADIUS }

        return (

          <g key={day.date}>
            <rect {...cell} fill={getCellColor(day, colors)} />
            {day.date === selectedDate && <rect x={cell.x - 1.5} y={cell.y - 1.5} width={CELL_SIZE + 3} height={CELL_SIZE + 3} rx={CELL_RADIUS + 1.5} fill="none" stroke={fg} strokeWidth={1.5} />}
          </g>

        )

      }))}
    </svg>
  )
}