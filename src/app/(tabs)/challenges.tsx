import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { ChallengeProgress } from '@/components/challenge/challengeProgress'
import { PrimaryButton } from '@/components/primaryButton'
import { TabScreen } from '@/components/tabScreen'
import { StagedTaskTile } from '@/components/taskStage/stagedTaskTile'
import { useTaskStage } from '@/components/taskStage/taskStageContext'
import { useChallenge } from '@/hooks/useChallenge'
import { useToday } from '@/hooks/useToday'
import { useStrings } from '@/i18n/useStrings'
import { appear, disappear } from '@/lib/motion'

export default function ChallengesScreen() {

  const { challenges: t, tabs, topics } = useStrings()
  const { prepare, open } = useTaskStage()
  const today = useToday()
  const { problems, answers, isLoading } = useChallenge(today)
  const results = problems.map((_, slot) => answers.get(slot)?.isCorrect)
  const correctCount = results.filter((isCorrect) => isCorrect).length
  const nextSlot = problems.findIndex((_, slot) => !answers.has(slot))
  const isDone = nextSlot === -1

  return (

    <TabScreen title={tabs.challenges}>
      {!isLoading && (

        <Animated.View entering={appear}>
          <View className="-mx-3 gap-6 pt-6">

            <View className="gap-5 px-3">

              <Text className="text-[22px] font-bold leading-8 text-fg">
                {isDone ? t.score(correctCount, problems.length) : t.title}{' '}
                <Text className="text-fg/60">{isDone ? t.tomorrow : t.description(problems.length)}</Text>
              </Text>

              <ChallengeProgress results={results} label={t.progress(answers.size, problems.length)} />

            </View>

            <View className="gap-3">
              {problems.map(({ topic }, slot) => {

                const isCorrect = results[slot]
                const status = isCorrect === undefined ? t.todo : isCorrect ? t.correct : t.wrong

                return (

                  <StagedTaskTile
                    key={topic}
                    slot={slot}
                    topic={topic}
                    isCorrect={isCorrect}
                    accessibilityLabel={`${t.task(slot + 1, problems.length)}, ${topics[topic]}, ${status}`}
                  />

                )

              })}
            </View>

            {!isDone && (

              <Animated.View exiting={disappear}>
                <PrimaryButton
                  label={answers.size > 0 ? t.resume : t.start}
                  onPressIn={() => prepare(nextSlot)}
                  onPress={() => open(nextSlot)}
                />
              </Animated.View>

            )}

          </View>
        </Animated.View>

      )}
    </TabScreen>
  )
}