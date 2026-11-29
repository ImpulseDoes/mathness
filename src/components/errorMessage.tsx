import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { appear, disappear } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { getErrorColor } from '@/theme/results'
import { Icon } from './icon'

export function ErrorMessage({ children }: { children: ReactNode }) {

  const { isDark } = useAppTheme()

  return (

    <Animated.View entering={appear} exiting={disappear}>
      <View accessibilityLiveRegion="polite" className="flex-row items-center gap-2 rounded-2xl bg-bg/55 px-4 py-3">
        <Icon name="alert" size={18} color={getErrorColor(isDark)} />
        <Text className="flex-1 text-sm" style={{ color: getErrorColor(isDark) }}>{children}</Text>
      </View>
    </Animated.View>
  )
}