import { Canvas, Path, RoundedRect } from '@shopify/react-native-skia'
import { StyleSheet } from 'react-native'
import { useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { getNoteShapePath, NOTE_BODY_TOP } from '@/lib/noteShape'
import { NOTE_INK } from '@/theme/noteColors'

const HANDLE_WIDTH = 20
const HANDLE_HEIGHT = 3

type NoteShapeProps = {

  width: number
  height: SharedValue<number>
  lift: SharedValue<number>
  color: string

}

export function NoteShape({ width, height, lift, color }: NoteShapeProps) {

  const path = useDerivedValue(() => getNoteShapePath(width, Math.max(height.get(), NOTE_BODY_TOP * 3), lift.get()))
  const handleY = useDerivedValue(() => NOTE_BODY_TOP - 6.5 - lift.get() * 3)
  const handleWidth = useDerivedValue(() => HANDLE_WIDTH + lift.get() * 12)
  const handleX = useDerivedValue(() => (width - handleWidth.get()) / 2)

  return (

    <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Path path={path} color={color} />
      <RoundedRect x={handleX} y={handleY} width={handleWidth} height={HANDLE_HEIGHT} r={HANDLE_HEIGHT / 2} color={NOTE_INK} opacity={0.25} />
    </Canvas>
  )
}