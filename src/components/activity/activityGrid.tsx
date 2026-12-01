import { Canvas, Group, RoundedRect } from '@shopify/react-native-skia'
import { useEffect } from 'react'
import { Easing, useDerivedValue, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import type { ActivityDay } from '@/lib/activity'
import { useAppTheme } from '@/theme/appTheme'
import { CELL_RADIUS, CELL_SIZE, CELL_STEP, GRID_HEIGHT, getCellColor, getCellColors, type ActivityGridProps, type CellColors } from './grid'

const ANIMATED_COLUMNS = 26
const COLUMN_STAGGER_MS = 16
const FADE_MS = 240
const REVEAL_MS = ANIMATED_COLUMNS * COLUMN_STAGGER_MS + FADE_MS
const SELECTION_WIDTH = 1.5
const SELECTION_OFFSET = 1.5
const EDGE = SELECTION_OFFSET + SELECTION_WIDTH

type WeekColumnProps = {

  days: ActivityDay[]
  x: number
  order: number
  selectedDate: string | null
  fg: string
  colors: CellColors
  elapsed: SharedValue<number>

}

function WeekColumn({ days, x, order, selectedDate, fg, colors, elapsed }: WeekColumnProps) {

  const opacity = useDerivedValue(() => Math.max(0, Math.min(1, (elapsed.get() - order * COLUMN_STAGGER_MS) / FADE_MS)))

  return (

    <Group opacity={opacity}>
      {days.map((day) => (

        <Group key={day.date}>

          <RoundedRect x={x} y={day.row * CELL_STEP} width={CELL_SIZE} height={CELL_SIZE} r={CELL_RADIUS} color={getCellColor(day, colors)} />

          {day.date === selectedDate && (

            <RoundedRect
              x={x - SELECTION_OFFSET}
              y={day.row * CELL_STEP - SELECTION_OFFSET}
              width={CELL_SIZE + SELECTION_OFFSET * 2}
              height={CELL_SIZE + SELECTION_OFFSET * 2}
              r={CELL_RADIUS + SELECTION_OFFSET}
              style="stroke"
              strokeWidth={SELECTION_WIDTH}
              color={fg}
            />

          )}

        </Group>

      ))}
    </Group>
  )
}

export function ActivityGrid({ weeks, selectedDate, width, firstVisibleWeek }: ActivityGridProps) {

  const { fg, palette, isDark } = useAppTheme()
  const colors = getCellColors(palette, isDark)
  const elapsed = useSharedValue(0)

  useEffect(() => {

    elapsed.set(withTiming(REVEAL_MS, { duration: REVEAL_MS, easing: Easing.linear }))

  }, [elapsed])

  return (

    <Canvas pointerEvents="none" style={{ width: width + EDGE * 2, height: GRID_HEIGHT + EDGE * 2, margin: -EDGE }}>
      <Group transform={[{ translateX: EDGE }, { translateY: EDGE }]}>
        {weeks.map((days, index) => (

          <WeekColumn
            key={index}
            days={days}
            x={index * CELL_STEP}
            order={Math.max(0, Math.min(index - firstVisibleWeek, ANIMATED_COLUMNS))}
            selectedDate={selectedDate}
            fg={fg}
            colors={colors}
            elapsed={elapsed}
          />

        ))}
      </Group>
    </Canvas>
  )
}