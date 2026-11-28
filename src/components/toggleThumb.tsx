import { Canvas, Path } from '@shopify/react-native-skia'
import { useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { THUMB_SIZE, toggleThumbPath } from './toggleThumbPath'

type ToggleThumbProps = {

  progress: SharedValue<number>
  color: string

}

export function ToggleThumb({ progress, color }: ToggleThumbProps) {

  const path = useDerivedValue(() => toggleThumbPath(progress.get()))

  return (

    <Canvas style={{ width: THUMB_SIZE, height: THUMB_SIZE }}>
      <Path path={path} color={color} fillType="evenOdd" />
    </Canvas>
  )
}