import { router } from 'expo-router'
import { Text, View } from 'react-native'
import { ChallengeProgress } from '@/components/challenge/challengeProgress'
import { TopicBadge } from '@/components/challenge/topicBadge'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { TabScreen } from '@/components/tabScreen'
import { useChallenge } from '@/hooks/useChallenge'
import { useToday } from '@/hooks/useToday'
import { useStrings } from '@/i18n/useStrings'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'

function openTask(slot: number) {

  router.push({ pathname: '/challenge', params: { slot } })

}

export default function ChallengesScreen() {

  const { challenges: t, tabs, topics } = useStrings()
  const { fgMuted, isDark } = useAppTheme()
  const today = useToday()
  const { problems, answers, isLoading } = useChallenge(today)
  const results = problems.map((_, slot) => answers.get(slot)?.isCorrect)
  const correctCount = results.filter((isCorrect) => isCorrect).length
  const nextSlot = problems.findIndex((_, slot) => !answers.has(slot))
  const isDone = nextSlot === -1

  return (

    <TabScreen title={tabs.challenges}>
      {!isLoading && (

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

                <PressableScale
                  key={topic}
                  accessibilityLabel={`${t.task(slot + 1, problems.length)}, ${topics[topic]}, ${status}`}
                  onPress={() => openTask(slot)}
                  className="flex-row items-center gap-4 rounded-3xl border border-fg/10 bg-fg/10 p-4"
                >

                  <TopicBadge topic={topic} size={44} />

                  <View className="flex-1">
                    <Text className="text-base font-semibold text-fg">{topics[topic]}</Text>
                    <Text className="text-sm text-fg/70">{status}</Text>
                  </View>

                  {isCorrect === undefined
                    ? <Icon name="chevronRight" size={22} color={fgMuted} />
                    : <Icon name={isCorrect ? 'check' : 'close'} size={24} color={getResultColor(isCorrect, isDark)} />}

                </PressableScale>

              )

            })}
          </View>

          {!isDone && (

            <PressableScale
              onPress={() => openTask(nextSlot)}
              className="h-16 flex-row items-center justify-center gap-3 rounded-3xl bg-fg"
            >
              <Text className="text-lg font-semibold text-bg">{answers.size > 0 ? t.resume : t.start}</Text>
            </PressableScale>

          )}

        </View>

      )}
    </TabScreen>
  )
}