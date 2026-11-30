import type { ReactNode } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { PressableScale } from '@/components/pressableScale'
import { coveredIds, openExpanded, prepareExpanded, registerExpandTile, setTileWidth, type ExpandLevel } from '@/lib/expandStage'

type ExpandTileProps = {

  level: ExpandLevel
  id: string
  accessibilityLabel: string
  children: ReactNode

}

export function ExpandTile({ level, id, accessibilityLabel, children }: ExpandTileProps) {

  const coveredId = coveredIds[level]
  const style = useAnimatedStyle(() => ({ opacity: coveredId.get() === id ? 0 : 1 }))

  return (

    <Animated.View style={style}>
      <PressableScale
        accessibilityLabel={accessibilityLabel}
        onPressIn={() => prepareExpanded(level, id)}
        onPress={() => openExpanded(level, id)}
      >
        <View
          collapsable={false}
          onLayout={({ nativeEvent }) => setTileWidth(level, nativeEvent.layout.width)}
          ref={(tile) => {

            if (tile) return registerExpandTile(level, id, tile)

          }}
        >
          {children}
        </View>
      </PressableScale>
    </Animated.View>
  )
}