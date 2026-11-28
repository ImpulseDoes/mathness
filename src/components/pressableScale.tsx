import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { tapHaptic } from '@/lib/haptics'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

type PressableScaleProps = {

  children: ReactNode
  className?: string
  disabled?: boolean
  onPress?: () => void

}

export function PressableScale({ children, className, disabled, onPress }: PressableScaleProps) {

  const scale = useSharedValue(1)
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }))

  return (

    <AnimatedPressable
      disabled={disabled}
      style={animatedStyle}
      onPressIn={() => scale.set(withSpring(0.95))}
      onPressOut={() => scale.set(withSpring(1))}
      onPress={() => {

        tapHaptic()
        onPress?.()

      }}
    >
      <View className={className}>{children}</View>
    </AnimatedPressable>

  )

}