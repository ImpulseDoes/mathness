import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useStrings } from '@/i18n/useStrings'
import type { Problem } from '@/lib/challenge/problems'
import { enterFromBelow } from '@/lib/motion'
import { AnswerOption } from './answerOption'

type ProblemViewProps = {

  problem: Problem
  selected: number | null
  isRevealed: boolean
  onSelect: (answer: number) => void

}

export function ProblemView({ problem, selected, isRevealed, onSelect }: ProblemViewProps) {

  const t = useStrings()

  return (

    <View className="grow justify-between gap-6">

      <View className="gap-5">

        <Text accessibilityRole="header" className="text-2xl font-bold leading-9 text-fg">{problem.question}</Text>

        {problem.formula && (

          <View className="rounded-3xl border border-fg/10 bg-bg/55 px-5 py-6">
            <Text className="text-center text-2xl font-semibold leading-10 text-fg">{problem.formula}</Text>
          </View>

        )}

      </View>

      <View accessibilityRole="radiogroup" className="gap-3">
        {problem.answers.map((answer, index) => (

          <AnswerOption
            key={answer}
            index={index}
            text={answer}
            isSelected={index === selected}
            isRevealed={isRevealed}
            isCorrect={index === problem.correct}
            onSelect={() => onSelect(index)}
          />

        ))}
      </View>

      {isRevealed && (

        <Animated.View entering={enterFromBelow(0)}>
          <View accessibilityLiveRegion="polite" className="gap-2 rounded-3xl border border-fg/10 bg-bg/55 p-5">
            <Text className="text-sm font-semibold text-fg/80">{t.challenges.solution}</Text>
            <Text className="text-lg leading-8 text-fg">{problem.solution}</Text>
          </View>
        </Animated.View>
      )}
    </View>
  )
}