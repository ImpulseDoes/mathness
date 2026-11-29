import type { ReactNode } from 'react'
import { Pressable, View, type Insets } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { tapHaptic } from '@/lib/haptics'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

type PressableScaleProps = {

  children: ReactNode
  className?: string
  disabled?: boolean
  selected?: boolean
  role?: 'button' | 'tab' | 'radio'
  accessibilityLabel?: string
  hitSlop?: number | Insets
  onPressIn?: () => void
  onPress?: () => void

}

export function PressableScale({ children, className, disabled, selected, role = 'button', accessibilityLabel, hitSlop, onPressIn, onPress }: PressableScaleProps) {

  const scale = useSharedValue(1)
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }))

  return (

    <AnimatedPressable
      disabled={disabled}
      hitSlop={hitSlop}
      style={animatedStyle}
      accessibilityRole={role}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={role === 'radio' ? { disabled, checked: selected } : { disabled, selected }}
      onPressIn={() => {

        scale.set(withTiming(0.96, { duration: 100 }))
        onPressIn?.()

      }}
      onPressOut={() => scale.set(withSpring(1, { damping: 20, stiffness: 400, mass: 1 }))}
      onPress={() => {

        tapHaptic()
        onPress?.()

      }}
    >
      <View className={className}>{children}</View>
    </AnimatedPressable>

  )
}