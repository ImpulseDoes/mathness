import type { RefObject } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'
import Animated, { interpolate, useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { ChallengeSession } from '@/components/challenge/challengeSession'
import { TaskTile } from '@/components/challenge/taskTile'
import { GrainyGradient } from '@/components/grainyGradient'
import { OFFSCREEN, TouchShield } from '@/components/overlay/touchShield'
import { useChallenge } from '@/hooks/useChallenge'
import type { Pager } from '@/hooks/usePager'
import { usePreloadReady } from '@/hooks/usePreloadReady'
import { useToday } from '@/hooks/useToday'
import { getExpandFrame, getPull, type Rect } from '@/lib/expand'
import { useOverlayStore } from '@/stores/overlayStore'
import { useSessionStore } from '@/stores/sessionStore'
import { useAppTheme } from '@/theme/appTheme'
import { NO_TASK } from './taskStageContext'

const SCRIM_OPACITY = 0.6
const PULL_REVEAL = 0.5

type TaskStageViewProps = {

  ref: RefObject<ViewInstance | null>
  pager: Pager
  slot: number
  session: number
  tileWidth: number
  progress: SharedValue<number>
  origin: SharedValue<Rect | null>
  coveredSlot: SharedValue<number>
  dragX: SharedValue<number>
  dragY: SharedValue<number>
  isVisible: SharedValue<boolean>
  isShielded: SharedValue<boolean>
  onClose: () => void

}

export function TaskStageView({ ref, pager, slot, session, tileWidth, progress, origin, coveredSlot, dragX, dragY, isVisible, isShielded, onClose }: TaskStageViewProps) {

  const { width, height } = useSafeAreaFrame()
  const { bg } = useAppTheme()
  const today = useToday()
  const { problems, answers, isLoading } = useChallenge(today)
  const accountId = useSessionStore((state) => state.activeAccountId)
  const isTaskOpen = useOverlayStore((state) => state.isTaskOpen)
  const canPreload = usePreloadReady()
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
  const contentStyle = useAnimatedStyle(() => ({ transform: [{ translateY: frame.get().hiddenHeight }] }))
  const backgroundStyle = useAnimatedStyle(() => ({ opacity: interpolate(progress.get(), [0, 0.12], [0, 1], 'clamp') }))
  const sessionStyle = useAnimatedStyle(() => ({ opacity: interpolate(progress.get(), [0.25, 0.7], [0, 1], 'clamp') }))

  const tileStyle = useAnimatedStyle(() => ({

    opacity: coveredSlot.get() === NO_TASK ? 0 : interpolate(progress.get(), [0.05, 0.35], [1, 0], 'clamp'),

  }))

  if (accountId === null || !canPreload || isLoading) return null

  return (

    <View
      ref={ref}
      collapsable={false}
      pointerEvents="box-none"
      accessibilityElementsHidden={!isTaskOpen}
      importantForAccessibility={isTaskOpen ? 'auto' : 'no-hide-descendants'}
      style={StyleSheet.absoluteFill}
    >

      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bg }, scrimStyle]} />

      <Animated.View style={[styles.window, { width, height }, windowStyle]}>
        <Animated.View style={[styles.clip, topClipStyle]}>
          <Animated.View style={[styles.clip, bottomClipStyle]}>
            <Animated.View style={[StyleSheet.absoluteFill, contentStyle]}>

              <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bg }, backgroundStyle]}>
                <GrainyGradient />
              </Animated.View>

              {tileWidth > 0 && (

                <Animated.View
                  pointerEvents="none"
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={[styles.tile, tileStyle]}
                >
                  <View style={{ width: tileWidth, transformOrigin: 'top left', transform: [{ scale: width / tileWidth }] }}>
                    <TaskTile topic={problems[slot].topic} isCorrect={answers.get(slot)?.isCorrect} />
                  </View>
                </Animated.View>

              )}

              <Animated.View style={[StyleSheet.absoluteFill, sessionStyle]}>
                <ChallengeSession
                  key={`${accountId}/${today}`}
                  accountId={accountId}
                  date={today}
                  problems={problems}
                  answers={answers}
                  pager={pager}
                  slot={slot}
                  session={session}
                  onClose={onClose}
                />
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
  tile: { position: 'absolute', top: 0, left: 0 },

})