import { useEffect, useState } from 'react'
import { Text, useWindowDimensions, View } from 'react-native'
import Animated, { Easing, FadeInLeft, FadeInRight, useSharedValue, withTiming } from 'react-native-reanimated'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { toDateKey, type DayProgress } from '@/lib/calendar'
import { useAppTheme } from '@/theme/appTheme'
import { RING_WIDTH, type DayRing } from './dayRing'
import { DayRings } from './dayRings'

const SCREEN_PADDING = 22
const MAX_CELL_SIZE = 64
const CELL_GAP = 6
const MAX_ROW_COUNT = 6
const REVEAL_MS = 900

const dayTextClass = { logged: 'font-medium text-fg', missed: 'text-fg/60', idle: 'text-fg/40' }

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
  const [{ year, month, direction }, setShown] = useState({ year: currentYear, month: currentMonth, direction: 1 })
  const reveal = useSharedValue(0)
  const cell = Math.min((windowWidth - SCREEN_PADDING * 2) / 7, MAX_CELL_SIZE)
  const rowHeight = cell + 3
  const radius = (cell - CELL_GAP - RING_WIDTH) / 2
  const isCurrentMonth = year === currentYear && month === currentMonth
  const isNextBlocked = year * 12 + month >= currentYear * 12 + currentMonth
  const firstLogin = [...days.keys()].sort()[0] ?? today
  const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7
  const todayColumn = (new Date(`${today}T12:00:00`).getDay() + 6) % 7

  const dayCount = new Date(year, month + 1, 0).getDate()
  const rowCount = Math.ceil((leadingBlanks + dayCount) / 7)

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

  useEffect(() => {

    reveal.set(withTiming(1, { duration: REVEAL_MS, easing: Easing.linear }))

  }, [year, month, reveal])

  function showMonth(step: 1 | -1) {

    const next = new Date(year, month + step, 1)

    reveal.set(0)
    setShown({ year: next.getFullYear(), month: next.getMonth(), direction: step })

  }

  function describeDay(ring: DayRing, day: number) {

    const status = ring.state === 'logged' ? t.day.logged(days.get(ring.date) ?? 0) : t.day[ring.state]

    return [`${day} ${t.monthsInDate[month]}`, status].filter(Boolean).join(', ')

  }

  return (

    <View className="self-center" style={{ width: cell * 7 }}>

      <View className="flex-row items-center justify-between">

        <PressableScale accessibilityLabel={t.previousMonth} onPress={() => showMonth(-1)} className="h-12 w-12 items-center justify-center">
          <Icon name="chevronLeft" size={22} color={fg} />
        </PressableScale>

        <Text accessibilityLiveRegion="polite" className="text-2xl font-semibold text-fg">
          {year === currentYear ? t.months[month] : `${t.months[month]} ${year}`}
        </Text>

        <PressableScale
          disabled={isNextBlocked}
          accessibilityLabel={t.nextMonth}
          onPress={() => showMonth(1)}
          className={`h-12 w-12 items-center justify-center ${isNextBlocked ? 'opacity-30' : ''}`}
        >
          <Icon name="chevronRight" size={22} color={fg} />
        </PressableScale>

      </View>

      <View className="mb-2 mt-3 flex-row" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {t.weekdays.map((weekday, column) => (

          <Text key={weekday} className={`flex-1 text-center text-[15px] ${isCurrentMonth && column === todayColumn ? 'font-bold text-fg' : 'text-fg/50'}`}>
            {weekday}
          </Text>

        ))}
      </View>

      <Animated.View style={{ height: rowHeight * rowCount, transitionProperty: 'height', transitionDuration: 240 }}>

        <DayRings rings={rings} radius={radius} width={cell * 7} height={rowHeight * MAX_ROW_COUNT} reveal={reveal} />

        <Animated.View
          key={`${year}-${month}`}
          entering={(direction > 0 ? FadeInRight : FadeInLeft).duration(240)}
          style={{ position: 'absolute', top: 0, right: 0, left: 0 }}
        >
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
        </Animated.View>
      </Animated.View>
    </View>
  )
}