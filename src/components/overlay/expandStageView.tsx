import type { ReactNode, RefObject } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'
import Animated, { interpolate, useAnimatedStyle, useDerivedValue } from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { GrainyGradient } from '@/components/grainyGradient'
import type { ExpandStage } from '@/hooks/useExpandStage'
import { getExpandFrame, getPull } from '@/lib/expand'
import { coveredIds } from '@/lib/expandStage'
import { appear } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { OFFSCREEN, TouchShield } from './touchShield'

const SCRIM_OPACITY = 0.6
const PULL_REVEAL = 0.5

type ExpandStageViewProps = {

  ref: RefObject<ViewInstance | null>
  stage: ExpandStage
  isPrepared: boolean
  isCovered?: boolean
  preview: ReactNode
  children: ReactNode

}

export function ExpandStageView({ ref, stage, isPrepared, isCovered = false, preview, children }: ExpandStageViewProps) {

  const { level, shown, contentId, isOpen, progress, origin, isVisible, isShielded, closeDrag: { x: dragX, y: dragY } } = stage
  const { width, height } = useSafeAreaFrame()
  const { bg } = useAppTheme()
  const coveredId = coveredIds[level]
  const isAccessible = isOpen && !isCovered
  const frame = useDerivedValue(() => getExpandFrame(origin.get(), progress.get(), width, height, dragX.get(), dragY.get()))

  const scrimStyle = useAnimatedStyle(() => ({

    opacity: progress.get() * SCRIM_OPACITY * (1 - getPull(dragY.get(), height) * PULL_REVEAL),
    transform: [{ translateX: isVisible.get() ? 0 : OFFSCREEN }],

  }))

  const windowStyle = useAnimatedStyle(() => {

    const { translateX, translateY, scale } = frame.get()

    return {

      opacity: origin.get() ? 1 : interpolate(progress.get(), [0, 0.5], [0, 1], 'clamp'),
      transform: [{ translateX: isVisible.get() ? translateX : OFFSCREEN }, { translateY }, { scale }],

    }

  })

  const topClipStyle = useAnimatedStyle(() => ({ borderRadius: frame.get().radius }))
  const bottomClipStyle = useAnimatedStyle(() => ({ borderRadius: frame.get().radius, transform: [{ translateY: -frame.get().hiddenHeight }] }))
  const innerStyle = useAnimatedStyle(() => ({ transform: [{ translateY: frame.get().hiddenHeight }] }))
  const backgroundStyle = useAnimatedStyle(() => ({ opacity: interpolate(progress.get(), [0, 0.12], [0, 1], 'clamp') }))
  const previewStyle = useAnimatedStyle(() => ({ opacity: coveredId.get() === '' ? 0 : interpolate(progress.get(), [0.05, 0.35], [1, 0], 'clamp') }))
  const contentStyle = useAnimatedStyle(() => ({ opacity: interpolate(progress.get(), [0.25, 0.7], [0, 1], 'clamp') }))

  return (

    <View
      ref={ref}
      collapsable={false}
      pointerEvents="box-none"
      accessibilityElementsHidden={!isAccessible}
      importantForAccessibility={isAccessible ? 'auto' : 'no-hide-descendants'}
      style={StyleSheet.absoluteFill}
    >

      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bg }, scrimStyle]} />

      <Animated.View style={[styles.window, { width, height }, windowStyle]}>
        <Animated.View style={[styles.clip, topClipStyle]}>
          <Animated.View style={[styles.clip, bottomClipStyle]}>
            <Animated.View style={[StyleSheet.absoluteFill, innerStyle]}>

              <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bg }, backgroundStyle]}>
                {(isPrepared || shown.id !== null) && <GrainyGradient />}
              </Animated.View>

              {shown.tileWidth > 0 && (

                <Animated.View
                  pointerEvents="none"
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={[styles.preview, previewStyle]}
                >
                  <View style={{ width: shown.tileWidth, transformOrigin: 'top left', transform: [{ scale: width / shown.tileWidth }] }}>
                    {preview}
                  </View>
                </Animated.View>

              )}

              <Animated.View style={[StyleSheet.absoluteFill, contentStyle]}>
                {contentId !== null && contentId === shown.id && (

                  <Animated.View key={contentId} entering={appear} style={StyleSheet.absoluteFill}>
                    {children}
                  </Animated.View>

                )}
              </Animated.View>

            </Animated.View>
          </Animated.View>
        </Animated.View>
      </Animated.View>

      <TouchShield isActive={isShielded} />

    </View>
  )
}

const styles = StyleSheet.create({

  window: { position: 'absolute', top: 0, left: 0 },
  clip: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  preview: { position: 'absolute', top: 0, left: 0 },

})