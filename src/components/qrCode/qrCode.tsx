import { Canvas, ColorMatrix, FractalNoise, Group, LinearGradient, Path, Rect, vec } from '@shopify/react-native-skia'
import { GRAIN_FREQUENCY, grainMatrix } from '@/components/grainyGradient'
import { getQrLayout, type QrCodeProps } from './layout'

const GRAIN = grainMatrix(2.4, -0.7, 0.1)

export function QrCode({ content, size, colors }: QrCodeProps) {

  const { scale, modules, finders, logo } = getQrLayout(content, size)
  const moduleCount = size / scale

  return (

    <Canvas pointerEvents="none" style={{ width: size, height: size }}>

      <Group transform={[{ scale }]}>

        <Path path={`${modules} ${finders}`}>
          <LinearGradient start={vec(0, 0)} end={vec(moduleCount, moduleCount)} colors={colors} />
        </Path>

        <Group transform={[{ translateX: logo.x }, { translateY: logo.y }, { scale: logo.scale }]}>
          <Path path={logo.path}>
            <LinearGradient
              start={vec(-logo.x / logo.scale, -logo.y / logo.scale)}
              end={vec((moduleCount - logo.x) / logo.scale, (moduleCount - logo.y) / logo.scale)}
              colors={colors}
            />
          </Path>
        </Group>

      </Group>

      <Rect x={0} y={0} width={size} height={size} blendMode="srcATop">
        <FractalNoise freqX={GRAIN_FREQUENCY} freqY={GRAIN_FREQUENCY} octaves={3} seed={1} />
        <ColorMatrix matrix={GRAIN} />
      </Rect>
    </Canvas>
  )
}