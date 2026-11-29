import { Canvas, Group, RoundedRect } from '@shopify/react-native-skia'
import { useIsFocused } from 'expo-router'
import { useEffect } from 'react'
import { Easing, useDerivedValue, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import type { ActivityDay } from '@/lib/activity'
import { useAppTheme } from '@/theme/appTheme'
import { CELL_RADIUS, CELL_SIZE, CELL_STEP, GRID_HEIGHT, cellOpacity, type ActivityGridProps } from './grid'

const ANIMATED_COLUMNS = 26
const COLUMN_STAGGER_MS = 16
const FADE_MS = 240
const REVEAL_MS = ANIMATED_COLUMNS * COLUMN_STAGGER_MS + FADE_MS
const SELECTION_WIDTH = 2
const SELECTION_COLOR = '#fb923c'

type WeekColumnProps = {

  days: ActivityDay[]
  x: number
  order: number
  selectedDate: string | null
  fg: string
  elapsed: SharedValue<number>

}

function WeekColumn({ days, x, order, selectedDate, fg, elapsed }: WeekColumnProps) {

  const opacity = useDerivedValue(() => Math.max(0, Math.min(1, (elapsed.get() - order * COLUMN_STAGGER_MS) / FADE_MS)))

  return (

    <Group opacity={opacity}>
      {days.map((day) => (

        <Group key={day.date}>

          <RoundedRect x={x} y={day.row * CELL_STEP} width={CELL_SIZE} height={CELL_SIZE} r={CELL_RADIUS} color={fg} opacity={cellOpacity(day)} />

          {day.date === selectedDate && (

            <RoundedRect
              x={x + SELECTION_WIDTH / 2}
              y={day.row * CELL_STEP + SELECTION_WIDTH / 2}
              width={CELL_SIZE - SELECTION_WIDTH}
              height={CELL_SIZE - SELECTION_WIDTH}
              r={CELL_RADIUS - SELECTION_WIDTH / 2}
              style="stroke"
              strokeWidth={SELECTION_WIDTH}
              color={SELECTION_COLOR}
            />

          )}

        </Group>

      ))}
    </Group>
  )
}

export function ActivityGrid({ weeks, selectedDate, width, firstVisibleWeek }: ActivityGridProps) {

  const { fg } = useAppTheme()
  const isFocused = useIsFocused()
  const elapsed = useSharedValue(0)

  useEffect(() => {

    if (isFocused) elapsed.set(withTiming(REVEAL_MS, { duration: REVEAL_MS, easing: Easing.linear }))

  }, [isFocused, elapsed])

  return (

    <Canvas pointerEvents="none" style={{ width, height: GRID_HEIGHT }}>
      {weeks.map((days, index) => (

        <WeekColumn
          key={index}
          days={days}
          x={index * CELL_STEP}
          order={Math.max(0, Math.min(index - firstVisibleWeek, ANIMATED_COLUMNS))}
          selectedDate={selectedDate}
          fg={fg}
          elapsed={elapsed}
        />

      ))}
    </Canvas>
  )
}