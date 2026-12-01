import { router } from 'expo-router'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { ZoomIn } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ErrorMessage } from '@/components/errorMessage'
import { IconButton } from '@/components/iconButton'
import { PrimaryButton } from '@/components/primaryButton'
import { saveChallengeAnswer } from '@/db/challenges'
import type { ChallengeAnswer } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { useCloseGesture } from '@/hooks/useCloseGesture'
import { usePagerGesture, type Pager } from '@/hooks/usePager'
import { useSwap } from '@/hooks/useSwap'
import { useStrings } from '@/i18n/useStrings'
import type { Problem } from '@/lib/challenge/problems'
import { resultHaptic } from '@/lib/haptics'
import { EASE_OUT, enterFromBelow } from '@/lib/motion'
import { useOverlayStore } from '@/stores/overlayStore'
import { useTaskBankStore } from '@/stores/taskBankStore'
import { ChallengeProgress } from './challengeProgress'
import { HintSheet } from './hintSheet'
import { TaskPage } from './taskPage'

const GOOD_SCORE = 0.6

type SessionState = {

  id: number
  picks: Record<number, number>
  checked: number[]
  failedSlot: number | null
  showsSummary: boolean

}

function createSession(id: number): SessionState {

  return { id, picks: {}, checked: [], failedSlot: null, showsSummary: false }

}

type ChallengeSessionProps = {

  accountId: number
  date: string
  problems: Problem[]
  answers: Map<number, ChallengeAnswer>
  pager: Pager
  slot: number
  session: number
  onClose: () => void

}

export function ChallengeSession({ accountId, date, problems, answers, pager, slot, session, onClose }: ChallengeSessionProps) {

  const { challenges: t, common } = useStrings()
  const db = useDatabase()
  const insets = useSafeAreaInsets()
  const isTaskOpen = useOverlayStore((state) => state.isTaskOpen)
  const saveResult = useTaskBankStore((state) => state.saveResult)
  const [state, setState] = useState(() => createSession(session))
  const [showsHints, setShowsHints] = useState(false)
  const { swap, style: swapStyle } = useSwap()
  const { picks, checked, failedSlot, showsSummary } = state
  const headerCloseGesture = useCloseGesture()
  const summaryCloseGesture = useCloseGesture()
  const gesture = usePagerGesture(pager, isTaskOpen && !showsSummary && !showsHints)

  if (state.id !== session) setState(createSession(session))

  const problem = problems[slot]
  const selected = picks[slot] ?? null
  const isRevealed = answers.has(slot) || checked.includes(slot)
  const hasAnswered = checked.length > 0
  const nextSlot = problems.map((_, index) => (slot + 1 + index) % problems.length).find((index) => index !== slot && !answers.has(index))
  const correctCount = [...answers.values()].filter(({ isCorrect }) => isCorrect).length
  const score = correctCount / problems.length

  const results = problems.map(({ correct }, index) => {

    const saved = answers.get(index)

    return saved || !checked.includes(index) ? saved?.isCorrect : picks[index] === correct

  })

  function selectAnswer(answeredSlot: number, answer: number) {

    setState((current) => ({ ...current, picks: { ...current.picks, [answeredSlot]: answer } }))

  }

  function openScratchpad(openedSlot: number) {

    router.push({ pathname: '/scratchpad', params: { date, slot: openedSlot } })

  }

  function check() {

    if (selected === null) return

    const isCorrect = selected === problem.correct

    try {

      saveChallengeAnswer(db, { accountId, date, slot, topic: problem.topic, answer: selected, isCorrect })

      if (problem.path) saveResult(accountId, problem.path, isCorrect)

      setState((current) => ({ ...current, checked: [...current.checked, slot], failedSlot: null }))
      resultHaptic(isCorrect)

    } catch {

      setState((current) => ({ ...current, failedSlot: slot }))

    }

  }

  function advance() {

    if (nextSlot !== undefined) pager.goTo(nextSlot)
    else if (hasAnswered && !showsSummary) swap(1, () => setState((current) => ({ ...current, showsSummary: true })))
    else onClose()

  }

  function pressMainButton() {

    if (!pager.isShowing(slot)) return

    if (isRevealed) advance()
    else check()

  }

  const advanceLabel = nextSlot !== undefined ? t.next : hasAnswered && !showsSummary ? t.showResult : t.done

  return (

    <View className="flex-1">
      <View
        collapsable={false}
        className="flex-1"
        importantForAccessibility={showsHints ? 'no-hide-descendants' : 'auto'}
        style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}
      >

        <GestureDetector gesture={headerCloseGesture}>
          <View collapsable={false} className="h-12 flex-row items-center gap-4 px-5">

            <IconButton icon="close" label={common.close} onPress={onClose} />

            <View className="flex-1">
              <ChallengeProgress
                results={results}
                pager={showsSummary ? undefined : pager}
                label={showsSummary ? t.score(correctCount, problems.length) : t.task(slot + 1, problems.length)}
              />
            </View>

          </View>
        </GestureDetector>

        <GestureDetector gesture={gesture}>
          <Animated.View style={[{ flex: 1 }, swapStyle]}>
            {showsSummary ? (

              <GestureDetector gesture={summaryCloseGesture}>
                <View collapsable={false} className="flex-1 items-center justify-center gap-4 px-7">

                  <Animated.View entering={ZoomIn.duration(280).easing(EASE_OUT)}>
                    <Text accessibilityLabel={t.score(correctCount, problems.length)} className="text-[96px] font-bold leading-[112px] text-fg">
                      {correctCount}<Text className="text-fg/75">/{problems.length}</Text>
                    </Text>
                  </Animated.View>

                  <Animated.View entering={enterFromBelow(1)}>
                    <Text accessibilityRole="header" className="text-center text-[28px] font-bold leading-10 text-fg">
                      {score === 1 ? t.results.perfect : score >= GOOD_SCORE ? t.results.good : t.results.weak}
                    </Text>
                    <Text className="text-center text-lg text-fg">{t.tomorrow}</Text>
                  </Animated.View>

                </View>
              </GestureDetector>

            ) : problems.map((pageProblem, index) => (

              <TaskPage
                key={pageProblem.topic}
                pager={pager}
                slot={index}
                session={session}
                problem={pageProblem}
                answer={answers.get(index)?.answer ?? picks[index] ?? null}
                isCurrent={index === slot}
                isRevealed={answers.has(index) || checked.includes(index)}
                isJustChecked={checked.includes(index)}
                onSelect={selectAnswer}
                onOpenScratchpad={openScratchpad}
                onOpenHints={() => setShowsHints(true)}
              />

            ))}
          </Animated.View>
        </GestureDetector>

        <View className="gap-3 px-5 pt-3">

          {failedSlot === slot && <ErrorMessage>{t.saveError}</ErrorMessage>}

          <PrimaryButton
            label={isRevealed ? advanceLabel : t.check}
            disabled={!isRevealed && selected === null}
            onPress={pressMainButton}
          />

        </View>
      </View>

      {showsHints && <HintSheet hints={problem.hints} onClose={() => setShowsHints(false)} />}

    </View>
  )
}