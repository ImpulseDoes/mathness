import { Text, View } from 'react-native'
import { IconButton } from '@/components/iconButton'
import { useStrings } from '@/i18n/useStrings'
import type { Problem } from '@/lib/challenge/problems'
import { TopicBadge } from './topicBadge'

type TaskToolbarProps = {

  problem: Problem
  onOpenScratchpad: () => void
  onOpenHints: () => void

}

export function TaskToolbar({ problem, onOpenScratchpad, onOpenHints }: TaskToolbarProps) {

  const { challenges: t, topics } = useStrings()
  const detail = problem.source ?? (problem.difficulty && t.difficulty[problem.difficulty])

  return (

    <View className="min-h-12 flex-row items-center gap-3">

      <TopicBadge topic={problem.topic} size={36} />

      <Text numberOfLines={3} className="flex-1 text-[15px] font-semibold leading-5 text-fg">
        {topics[problem.topic]}
        {detail && <> <Text className="text-fg/40">|</Text> <Text className="text-fg/80">{detail}</Text></>}
      </Text>

      <View className="flex-row gap-2">
        <IconButton icon="expand" label={t.openScratchpad} onPress={onOpenScratchpad} />
        <IconButton icon="bulb" label={t.showHints} onPress={onOpenHints} />
      </View>

    </View>
  )
}