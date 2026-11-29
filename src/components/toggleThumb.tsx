import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { MorphCanvas, MorphPath } from './morphCanvas'
import { HOLE_RADIUS, THUMB_SIZE, toggleThumbPath } from './toggleThumbPath'

type ToggleThumbProps = {

  progress: SharedValue<number>
  color: string

}

export function ToggleThumb({ progress, color }: ToggleThumbProps) {

  const path = useDerivedValue(() => toggleThumbPath(progress.get()))
  const discStyle = useAnimatedStyle(() => ({ opacity: progress.get() === 1 ? 1 : 0 }))

  return (

    <View style={styles.thumb}>

      <View style={[styles.fallback, styles.ring, { borderColor: color }]} />
      <Animated.View style={[styles.fallback, { backgroundColor: color }, discStyle]} />

      <MorphCanvas style={styles.thumb}>
        <MorphPath path={path} color={color} evenOdd />
      </MorphCanvas>

    </View>
  )
}

const styles = StyleSheet.create({

  thumb: { width: THUMB_SIZE, height: THUMB_SIZE },
  fallback: { position: 'absolute', width: THUMB_SIZE, height: THUMB_SIZE, borderRadius: THUMB_SIZE / 2 },
  ring: { borderWidth: THUMB_SIZE / 2 - HOLE_RADIUS },

})