import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { ErrorMessage } from '@/components/errorMessage'
import { Icon } from '@/components/icon'
import { ExpandTile } from '@/components/overlay/expandTile'
import { PressableScale } from '@/components/pressableScale'
import { topicPaths, useResults, useTaskBank, useTopicName } from '@/hooks/useTaskBank'
import { useStrings } from '@/i18n/useStrings'
import type { CatalogTopic } from '@/lib/taskBank/types'
import { appear, enterFromBelow } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { BankTopicBadge } from './bankTopicBadge'

const SKELETON_ROWS = 4

function useTopicSummary(topic: CatalogTopic) {

  const t = useStrings().taskBank
  const getName = useTopicName()
  const getResult = useResults()
  const paths = topicPaths(topic)
  const solved = paths.filter((path) => getResult(path)).length

  return {

    name: getName(topic),
    summary: solved > 0 ? t.solvedCount(solved, paths.length) : t.taskCount(paths.length),
    solvedShare: solved / paths.length,

  }

}

export function TopicCard({ topic }: { topic: CatalogTopic }) {

  const { fgMuted } = useAppTheme()
  const { name, summary, solvedShare } = useTopicSummary(topic)

  return (

    <View className="flex-row items-center gap-4 rounded-3xl border border-fg/10 bg-bg/55 p-4">

      <BankTopicBadge topicId={topic.id} name={name} size={44} />

      <View className="flex-1 gap-1">

        <Text className="text-base font-semibold text-fg">{name}</Text>
        <Text className="text-sm text-fg/80">{summary}</Text>

        {solvedShare > 0 && (

          <View className="mt-1 h-1 overflow-hidden rounded-full bg-fg/10">
            <View className="h-full rounded-full bg-fg" style={{ width: `${solvedShare * 100}%` }} />
          </View>

        )}

      </View>

      <Icon name="chevronRight" size={22} color={fgMuted} />

    </View>
  )
}

function TopicRow({ topic, index }: { topic: CatalogTopic, index: number }) {

  const { name, summary } = useTopicSummary(topic)

  return (

    <Animated.View entering={enterFromBelow(Math.min(index, 6))}>
      <ExpandTile level="topic" id={topic.id} accessibilityLabel={`${name}, ${summary}`}>
        <TopicCard topic={topic} />
      </ExpandTile>
    </Animated.View>
  )
}

export function TopicList() {

  const { taskBank: t, common } = useStrings()
  const { fg } = useAppTheme()
  const { topics, status, retry } = useTaskBank()
  const isEmpty = topics.length === 0

  return (

    <View className="mt-10 gap-4">

      <View className="gap-1">
        <Text accessibilityRole="header" className="text-[22px] font-bold leading-8 text-fg">{t.title}</Text>
        <Text className="text-base text-fg/75">{t.description}</Text>
      </View>

      {status === 'outdated' && (

        <Animated.View entering={appear}>
          <View className="flex-row items-center gap-3 rounded-2xl bg-fg/10 px-4 py-3">
            <Icon name="alert" size={18} color={fg} />
            <Text className="flex-1 text-sm text-fg">{t.outdated}</Text>
          </View>
        </Animated.View>

      )}

      {isEmpty && status === 'error' && (

        <View className="gap-3">

          <ErrorMessage>{t.loadError}</ErrorMessage>

          <PressableScale accessibilityLabel={t.retry} onPress={retry} className="h-12 items-center justify-center self-start rounded-full bg-fg/10 px-6">
            <Text className="text-base font-semibold text-fg">{t.retry}</Text>
          </PressableScale>

        </View>

      )}

      {isEmpty && status !== 'error' && status !== 'outdated' && (

        <View accessibilityLabel={common.loading} className="gap-3">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (

            <View key={index} className="h-[78px] rounded-3xl bg-fg/5" />

          ))}
        </View>

      )}

      {!isEmpty && (

        <View className="gap-3">
          {topics.map((topic, index) => <TopicRow key={topic.id} topic={topic} index={index} />)}
        </View>
      )}
    </View>
  )
}