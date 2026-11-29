import { useState } from 'react'
import { Pressable, StyleSheet, Text, useWindowDimensions, View, type GestureResponderEvent } from 'react-native'
import { ScrollView } from 'react-native-gesture-handler'
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated'
import { FluidIcon } from '@/components/fluidIcon'
import { Icon } from '@/components/icon'
import { useStrings } from '@/i18n/useStrings'
import { getActivityWeeks, getTopTopics, type TaskCount } from '@/lib/activity'
import { tapHaptic } from '@/lib/haptics'
import { useAppTheme } from '@/theme/appTheme'
import { topicSymbols, type TopicId } from '@/theme/topics'
import { ActivityGrid } from './activityGrid'
import { CELL_SIZE, CELL_STEP, GRID_HEIGHT } from './grid'

// Adapted from GitHub Activity by Rare UI (https://rareui.com), Copyright (c) 2026 Swami Malode.

const SCREEN_MARGIN = 16
const PADDING = 16
const HEADING_HEIGHT = 24
const HEADING_GAP = 14
const MONTHS_HEIGHT = 18
const MIN_LABEL_WEEKS = 3
const PANEL_INSET = 12
const PANEL_HEADER = 52
const PANEL_GAP = 14
const TOPIC_LIMIT = 3
const BADGE_SIZE = 28
const BADGE_OVERLAP = 8
const CHEVRON_SIZE = 28
const CARD_ALPHA = 'd9'
const OPEN_SPRING = { duration: 260, dampingRatio: 0.85 }
const CLOSE_SPRING = { duration: 200, dampingRatio: 1 }

const GRID_TOP = PADDING + HEADING_HEIGHT + HEADING_GAP
const GRID_BOTTOM = GRID_TOP + MONTHS_HEIGHT + GRID_HEIGHT
const HEIGHT_WITH_PANEL = GRID_BOTTOM + PANEL_GAP + PANEL_HEADER + PANEL_INSET
const OPEN_PANEL_HEIGHT = HEIGHT_WITH_PANEL - PANEL_INSET * 2
const ROW_HEIGHT = (OPEN_PANEL_HEIGHT - PANEL_HEADER - 8) / TOPIC_LIMIT

type TopicRowProps = {

  topic: TopicId
  count: number
  index: number
  stackSize: number
  panelWidth: number
  open: SharedValue<number>

}

function TopicRow({ topic, count, index, stackSize, panelWidth, open }: TopicRowProps) {

  const t = useStrings()
  const { palette, isDark, fg, bg } = useAppTheme()
  const stackWidth = stackSize * BADGE_SIZE - (stackSize - 1) * BADGE_OVERLAP
  const closedX = panelWidth - PADDING - CHEVRON_SIZE - 12 - stackWidth + index * (BADGE_SIZE - BADGE_OVERLAP)
  const closedY = (PANEL_HEADER - BADGE_SIZE) / 2
  const rowTop = PANEL_HEADER + index * ROW_HEIGHT
  const openY = rowTop + (ROW_HEIGHT - BADGE_SIZE) / 2

  const badgeStyle = useAnimatedStyle(() => ({

    transform: [{ translateX: interpolate(open.get(), [0, 1], [closedX, PADDING]) }, { translateY: interpolate(open.get(), [0, 1], [closedY, openY]) }],

  }))

  const labelStyle = useAnimatedStyle(() => ({

    opacity: interpolate(open.get(), [0.35, 1], [0, 1], 'clamp'),
    transform: [{ translateX: (1 - open.get()) * 16 }, { translateY: (1 - open.get()) * 16 }],

  }))

  return (

    <>
      <Animated.View style={[styles.row, { top: rowTop, width: panelWidth }, labelStyle]}>
        <Text numberOfLines={1} className="flex-1 text-[15px] text-fg">{t.topics[topic]}</Text>
        <Text className="text-[15px] text-fg/80" style={{ fontVariant: ['tabular-nums'] }}>{count}</Text>
      </Animated.View>

      <Animated.View style={[styles.badge, { backgroundColor: fg, boxShadow: `0 0 0 2px ${(isDark ? palette.dark : palette.light).stops[2]}` }, badgeStyle]}>
        <FluidIcon symbol={topicSymbols[topic]} size={14} color={bg} />
      </Animated.View>
    </>
  )
}

function getMonthLabels(firstDates: string[]) {

  const monthAt = (index: number) => firstDates[index]?.slice(5, 7)
  const labels: { week: number, month: number }[] = []
  let start = 0

  for (let index = 1; index <= firstDates.length; index++) {

    if (index < firstDates.length && monthAt(index) === monthAt(start)) continue

    if (index - start >= MIN_LABEL_WEEKS) labels.push({ week: start, month: Number(monthAt(start)) - 1 })

    start = index

  }

  return labels

}

