import { useLayoutEffect, useRef, useState } from 'react'
import { Text, useWindowDimensions, View } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useSwap } from '@/hooks/useSwap'
import { useStrings } from '@/i18n/useStrings'
import { toDateKey, type DayProgress } from '@/lib/calendar'
import { EASE_OUT } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { RING_WIDTH, type DayRing } from './dayRing'
import { DayRings } from './dayRings'

const SCREEN_PADDING = 22
const MAX_CELL_SIZE = 64
const CELL_GAP = 6
const MAX_ROW_COUNT = 6
const REVEAL_MS = 600
const ARROW_SLOP = 14
const SWIPE_DISTANCE = 48
const SWIPE_VELOCITY = 450
const DRAG_FOLLOW = 0.35
const EDGE_FOLLOW = 0.1
const DRAG_RETURN = { duration: 220, easing: EASE_OUT }
const EXIT_PUSH = 24
const EXIT_TIMING = { duration: 110, easing: Easing.in(Easing.quad) }

const dayTextClass = { logged: 'font-semibold text-fg', missed: 'text-fg/75', idle: 'text-fg/65' }

type MonthCalendarProps = {

  days: DayProgress
  today: string

}

export function MonthCalendar({ days, today }: MonthCalendarProps) {

  const t = useStrings().calendar
  const { fg } = useAppTheme()
  const { width: windowWidth } = useWindowDimensions()
  const [currentYear, currentMonthNumber] = today.split('-').map(Number)
  const currentMonth = currentMonthNumber - 1
  const [{ year, month }, setShown] = useState({ year: currentYear, month: currentMonth })
  const { swap, style: swapStyle } = useSwap()
  const reveal = useSharedValue(0)
  const revealedMonth = useRef<string | null>(null)
  const cell = Math.min((windowWidth - SCREEN_PADDING * 2) / 7, MAX_CELL_SIZE)
  const rowHeight = cell + 3
  const radius = (cell - CELL_GAP - RING_WIDTH) / 2
  const isCurrentMonth = year === currentYear && month === currentMonth
  const isNextBlocked = year * 12 + month >= currentYear * 12 + currentMonth
  const firstLogin = [...days.keys()].sort()[0] ?? today
  const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7
  const todayColumn = (new Date(`${today}T12:00:00`).getDay() + 6) % 7

  const dayCount = new Date(year, month + 1, 0).getDate()

  const rings = Array.from({ length: dayCount }, (_, index): DayRing => {

    const date = toDateKey(new Date(year, month, index + 1))
    const slot = leadingBlanks + index
    const percent = days.get(date)

    return {

      date,
      x: (slot % 7 + 0.5) * cell,
      y: (Math.floor(slot / 7) + 0.5) * rowHeight,
      state: percent !== undefined ? 'logged' : date < today && date > firstLogin ? 'missed' : 'idle',
      progress: (percent ?? 0) / 100,
      isToday: date === today,

    }

  })

  useLayoutEffect(() => {

    const shownMonth = `${year}-${month}`

    if (revealedMonth.current === shownMonth) return

    revealedMonth.current = shownMonth
    reveal.set(0)
    reveal.set(withTiming(1, { duration: REVEAL_MS, easing: Easing.linear }))

  }, [year, month, reveal])

  const drag = useSharedValue(0)

  function showMonth(step: 1 | -1) {

    swap(step, () => {

      drag.set(0)

      setShown((shown) => {

        const next = new Date(shown.year, shown.month + step, 1)

        return next > new Date(currentYear, currentMonth, 1) ? shown : { year: next.getFullYear(), month: next.getMonth() }

      })

    })

  }
  const dragStyle = useAnimatedStyle(() => ({ transform: [{ translateX: drag.get() }] }))

  const swipeGesture = usePanGesture({

    maxPointers: 1,
    activeOffsetX: [-10, 10],
    failOffsetY: [-14, 14],

    onUpdate: ({ translationX }) => {

      drag.set(translationX * (translationX < 0 && isNextBlocked ? EDGE_FOLLOW : DRAG_FOLLOW))

    },

    onDeactivate: ({ translationX, velocityX, canceled }) => {

      const isSwipe = Math.abs(translationX) > SWIPE_DISTANCE || Math.abs(velocityX) > SWIPE_VELOCITY
      const step = (translationX < 0 ? 1 : -1) as 1 | -1

      if (canceled || !isSwipe || (step === 1 && isNextBlocked)) {

        drag.set(withTiming(0, DRAG_RETURN))

        return

      }

      drag.set(withTiming(drag.get() - step * EXIT_PUSH, EXIT_TIMING))
      scheduleOnRN(showMonth, step)

    },

  })

  function describeDay(ring: DayRing, day: number) {

    const status = ring.state === 'logged' ? t.day.logged(days.get(ring.date) ?? 0) : t.day[ring.state]

    return [`${day} ${t.monthsInDate[month]}`, status].filter(Boolean).join(', ')

  }

  return (

    <View className="self-center" style={{ width: cell * 7 }}>

      <View className="flex-row items-center justify-between">

        <PressableScale accessibilityLabel={t.previousMonth} hitSlop={ARROW_SLOP} onPress={() => showMonth(-1)} className="h-14 w-14 items-center justify-center">
          <Icon name="chevronLeft" size={22} color={fg} />
        </PressableScale>

        <Animated.View style={swapStyle}>
          <Text accessibilityLiveRegion="polite" className="text-2xl font-semibold text-fg">
            {year === currentYear ? t.months[month] : `${t.months[month]} ${year}`}
          </Text>
        </Animated.View>

        <PressableScale
          disabled={isNextBlocked}
          accessibilityLabel={t.nextMonth}
          hitSlop={ARROW_SLOP}
          onPress={() => showMonth(1)}
          className={`h-14 w-14 items-center justify-center ${isNextBlocked ? 'opacity-30' : ''}`}
        >
          <Icon name="chevronRight" size={22} color={fg} />
        </PressableScale>

      </View>

      <View className="mb-2 mt-3 flex-row" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {t.weekdays.map((weekday, column) => (

          <Text key={weekday} className={`flex-1 text-center text-[15px] ${isCurrentMonth && column === todayColumn ? 'font-bold text-fg' : 'text-fg/75'}`}>
            {weekday}
          </Text>

        ))}
      </View>

      <GestureDetector gesture={swipeGesture}>
        <Animated.View style={[{ height: rowHeight * MAX_ROW_COUNT }, dragStyle]}>
          <Animated.View style={swapStyle}>

            <DayRings rings={rings} radius={radius} width={cell * 7} height={rowHeight * MAX_ROW_COUNT} reveal={reveal} />

            <View style={{ position: 'absolute', top: 0, right: 0, left: 0 }}>
              {rings.map((ring, index) => (

                <View
                  key={ring.date}
                  accessible
                  accessibilityLabel={describeDay(ring, index + 1)}
                  className="absolute items-center justify-center"
                  style={{ left: ring.x - cell / 2, top: ring.y - rowHeight / 2, width: cell, height: rowHeight }}
                >
                  <Text
                    className={`text-base ${ring.isToday ? 'font-bold text-bg' : dayTextClass[ring.state]}`}
                    style={{ fontVariant: ['tabular-nums'] }}
                  >
                    {index + 1}
                  </Text>
                </View>
              ))}
            </View>

          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  )
}