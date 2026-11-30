import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { ChallengeProgress } from '@/components/challenge/challengeProgress'
import { tabs } from '@/components/navBar/tabs'
import { PrimaryButton } from '@/components/primaryButton'
import { useTabPager } from '@/components/tabPager/tabPagerProvider'
import { TabScreen } from '@/components/tabScreen'
import { TopicList } from '@/components/taskBank/topicList'
import { useTaskStage } from '@/components/taskStage/taskStageContext'
import { useActiveAccount } from '@/hooks/useActiveAccount'
import { useChallenge } from '@/hooks/useChallenge'
import { useToday } from '@/hooks/useToday'
import { useStrings } from '@/i18n/useStrings'
import { appear } from '@/lib/motion'

const CHALLENGES_PAGE = tabs.findIndex((tab) => tab.name === 'challenges')

export default function HomeScreen() {

  const { home: t, challenges } = useStrings()
  const { account } = useActiveAccount()
  const { pager } = useTabPager()
  const { prepare, open } = useTaskStage()
  const today = useToday()
  const { problems, answers, isLoading } = useChallenge(today)
  const results = problems.map((_, slot) => answers.get(slot)?.isCorrect)
  const correctCount = results.filter((isCorrect) => isCorrect).length
  const nextSlot = problems.findIndex((_, slot) => !answers.has(slot))
  const isDone = nextSlot === -1

  return (

    <TabScreen title={account ? t.greeting(account.name) : undefined} paddingBottom={32}>
      {!isLoading && (

        <Animated.View entering={appear}>
          <View className="mt-6 gap-5 rounded-3xl border border-fg/10 bg-bg/55 p-5">

            <Text className="text-[22px] font-bold leading-8 text-fg">
              {isDone ? challenges.score(correctCount, problems.length) : challenges.title}{' '}
              <Text className="text-fg/75">{isDone ? challenges.tomorrow : challenges.description(problems.length)}</Text>
            </Text>

            <ChallengeProgress results={results} label={challenges.progress(answers.size, problems.length)} />

            {isDone
              ? <PrimaryButton label={t.seeAnswers} onPress={() => pager.goTo(CHALLENGES_PAGE)} />
              : (

                <PrimaryButton
                  label={answers.size > 0 ? challenges.resume : challenges.start}
                  onPressIn={() => prepare(nextSlot)}
                  onPress={() => open(nextSlot)}
                />
              )}
          </View>
        </Animated.View>
      )}
      <TopicList />
    </TabScreen>
  )
}