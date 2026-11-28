import { Canvas, Group, Path } from '@shopify/react-native-skia'
import type { SharedValue } from 'react-native-reanimated'
import iconPaths from '@/theme/iconPaths.json'

const GRID = 24

export type IconName = keyof typeof iconPaths

export type IconProps = {

  name: IconName
  size: number
  color: string | SharedValue<string>

}

export function Icon({ name, size, color }: IconProps) {

  return (

    <Canvas style={{ width: size, height: size }}>
      <Group transform={[{ scale: size / GRID }]}>
        <Path path={iconPaths[name]} color={color} fillType="evenOdd" />
      </Group>
    </Canvas>
  )
}