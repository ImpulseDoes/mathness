import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { appear, disappear } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { Icon } from './icon'

export function ErrorMessage({ children }: { children: ReactNode }) {

  const { isDark } = useAppTheme()

  return (

    <Animated.View entering={appear} exiting={disappear}>
      <View accessibilityLiveRegion="polite" className="flex-row items-center gap-2 rounded-2xl bg-bg/55 px-4 py-3">
        <Icon name="alert" size={18} color={isDark ? '#fca5a5' : '#b91c1c'} />
        <Text className="flex-1 text-sm text-red-700 dark:text-red-300">{children}</Text>
      </View>
    </Animated.View>
  )
}