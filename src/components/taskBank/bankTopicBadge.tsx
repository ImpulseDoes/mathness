import { Text, View } from 'react-native'
import { TopicBadge } from '@/components/challenge/topicBadge'
import { isTopicId } from '@/theme/topics'

export function BankTopicBadge({ topicId, name, size }: { topicId: string, name: string, size: number }) {

  if (isTopicId(topicId)) return <TopicBadge topic={topicId} size={size} />

  return (

    <View className="items-center justify-center rounded-full bg-fg" style={{ width: size, height: size }}>
      <Text className="font-bold text-bg" style={{ fontSize: size * 0.42 }}>{name.slice(0, 1).toUpperCase()}</Text>
    </View>
  )
}