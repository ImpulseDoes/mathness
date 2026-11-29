import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Avatar } from '@/components/avatar'
import { FluidIndicator } from '@/components/fluidIndicator'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useTabPager } from '@/components/tabPager/tabPagerProvider'
import type { Account } from '@/db/schema'
import { useStrings } from '@/i18n/useStrings'
import { getFluidPath } from '@/lib/fluid'
import { enterFromBelow } from '@/lib/motion'
import { getFluidSpan } from '@/lib/pager'
import { setAccountMenuOpen } from '@/stores/overlayStore'
import { useAppTheme } from '@/theme/appTheme'
import { tabs, type Tab } from './tabs'

const SIZE = 48
const RADIUS = SIZE / 2
const GAP = 6
const STEP = SIZE + GAP
const TABS_WIDTH = tabs.length * STEP - GAP
const ICON_SIZE = 22
const PADDING = 16

type TabButtonProps = {

  tab: Tab
  index: number
  isActive: boolean
  span: SharedValue<{ start: number, end: number }>
  onPress: () => void

}

function TabButton({ tab, index, isActive, span, onPress }: TabButtonProps) {

  const t = useStrings()
  const { fg, bg } = useAppTheme()

  const coveredStyle = useAnimatedStyle(() => {

    const left = index * STEP
    const { start, end } = span.get()
    const covered = (Math.min(end * STEP, left) - Math.max(start * STEP, left) + SIZE) / SIZE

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
  const { pager, activeIndex } = useTabPager()
  const { from, to, progress, goTo } = pager
  const span = useDerivedValue(() => getFluidSpan(from.get(), to.get(), progress.get()))

  const path = useDerivedValue(() => {

    const { start, end } = span.get()

    return getFluidPath(start * STEP + RADIUS, end * STEP + RADIUS, RADIUS, RADIUS, end - start)

  })

  return (

    <Animated.View entering={enterFromBelow(0)}>
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, PADDING) }]}>

        <View accessibilityRole="tablist" style={styles.tabs}>

          {tabs.map((tab, index) => (

            <View key={tab.name} className="bg-fg/10" style={[styles.circle, { left: index * STEP }]} />

          ))}

          <FluidIndicator width={TABS_WIDTH} height={SIZE} color={fg} path={path} />

          {tabs.map((tab, index) => (

            <TabButton
              key={tab.name}
              tab={tab}
              index={index}
              isActive={index === activeIndex}
              span={span}
              onPress={() => goTo(index)}
            />

          ))}

        </View>

        <View className="bg-fg/15" style={styles.divider} />

        <PressableScale accessibilityLabel={t.accountMenu.open(account.name)} onPress={() => setAccountMenuOpen(true)}>
          <Avatar avatar={account.avatar} orb={account.orb} photo={account.photo} size={SIZE} animated />
        </PressableScale>

      </View>
    </Animated.View>
  )
}

export function avatarTop(bottomInset: number) {

  return SIZE + Math.max(bottomInset, PADDING)

}

export function navBarHeight(bottomInset: number) {

  return SIZE + PADDING + Math.max(bottomInset, PADDING)

}

const styles = StyleSheet.create({

  bar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: PADDING, paddingTop: PADDING },
  tabs: { flexDirection: 'row', gap: GAP },
  circle: { position: 'absolute', left: 0, width: SIZE, height: SIZE, borderRadius: RADIUS },
  divider: { width: 1.5, height: SIZE * 0.5, alignSelf: 'center', borderRadius: 1 },
  button: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  covered: { position: 'absolute', top: 0, left: 0 },

})