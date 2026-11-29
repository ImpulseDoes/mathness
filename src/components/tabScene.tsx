import { useDeferredValue, useEffect, type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import { EASE_OUT } from '@/lib/motion'
import { useIntroStore } from '@/stores/introStore'

const EXIT_MS = 90
const ENTER_MS = 220
const HIDDEN_SCALE = 0.97

type TabSceneProps = {

  children: ReactNode
  isFocused: boolean
  isLoaded: boolean

}

export function TabScene({ children, isFocused, isLoaded }: TabSceneProps) {

  const isIntroDone = useIntroStore((state) => state.phase === 'done')
  const canPreload = useDeferredValue(isIntroDone, false)
  const visibility = useSharedValue(isFocused ? 1 : 0)

  const style = useAnimatedStyle(() => ({

    opacity: visibility.get(),
    transform: [{ scale: interpolate(visibility.get(), [0, 1], [HIDDEN_SCALE, 1]) }],

  }))

  useEffect(() => {

    if (isFocused) visibility.set(withDelay(EXIT_MS, withTiming(1, { duration: ENTER_MS, easing: EASE_OUT })))
    else visibility.set(withTiming(0, { duration: EXIT_MS, easing: Easing.in(Easing.quad) }))

  }, [isFocused, visibility])

  if (!isFocused && !isLoaded && !canPreload) return null

  return (

    <Animated.View
      pointerEvents={isFocused ? 'auto' : 'none'}
      accessibilityElementsHidden={!isFocused}
      importantForAccessibility={isFocused ? 'auto' : 'no-hide-descendants'}
      style={[StyleSheet.absoluteFill, style]}
    >
      {children}
    </Animated.View>
  )
}