export function TaskActivity({ taskCounts, today }: { taskCounts: TaskCount[], today: string }) {

  const t = useStrings()
  const { palette, isDark, fg } = useAppTheme()
  const { width: windowWidth } = useWindowDimensions()
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const open = useSharedValue(0)
  const cardWidth = windowWidth - SCREEN_MARGIN * 2
  const panelWidth = cardWidth - PANEL_INSET * 2
  const weeks = getActivityWeeks(taskCounts, today)
  const gridWidth = weeks.length * CELL_STEP - (CELL_STEP - CELL_SIZE)
  const currentWeek = weeks.findIndex((days) => days.some(({ date }) => date === today))
  const maxOffset = Math.max(0, gridWidth + PADDING * 2 - cardWidth)
  const initialOffset = Math.min(maxOffset, Math.max(0, (currentWeek + 1) * CELL_STEP + PADDING * 2 - cardWidth))
  const topTopics = getTopTopics(taskCounts, TOPIC_LIMIT)
  const total = taskCounts.reduce((sum, { count }) => sum + count, 0)
  const selectedDay = weeks.flat().find((day) => day.date === selectedDate)
  const panelStyle = useAnimatedStyle(() => ({ height: interpolate(open.get(), [0, 1], [PANEL_HEADER, OPEN_PANEL_HEIGHT]) }))
  const gridStyle = useAnimatedStyle(() => ({ opacity: interpolate(open.get(), [0, 0.6], [1, 0], 'clamp') }))
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${open.get() * 180}deg` }] }))

  const heading = selectedDay
    ? t.activity.onDay(t.activity.tasks(selectedDay.count), Number(selectedDay.date.slice(8)), t.calendar.monthsInDate[Number(selectedDay.date.slice(5, 7)) - 1])
    : t.activity.inYear(t.activity.tasks(total), today.slice(0, 4))

  function selectDay({ nativeEvent: { locationX, locationY } }: GestureResponderEvent) {

    const row = Math.floor(locationY / CELL_STEP)
    const day = weeks[Math.floor(locationX / CELL_STEP)]?.find((day) => day.row === row && !day.isFuture)

    tapHaptic()
    setSelectedDate(day && day.date !== selectedDate ? day.date : null)

  }

  function togglePanel() {

    tapHaptic()
    setIsOpen(!isOpen)
    open.set(isOpen ? withSpring(0, CLOSE_SPRING) : withSpring(1, OPEN_SPRING))

  }

  return (

    <View
      className="overflow-hidden rounded-[28px]"
      style={{ height: topTopics.length > 0 ? HEIGHT_WITH_PANEL : GRID_BOTTOM + PADDING, backgroundColor: `${(isDark ? palette.dark : palette.light).stops[2]}${CARD_ALPHA}` }}
    >

      <Animated.View pointerEvents={isOpen ? 'none' : 'auto'} style={gridStyle}>

        <Text
          accessibilityLiveRegion="polite"
          numberOfLines={1}
          className="text-base font-semibold text-fg"
          style={{ height: HEADING_HEIGHT, lineHeight: HEADING_HEIGHT, marginTop: PADDING, marginBottom: HEADING_GAP, marginHorizontal: PADDING + 4 }}
        >
          {heading}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: initialOffset, y: 0 }}
          contentContainerStyle={{ paddingHorizontal: PADDING }}
          style={{ flexGrow: 0 }}
        >
          <View>

            <View style={{ height: MONTHS_HEIGHT }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              {getMonthLabels(weeks.map((days) => days[0].date)).map(({ week, month }) => (

                <Text key={week} className="absolute text-[11px] text-fg/80" style={{ left: week * CELL_STEP }}>
                  {t.calendar.months[month].slice(0, 3)}
                </Text>

              ))}
            </View>

            <Pressable accessibilityRole="image" accessibilityLabel={heading} onPress={selectDay}>
              <ActivityGrid weeks={weeks} selectedDate={selectedDate} width={gridWidth} firstVisibleWeek={Math.floor(initialOffset / CELL_STEP)} />
            </Pressable>

          </View>
        </ScrollView>

      </Animated.View>

      {topTopics.length > 0 && (

        <Animated.View style={[styles.panel, panelStyle]}>

          <View className="absolute inset-0 bg-fg/10" />

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: isOpen }}
            onPress={togglePanel}
            style={styles.panelHeader}
          >
            <Text numberOfLines={1} className="flex-1 text-sm text-fg">{t.activity.topTopics}</Text>

            <View className="items-center justify-center rounded-full bg-fg/10" style={{ width: CHEVRON_SIZE, height: CHEVRON_SIZE }}>
              <Animated.View style={chevronStyle}>
                <Icon name="chevronDown" size={16} color={fg} />
              </Animated.View>
            </View>
          </Pressable>

          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {topTopics.map(({ topic, count }, index) => (

              <TopicRow key={topic} topic={topic} count={count} index={index} stackSize={topTopics.length} panelWidth={panelWidth} open={open} />

            ))}
          </View>

        </Animated.View>

      )}

    </View>
  )
}

const styles = StyleSheet.create({

  panel: { position: 'absolute', right: PANEL_INSET, bottom: PANEL_INSET, left: PANEL_INSET, borderRadius: 18, overflow: 'hidden' },
  panelHeader: { height: PANEL_HEADER, flexDirection: 'row', alignItems: 'center', paddingHorizontal: PADDING },
  row: { position: 'absolute', left: 0, height: ROW_HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: PADDING + BADGE_SIZE + 12, paddingRight: PADDING + 4 },
  badge: { position: 'absolute', top: 0, left: 0, width: BADGE_SIZE, height: BADGE_SIZE, borderRadius: BADGE_SIZE / 2, alignItems: 'center', justifyContent: 'center' },

})