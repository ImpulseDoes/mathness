import { useEffect, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated'
import { useCloseGesture } from '@/hooks/useCloseGesture'
import { usePageStyle, type Pager } from '@/hooks/usePager'
import type { Problem } from '@/lib/challenge/problems'
import { ProblemView } from './problemView'
import { TaskToolbar } from './taskToolbar'

type TaskPageProps = {

  pager: Pager
  slot: number
  session: number
  problem: Problem
  answer: number | null
  isCurrent: boolean
  isRevealed: boolean
  isJustChecked: boolean
  onSelect: (slot: number, answer: number) => void
  onOpenScratchpad: (slot: number) => void
  onOpenHints: () => void

}

export function TaskPage({ pager, slot, session, problem, answer, isCurrent, isRevealed, isJustChecked, onSelect, onOpenScratchpad, onOpenHints }: TaskPageProps) {

  const scrollView = useRef<Animated.ScrollView>(null)
  const style = usePageStyle(pager, slot)
  const isAtTop = useSharedValue(true)
  const closeGesture = useCloseGesture(isAtTop)

  const trackTop = useAnimatedScrollHandler(({ contentOffset }) => {

    isAtTop.set(contentOffset.y <= 0)

  })

  useEffect(() => {

    scrollView.current?.scrollTo({ y: 0, animated: false })

  }, [session])

  return (

    <GestureDetector gesture={closeGesture}>
      <Animated.View
        accessibilityElementsHidden={!isCurrent}
        importantForAccessibility={isCurrent ? 'auto' : 'no-hide-descendants'}
        style={[StyleSheet.absoluteFill, style]}
      >

        <View className="px-5 pt-5">
          <TaskToolbar problem={problem} onOpenScratchpad={() => onOpenScratchpad(slot)} onOpenHints={onOpenHints} />
        </View>

        <Animated.ScrollView
          ref={scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          onScroll={trackTop}
          onContentSizeChange={() => {

            if (isJustChecked) scrollView.current?.scrollToEnd()

          }}
        >
          <ProblemView problem={problem} selected={answer} isRevealed={isRevealed} onSelect={(selected) => onSelect(slot, selected)} />
        </Animated.ScrollView>

      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({

  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 12 },

})