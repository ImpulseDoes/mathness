import { Canvas, Path } from '@shopify/react-native-skia'
import type { SharedValue } from 'react-native-reanimated'

export type FluidIndicatorProps = {

  width: number
  height: number
  color: string
  path: SharedValue<string>

}

export function FluidIndicator({ width, height, color, path }: FluidIndicatorProps) {

  return (

    <Canvas pointerEvents="none" style={{ position: 'absolute', width, height }}>
      <Path path={path} color={color} />
    </Canvas>
  )
}