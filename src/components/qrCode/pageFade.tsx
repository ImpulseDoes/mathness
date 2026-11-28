import { Canvas, ColorMatrix, FractalNoise, LinearGradient, Rect, vec } from '@shopify/react-native-skia'
import { useWindowDimensions } from 'react-native'
import { GRAIN_FREQUENCY, grainMatrix } from '@/components/grainyGradient'
import { FADE_HEIGHT, fadeColors, fadePositions, type PageFadeProps } from './fade'

const GRAIN = grainMatrix(2.4, -0.7, 0.08)

export function PageFade({ color }: PageFadeProps) {

  const { width } = useWindowDimensions()

  return (

    <Canvas pointerEvents="none" style={{ width, height: FADE_HEIGHT }}>

      <Rect x={0} y={0} width={width} height={FADE_HEIGHT}>
        <LinearGradient start={vec(0, 0)} end={vec(0, FADE_HEIGHT)} colors={fadeColors(color)} positions={fadePositions} />
      </Rect>

      <Rect x={0} y={0} width={width} height={FADE_HEIGHT} blendMode="srcATop">
        <FractalNoise freqX={GRAIN_FREQUENCY} freqY={GRAIN_FREQUENCY} octaves={3} seed={3} />
        <ColorMatrix matrix={GRAIN} />
      </Rect>

    </Canvas>
  )
}