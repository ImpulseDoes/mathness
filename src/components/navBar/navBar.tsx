import { router } from 'expo-router'
import { useTabTrigger } from 'expo-router/ui'
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, interpolateColor, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Avatar } from '@/components/avatar'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import type { Account } from '@/db/schema'
import { useStrings } from '@/i18n/useStrings'
import { enterFromBelow } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { tabs, type Tab } from './tabs'

const SIZE = 52
const GAP = 6
const STEP = SIZE + GAP
const ICON_SIZE = 22
const PADDING = 16
const LEAD_MS = 220
const TRAIL_MS = 360
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1)

type TabButtonProps = {

  tab: Tab
  index: number
  isActive: boolean
  start: SharedValue<number>
  end: SharedValue<number>
  onPress: () => void

}

function TabButton({ tab, index, isActive, start, end, onPress }: TabButtonProps) {

  const t = useStrings()
  const { fg, bg } = useAppTheme()
  const left = index * STEP

  const color = useDerivedValue(() => {

    const covered = (Math.min(end.get(), left + SIZE) - Math.max(start.get(), left)) / SIZE

    return interpolateColor(covered, [0, 1], [fg, bg])

  })

  return (

    <PressableScale role="tab" selected={isActive} accessibilityLabel={t.tabs[tab.name]} onPress={onPress}>
      <View style={styles.button}>
        <Icon name={tab.icon} size={ICON_SIZE} color={color} />
      </View>
    </PressableScale>
  )
}

export function NavBar({ account }: { account: Account }) {

  const t = useStrings()
  const insets = useSafeAreaInsets()
  const { fg } = useAppTheme()
  const { getTrigger, switchTab } = useTabTrigger({ name: tabs[0].name })
  const activeIndex = Math.max(0, tabs.findIndex((tab) => getTrigger(tab.name)?.isFocused))
  const start = useSharedValue(activeIndex * STEP)
  const end = useSharedValue(activeIndex * STEP + SIZE)
  const indicatorStyle = useAnimatedStyle(() => ({ width: end.get() - start.get(), transform: [{ translateX: start.get() }] }))

  useEffect(() => {

    const target = activeIndex * STEP
    const movesRight = target > start.get()

    start.set(withTiming(target, { duration: movesRight ? TRAIL_MS : LEAD_MS, easing: EASE_OUT }))
    end.set(withTiming(target + SIZE, { duration: movesRight ? LEAD_MS : TRAIL_MS, easing: EASE_OUT }))

  }, [activeIndex, start, end])

  return (

    <Animated.View entering={enterFromBelow(0)}>
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, PADDING) }]}>

        <View accessibilityRole="tablist" style={styles.tabs}>

          {tabs.map((tab, index) => (

            <View key={tab.name} className="bg-fg/10" style={[styles.circle, { left: index * STEP }]} />

          ))}

          <Animated.View style={[styles.circle, { backgroundColor: fg }, indicatorStyle]} />

          {tabs.map((tab, index) => (

            <TabButton
              key={tab.name}
              tab={tab}
              index={index}
              isActive={index === activeIndex}
              start={start}
              end={end}
              onPress={() => switchTab(tab.name, {})}
            />

          ))}

        </View>

        <PressableScale accessibilityLabel={t.tabs.switchAccount(account.name)} onPress={() => router.push('/accounts')}>
          <Avatar avatar={account.avatar} orb={account.orb} photo={account.photo} size={SIZE} animated />
        </PressableScale>

      </View>
    </Animated.View>
  )
}

export function navBarHeight(bottomInset: number) {

  return SIZE + PADDING + Math.max(bottomInset, PADDING)

}

const styles = StyleSheet.create({

  bar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: PADDING, paddingTop: PADDING },
  tabs: { flexDirection: 'row', gap: GAP },
  circle: { position: 'absolute', left: 0, width: SIZE, height: SIZE, borderRadius: SIZE / 2 },
  button: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },

})