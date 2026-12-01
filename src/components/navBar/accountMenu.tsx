import { router, type Href } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'
import { Avatar } from '@/components/avatar'
import { Icon, type IconName } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { getSheetColors } from '@/components/sheet/sheetColors'
import type { Account } from '@/db/schema'
import { useStrings } from '@/i18n/useStrings'
import { EASE_OUT } from '@/lib/motion'
import { setAccountMenuOpen, useOverlayStore } from '@/stores/overlayStore'
import { useAppTheme } from '@/theme/appTheme'
import { avatarTop } from './navBar'

const OPEN_MS = 240
const CLOSE_MS = 160
const SCRIM_OPACITY = 0.45
const MENU_WIDTH = 248
const EDGE = 16
const GAP = 10

type MenuItemProps = {

  icon: IconName
  label: string
  onPress: () => void

}

function MenuItem({ icon, label, onPress }: MenuItemProps) {

  const { fg } = useAppTheme()

  return (

    <PressableScale onPress={onPress} className="h-14 flex-row items-center gap-3 rounded-2xl bg-bg/40 px-3">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-fg/10">
        <Icon name={icon} size={20} color={fg} />
      </View>
      <Text numberOfLines={1} className="flex-1 text-base font-semibold text-fg">{label}</Text>
      <Icon name="chevronRight" size={18} color={fg} />
    </PressableScale>
  )
}

export function AccountMenu({ account }: { account: Account }) {

  const { accountMenu: t, common } = useStrings()
  const insets = useSafeAreaInsets()
  const { palette, isDark, bg } = useAppTheme()
  const isOpen = useOverlayStore((state) => state.isAccountMenuOpen)
  const [isMounted, setIsMounted] = useState(false)
  const pendingRoute = useRef<Href | null>(null)
  const progress = useSharedValue(0)
  const colors = getSheetColors(palette, isDark)

  if (isOpen && !isMounted) setIsMounted(true)

  function finishClosing() {

    setIsMounted(false)

    if (pendingRoute.current) router.push(pendingRoute.current)

    pendingRoute.current = null

  }

  useEffect(() => {

    if (!isMounted) return

    if (isOpen) {

      progress.set(withTiming(1, { duration: OPEN_MS, easing: EASE_OUT }))

      return

    }

    progress.set(withTiming(0, { duration: CLOSE_MS, easing: EASE_OUT }, (finished) => {

      if (finished) scheduleOnRN(finishClosing)

    }))

  }, [isOpen, isMounted, progress])

  useEffect(() => {

    if (!isOpen) return

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {

      setAccountMenuOpen(false)

      return true

    })

    return () => subscription.remove()

  }, [isOpen])

  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.get() * SCRIM_OPACITY }))

  const menuStyle = useAnimatedStyle(() => ({

    opacity: progress.get(),
    transform: [{ translateY: (1 - progress.get()) * 12 }, { scale: 0.9 + progress.get() * 0.1 }],

  }))

  function openRoute(route: Href) {

    pendingRoute.current = route
    setAccountMenuOpen(false)

  }

  if (!isMounted) return null

  return (

    <View collapsable={false} pointerEvents={isOpen ? 'auto' : 'none'} style={StyleSheet.absoluteFill}>

      <Pressable accessibilityLabel={common.close} onPress={() => setAccountMenuOpen(false)} style={StyleSheet.absoluteFill}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bg }, scrimStyle]} />
      </Pressable>

      <Animated.View
        role="menu"
        aria-label={t.title}
        accessibilityViewIsModal
        style={[styles.menu, { bottom: avatarTop(insets.bottom) + GAP, backgroundImage: `linear-gradient(${colors[0]}, ${colors[1]})` }, menuStyle]}
      >

        <View className="flex-row items-center gap-3 px-2 pb-1 pt-1">
          <Avatar avatar={account.avatar} orb={account.orb} photo={account.photo} size={40} />
          <Text numberOfLines={1} className="flex-1 text-lg font-bold text-fg">{account.name}</Text>
        </View>

        <MenuItem icon="switchAccount" label={t.switchAccount} onPress={() => openRoute('/accounts')} />
        <MenuItem icon="qrCode" label={t.scanProfile} onPress={() => openRoute('/scanner')} />
        <MenuItem icon="settings" label={t.settings} onPress={() => openRoute('/settings')} />

      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({

  menu: { position: 'absolute', right: EDGE, width: MENU_WIDTH, gap: 8, padding: 10, borderRadius: 28, overflow: 'hidden', transformOrigin: 'right bottom' },

})