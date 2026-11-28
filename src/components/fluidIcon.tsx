import { Canvas, Group, Path } from '@shopify/react-native-skia'
import type { FluidShape } from '@/theme/fluidPath'

export type FluidIconProps = {

  shape: FluidShape
  size: number
  color: string

}

export function FluidIcon({ shape, size, color }: FluidIconProps) {

  const scale = size / Math.max(shape.width, shape.height)
  const translateX = (size - shape.width * scale) / 2
  const translateY = (size - shape.height * scale) / 2

  return (

    <Canvas style={{ width: size, height: size }}>
      <Group transform={[{ translateX }, { translateY }, { scale }]}>
        <Path path={shape.path} color={color} />
      </Group>
    </Canvas>
  )
}