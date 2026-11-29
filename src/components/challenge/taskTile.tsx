import { Text, View } from 'react-native'
import { Icon } from '@/components/icon'
import { useStrings } from '@/i18n/useStrings'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'
import type { TopicId } from '@/theme/topics'
import { TopicBadge } from './topicBadge'

type TaskTileProps = {

  topic: TopicId
  isCorrect: boolean | undefined

}

export function TaskTile({ topic, isCorrect }: TaskTileProps) {

  const { challenges: t, topics } = useStrings()
  const { fgMuted, isDark } = useAppTheme()

  return (

    <View className="flex-row items-center gap-4 rounded-3xl border border-fg/10 bg-bg/55 p-4">

      <TopicBadge topic={topic} size={44} />

      <View className="flex-1">
        <Text className="text-base font-semibold text-fg">{topics[topic]}</Text>
        <Text className="text-sm text-fg/80">{isCorrect === undefined ? t.todo : isCorrect ? t.correct : t.wrong}</Text>
      </View>

      {isCorrect === undefined
        ? <Icon name="chevronRight" size={22} color={fgMuted} />
        : <Icon name={isCorrect ? 'check' : 'close'} size={24} color={getResultColor(isCorrect, isDark)} />}

    </View>
  )
}