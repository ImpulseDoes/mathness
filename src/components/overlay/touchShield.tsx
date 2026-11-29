import { StyleSheet } from 'react-native'
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated'

export const OFFSCREEN = 10_000

export function TouchShield({ isActive }: { isActive: SharedValue<boolean> }) {

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: isActive.get() ? 0 : OFFSCREEN }] }))

  return <Animated.View collapsable={false} style={[StyleSheet.absoluteFill, style]} />

}