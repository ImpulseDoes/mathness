import type { SharedValue } from 'react-native-reanimated'
import { MorphCanvas, MorphPath } from './morphCanvas'

export type FluidIndicatorProps = {

  width: number | '100%'
  height: number
  color: string
  path: SharedValue<string>

}

export function FluidIndicator({ width, height, color, path }: FluidIndicatorProps) {

  return (

    <MorphCanvas style={{ position: 'absolute', width, height }}>
      <MorphPath path={path} color={color} />
    </MorphCanvas>
  )
}