import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { GrainyGradient } from '@/components/grainyGradient'
import type { Overlay } from '@/hooks/useOverlay'
import { useAppTheme } from '@/theme/appTheme'
import { TouchShield } from './touchShield'

const SCRIM_OPACITY = 0.6

type SlideScreenProps = {

  overlay: Overlay
  children: ReactNode

}

export function SlideScreen({ overlay, children }: SlideScreenProps) {

  const { progress, isShielded, isHidden } = overlay
  const { height } = useSafeAreaFrame()
  const { bg } = useAppTheme()
  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.get() * SCRIM_OPACITY }))
  const slideStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - progress.get()) * height }] }))

  return (

    <View collapsable={false} style={[styles.frame, { opacity: isHidden ? 0 : 1 }]}>

      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bg }, scrimStyle]} />

      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bg }, slideStyle]}>
        <GrainyGradient />
        {children}
      </Animated.View>

      <TouchShield isActive={isShielded} />

    </View>
  )
}

const styles = StyleSheet.create({

  frame: { flex: 1, overflow: 'hidden' },

})