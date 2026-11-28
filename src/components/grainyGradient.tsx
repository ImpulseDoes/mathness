import { Canvas, ColorMatrix, FractalNoise, LinearGradient, RadialGradient, Rect, vec } from '@shopify/react-native-skia'
import { useEffect, useState } from 'react'
import { PixelRatio, StyleSheet, View } from 'react-native'
import { Easing, interpolateColor, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated'
import { useAppTheme } from '@/theme/appTheme'
import type { Palette } from '@/theme/palettes'

export const grainMatrix = (contrast: number, offset: number, alpha: number) => [

  contrast * 0.33, contrast * 0.33, contrast * 0.33, 0, offset,
  contrast * 0.33, contrast * 0.33, contrast * 0.33, 0, offset,
  contrast * 0.33, contrast * 0.33, contrast * 0.33, 0, offset,
  0, 0, 0, 0, alpha,

]

const SOFT_GRAIN = grainMatrix(2.4, -0.7, 1)
const SPECKLE_GRAIN = grainMatrix(2.2, -0.6, 0.06)
export const GRAIN_FREQUENCY = 0.5 * PixelRatio.get()

function gradientColors(palette: Palette, isDark: boolean) {

  const scheme = isDark ? palette.dark : palette.light

  return [...scheme.stops, `rgba(${scheme.glow}, 0.75)`, `rgba(${scheme.glow}, 0.2)`]

}

export function GrainyGradient() {

  const { palette, isDark } = useAppTheme()
  const [size, setSize] = useState({ width: 0, height: 0 })
  const { width, height } = size
  const from = useSharedValue(gradientColors(palette, isDark))
  const to = useSharedValue(gradientColors(palette, isDark))
  const progress = useSharedValue(1)
  const colors = useDerivedValue(() => to.get().map((color, index) => interpolateColor(progress.get(), [0, 1], [from.get()[index], color])))
  const linearColors = useDerivedValue(() => colors.get().slice(0, 4))
  const glowColors = useDerivedValue(() => [colors.get()[4], colors.get()[5], 'rgba(0, 0, 0, 0)'])

  useEffect(() => {

    from.set(colors.get())
    to.set(gradientColors(palette, isDark))
    progress.set(0)
    progress.set(withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) }))

  }, [palette, isDark, from, to, progress, colors])

  return (

    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(event) => setSize(event.nativeEvent.layout)}
    >
      {width > 0 && (

        <Canvas style={StyleSheet.absoluteFill}>
          <Rect x={0} y={0} width={width} height={height}>
            <LinearGradient start={vec(0, 0)} end={vec(width * 0.4, height)} colors={linearColors} positions={[0, 0.3, 0.72, 1]} />
          </Rect>
          <Rect x={0} y={0} width={width} height={height} blendMode="screen">
            <RadialGradient c={vec(width * 0.9, height * 0.95)} r={width * 1.1} colors={glowColors} positions={[0, 0.45, 1]} />
          </Rect>
          <Rect x={0} y={0} width={width} height={height} blendMode="softLight">
            <FractalNoise freqX={GRAIN_FREQUENCY} freqY={GRAIN_FREQUENCY} octaves={3} seed={1} />
            <ColorMatrix matrix={SOFT_GRAIN} />
          </Rect>
          <Rect x={0} y={0} width={width} height={height}>
            <FractalNoise freqX={GRAIN_FREQUENCY} freqY={GRAIN_FREQUENCY} octaves={3} seed={8} />
            <ColorMatrix matrix={SPECKLE_GRAIN} />
          </Rect>
        </Canvas>
      )}
    </View>
  )
}