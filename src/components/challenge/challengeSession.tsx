import { router } from 'expo-router'
import { useRef, useState } from 'react'
import { ScrollView, Text, View, type ScrollViewInstance } from 'react-native'
import Animated, { FadeInRight, ZoomIn } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { IconButton } from '@/components/iconButton'
import { ErrorMessage } from '@/components/onboarding/steps'
import { PressableScale } from '@/components/pressableScale'
import { saveChallengeAnswer } from '@/db/challenges'
import { useDatabase } from '@/db/useDatabase'
import { useChallenge } from '@/hooks/useChallenge'
import { useStrings } from '@/i18n/useStrings'
import { resultHaptic } from '@/lib/haptics'
import { enterFromBelow } from '@/lib/motion'
import { ChallengeProgress } from './challengeProgress'
import { HintSheet } from './hintSheet'
import { ProblemView } from './problemView'
import { TaskToolbar } from './taskToolbar'

const GOOD_SCORE = 0.6

function close() {

  if (router.canGoBack()) router.back()
  else router.replace('/challenges')

}

type ChallengeSessionProps = {

  accountId: number
  date: string
  initialSlot: number

}

export function ChallengeSession({ accountId, date, initialSlot }: ChallengeSessionProps) {

  const { challenges: t, common } = useStrings()
  const db = useDatabase()
  const insets = useSafeAreaInsets()
  const scrollView = useRef<ScrollViewInstance>(null)
  const { problems, answers, isLoading } = useChallenge(date)
  const [slot, setSlot] = useState(initialSlot)
  const [selected, setSelected] = useState<number | null>(null)
  const [isChecked, setIsChecked] = useState(false)
  const [hasMoved, setHasMoved] = useState(false)
  const [hasAnswered, setHasAnswered] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [showsSummary, setShowsSummary] = useState(false)
  const [showsHints, setShowsHints] = useState(false)

  if (isLoading) return null

  const problem = problems[slot]
  const saved = answers.get(slot)
  const answer = saved?.answer ?? selected
  const isRevealed = saved !== undefined || isChecked
  const nextSlot = problems.map((_, index) => (slot + 1 + index) % problems.length).find((index) => index !== slot && !answers.has(index))
  const correctCount = [...answers.values()].filter(({ isCorrect }) => isCorrect).length
  const score = correctCount / problems.length

  const results = problems.map((_, index) => {

    if (index === slot && isChecked && !saved) return selected === problem.correct

    return answers.get(index)?.isCorrect

  })

  function check() {

    if (selected === null || isRevealed) return

    const isCorrect = selected === problem.correct

    try {

      saveChallengeAnswer(db, { accountId, date, slot, topic: problem.topic, answer: selected, isCorrect })
      setHasError(false)
      setIsChecked(true)
      setHasAnswered(true)
      resultHaptic(isCorrect)

    } catch {

      setHasError(true)

    }

  }

  function advance() {

    if (nextSlot !== undefined) {

      setSlot(nextSlot)
      setSelected(null)
      setIsChecked(false)
      setHasMoved(true)

    } else if (hasAnswered && !showsSummary) setShowsSummary(true)
    else close()

  }

  const canPress = isRevealed || selected !== null
  const advanceLabel = nextSlot !== undefined ? t.next : hasAnswered && !showsSummary ? t.showResult : t.done

  return (

    <View className="flex-1">
      <View
        className="flex-1"
        importantForAccessibility={showsHints ? 'no-hide-descendants' : 'auto'}
        style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}
      >

        <View className="h-12 flex-row items-center gap-4 px-5">

          <IconButton icon="close" label={common.close} onPress={close} />

          <View className="flex-1">
            <ChallengeProgress
              results={results}
              current={showsSummary ? undefined : slot}
              label={showsSummary ? t.score(correctCount, problems.length) : t.task(slot + 1, problems.length)}
            />
          </View>

        </View>

        {!showsSummary && (

          <View className="px-5 pt-5">
            <TaskToolbar
              problem={problem}
              onOpenScratchpad={() => router.push({ pathname: '/scratchpad', params: { date, slot } })}
              onOpenHints={() => setShowsHints(true)}
            />
          </View>

        )}

        {showsSummary ? (

          <View className="flex-1 items-center justify-center gap-4 px-7">

            <Animated.View entering={ZoomIn.duration(320)}>
              <Text accessibilityLabel={t.score(correctCount, problems.length)} className="text-[96px] font-bold leading-[112px] text-fg">
                {correctCount}<Text className="text-fg/50">/{problems.length}</Text>
              </Text>
            </Animated.View>

            <Animated.View entering={enterFromBelow(1)}>
              <Text accessibilityRole="header" className="text-center text-[28px] font-bold leading-10 text-fg">
                {score === 1 ? t.results.perfect : score >= GOOD_SCORE ? t.results.good : t.results.weak}
              </Text>
              <Text className="text-center text-lg text-fg/70">{t.tomorrow}</Text>
            </Animated.View>

          </View>

        ) : (

          <ScrollView
            key={slot}
            ref={scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerClassName="grow px-5 pb-3 pt-6"
            onContentSizeChange={() => {

              if (isChecked) scrollView.current?.scrollToEnd()

            }}
          >
            <Animated.View entering={hasMoved ? FadeInRight.duration(280) : enterFromBelow(0)} style={{ flexGrow: 1 }}>
              <ProblemView problem={problem} selected={answer} isRevealed={isRevealed} onSelect={setSelected} />
            </Animated.View>
          </ScrollView>

        )}

        <View className="gap-3 px-5 pt-3">

          {hasError && <ErrorMessage>{t.saveError}</ErrorMessage>}

          <PressableScale
            disabled={!canPress}
            onPress={isRevealed ? advance : check}
            className={`h-16 items-center justify-center rounded-3xl ${canPress ? 'bg-fg' : 'bg-fg/20'}`}
          >
            <Text className={`text-lg font-semibold ${canPress ? 'text-bg' : 'text-fg/60'}`}>{isRevealed ? advanceLabel : t.check}</Text>
          </PressableScale>
        </View>
      </View>

      {showsHints && <HintSheet hints={problem.hints} onClose={() => setShowsHints(false)} />}

    </View>
  )
}