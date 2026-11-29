import { useEffect, useRef, type ReactNode } from 'react'
import { useWindowDimensions } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { CONTENT_IN } from '@/lib/motion'

type FilterBarProps = {

  isHidden: boolean
  children: ReactNode

}

export function FilterBar({ isHidden, children }: FilterBarProps) {

  const { width } = useWindowDimensions()
  const wasHidden = useRef(isHidden)
  const x = useSharedValue(0)
  const opacity = useSharedValue(isHidden ? 0 : 1)
  const style = useAnimatedStyle(() => ({ opacity: opacity.get(), transform: [{ translateX: x.get() }] }))

  useEffect(() => {

    if (wasHidden.current === isHidden) return

    wasHidden.current = isHidden

    if (isHidden) {

      x.set(withTiming(-width, CONTENT_IN))
      opacity.set(withTiming(0, CONTENT_IN))

      return

    }

    x.set(-width)
    opacity.set(1)
    x.set(withTiming(0, CONTENT_IN))

  }, [isHidden, width, x, opacity])

  return (

    <Animated.View
      pointerEvents={isHidden ? 'none' : 'auto'}
      accessibilityElementsHidden={isHidden}
      importantForAccessibility={isHidden ? 'no-hide-descendants' : 'auto'}
      style={style}
    >
      {children}
    </Animated.View>
  )
}