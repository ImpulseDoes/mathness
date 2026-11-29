import { View } from 'react-native'
import { FluidIcon } from '@/components/fluidIcon'
import { useAppTheme } from '@/theme/appTheme'
import { topicSymbols, type TopicId } from '@/theme/topics'

export function TopicBadge({ topic, size }: { topic: TopicId, size: number }) {

  const { bg } = useAppTheme()

  return (

    <View className="items-center justify-center rounded-full bg-fg" style={{ width: size, height: size }}>
      <FluidIcon symbol={topicSymbols[topic]} size={size / 2} color={bg} />
    </View>
  )
}