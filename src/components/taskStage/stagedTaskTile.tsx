import { View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { TaskTile } from '@/components/challenge/taskTile'
import { PressableScale } from '@/components/pressableScale'
import type { TopicId } from '@/theme/topics'
import { useTaskStage } from './taskStageContext'

type StagedTaskTileProps = {

  slot: number
  topic: TopicId
  isCorrect: boolean | undefined
  accessibilityLabel: string

}

export function StagedTaskTile({ slot, topic, isCorrect, accessibilityLabel }: StagedTaskTileProps) {

  const { coveredSlot, registerTile, setTileWidth, prepare, open } = useTaskStage()
  const style = useAnimatedStyle(() => ({ opacity: coveredSlot.get() === slot ? 0 : 1 }))

  return (

    <Animated.View style={style}>
      <PressableScale accessibilityLabel={accessibilityLabel} onPressIn={() => prepare(slot)} onPress={() => open(slot)}>
        <View
          ref={(tile) => registerTile(slot, tile)}
          collapsable={false}
          onLayout={({ nativeEvent: { layout } }) => setTileWidth(layout.width)}
        >
          <TaskTile topic={topic} isCorrect={isCorrect} />
        </View>
      </PressableScale>
    </Animated.View>
  )
}