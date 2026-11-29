import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated'
import { getFilletImage, getNoteTab, NOTE_BODY_TOP, NOTE_RADIUS } from '@/lib/noteShape'
import { NOTE_INK } from '@/theme/noteColors'

const HANDLE_WIDTH = 20
const HANDLE_HEIGHT = 3
const OVERLAP = 1

type NoteShapeProps = {

  width: number
  lift: SharedValue<number>
  color: string

}

export function NoteShape({ width, lift, color }: NoteShapeProps) {

  const tabStyle = useAnimatedStyle(() => {

    const tab = getNoteTab(lift.get())

    return {

      top: NOTE_BODY_TOP - tab.height,
      left: (width - tab.width) / 2,
      width: tab.width,
      height: tab.height + OVERLAP,
      borderTopLeftRadius: tab.fillet,
      borderTopRightRadius: tab.fillet,

    }

  })

  const leftFilletStyle = useAnimatedStyle(() => {

    const tab = getNoteTab(lift.get())

    return { top: NOTE_BODY_TOP - tab.fillet, left: (width - tab.width) / 2 - tab.fillet, width: tab.fillet, height: tab.fillet }

  })

  const rightFilletStyle = useAnimatedStyle(() => {

    const tab = getNoteTab(lift.get())

    return { top: NOTE_BODY_TOP - tab.fillet, left: (width + tab.width) / 2, width: tab.fillet, height: tab.fillet }

  })

  const handleStyle = useAnimatedStyle(() => {

    const handleWidth = HANDLE_WIDTH + lift.get() * 12

    return { top: NOTE_BODY_TOP - 6.5 - lift.get() * 3, left: (width - handleWidth) / 2, width: handleWidth }

  })

  return (

    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.body, { backgroundColor: color }]} />
      <Animated.View style={[styles.part, { backgroundColor: color }, tabStyle]} />
      <Animated.View style={[styles.part, { backgroundImage: getFilletImage(color, '0%') }, leftFilletStyle]} />
      <Animated.View style={[styles.part, { backgroundImage: getFilletImage(color, '100%') }, rightFilletStyle]} />
      <Animated.View style={[styles.part, styles.handle, handleStyle]} />
    </View>
  )
}

const styles = StyleSheet.create({

  body: { position: 'absolute', top: NOTE_BODY_TOP, right: 0, bottom: 0, left: 0, borderRadius: NOTE_RADIUS },
  part: { position: 'absolute' },
  handle: { height: HANDLE_HEIGHT, borderRadius: HANDLE_HEIGHT / 2, backgroundColor: NOTE_INK, opacity: 0.25 },

})