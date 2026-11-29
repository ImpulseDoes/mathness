import { router } from 'expo-router'
import { useTabTrigger } from 'expo-router/ui'
import { useEffect, useEffectEvent, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Avatar } from '@/components/avatar'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import type { Account } from '@/db/schema'
import { useStrings } from '@/i18n/useStrings'
import { EASE_OUT, enterFromBelow } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { tabs, type Tab } from './tabs'

const SIZE = 52
const GAP = 6
const STEP = SIZE + GAP
const ICON_SIZE = 22
const PADDING = 16
const LEAD_MS = 170
const TRAIL_MS = 250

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

  const coveredStyle = useAnimatedStyle(() => {

    const covered = (Math.min(end.get(), left + SIZE) - Math.max(start.get(), left)) / SIZE

    return { opacity: Math.max(0, Math.min(1, covered)) }

  })

  return (

    <PressableScale role="tab" selected={isActive} accessibilityLabel={t.tabs[tab.name]} onPress={onPress}>
      <View style={styles.button}>

        <Icon name={tab.icon} size={ICON_SIZE} color={fg} />

        <Animated.View style={[styles.button, styles.covered, coveredStyle]}>
          <Icon name={tab.icon} size={ICON_SIZE} color={bg} />
        </Animated.View>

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
  const targetIndex = useRef(activeIndex)
  const start = useSharedValue(activeIndex * STEP)
  const end = useSharedValue(activeIndex * STEP + SIZE)
  const startStyle = useAnimatedStyle(() => ({ transform: [{ translateX: start.get() }] }))
  const endStyle = useAnimatedStyle(() => ({ transform: [{ translateX: end.get() - SIZE }] }))

  const bridgeStyle = useAnimatedStyle(() => ({

    transform: [

      { translateX: (start.get() + end.get() - SIZE) / 2 },
      { scaleX: Math.max(0.001, (end.get() - start.get()) / SIZE - 1) },

    ],

  }))

  function moveIndicator(index: number) {

    if (index === targetIndex.current) return

    const movesRight = index > targetIndex.current
    const target = index * STEP

    targetIndex.current = index
    start.set(withTiming(target, { duration: movesRight ? TRAIL_MS : LEAD_MS, easing: EASE_OUT }))
    end.set(withTiming(target + SIZE, { duration: movesRight ? LEAD_MS : TRAIL_MS, easing: EASE_OUT }))

  }

  const followActiveTab = useEffectEvent(moveIndicator)

  useEffect(() => {

    followActiveTab(activeIndex)

  }, [activeIndex])

  function openTab(index: number) {

    moveIndicator(index)
    switchTab(tabs[index].name, {})

  }

  return (

    <Animated.View entering={enterFromBelow(0)}>
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, PADDING) }]}>

        <View accessibilityRole="tablist" style={styles.tabs}>

          {tabs.map((tab, index) => (

            <View key={tab.name} className="bg-fg/10" style={[styles.circle, { left: index * STEP }]} />

          ))}

          <Animated.View style={[styles.circle, { backgroundColor: fg }, startStyle]} />
          <Animated.View style={[styles.circle, { backgroundColor: fg }, endStyle]} />
          <Animated.View style={[styles.bridge, { backgroundColor: fg }, bridgeStyle]} />

          {tabs.map((tab, index) => (

            <TabButton
              key={tab.name}
              tab={tab}
              index={index}
              isActive={index === activeIndex}
              start={start}
              end={end}
              onPress={() => openTab(index)}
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
  bridge: { position: 'absolute', left: 0, width: SIZE, height: SIZE },
  button: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  covered: { position: 'absolute', top: 0, left: 0 },

})