import { Canvas, ColorMatrix, FractalNoise, LinearGradient, RadialGradient, Rect, vec } from '@shopify/react-native-skia'
import { useEffect, useRef, useState } from 'react'
import { PixelRatio, StyleSheet, View } from 'react-native'
import { Easing, interpolateColor, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { useAppTheme } from '@/theme/appTheme'
import { glowAlpha, type Palette } from '@/theme/palettes'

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
  const [inner, outer] = glowAlpha[isDark ? 'dark' : 'light']

  return [...scheme.stops, `rgba(${scheme.glow}, ${inner})`, `rgba(${scheme.glow}, ${outer})`]

}

function getFallback(palette: Palette, isDark: boolean, width: number) {

  const { stops, glow } = isDark ? palette.dark : palette.light
  const [inner, outer] = glowAlpha[isDark ? 'dark' : 'light']

  return [

    `radial-gradient(circle ${Math.max(1, width * 1.1)}px at 90% 95%, rgba(${glow}, ${inner}), rgba(${glow}, ${outer}) 45%, rgba(${glow}, 0) 100%)`,
    `linear-gradient(165deg, ${stops[0]}, ${stops[1]} 30%, ${stops[2]} 72%, ${stops[3]})`,

  ].join(', ')

}

export function GrainyGradient() {

  const { palette, isDark } = useAppTheme()
  const frame = useSafeAreaFrame()
  const [{ width, height }, setSize] = useState({ width: frame.width, height: frame.height })
  const shownColors = useRef(gradientColors(palette, isDark).join())
  const from = useSharedValue(gradientColors(palette, isDark))
  const to = useSharedValue(gradientColors(palette, isDark))
  const progress = useSharedValue(1)
  const colors = useDerivedValue(() => to.get().map((color, index) => interpolateColor(progress.get(), [0, 1], [from.get()[index], color])))
  const linearColors = useDerivedValue(() => colors.get().slice(0, 4))
  const glowColors = useDerivedValue(() => [colors.get()[4], colors.get()[5], 'rgba(0, 0, 0, 0)'])

  useEffect(() => {

    const nextColors = gradientColors(palette, isDark)

    if (nextColors.join() === shownColors.current) return

    shownColors.current = nextColors.join()
    from.set(colors.get())
    to.set(nextColors)
    progress.set(0)
    progress.set(withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) }))

  }, [palette, isDark, from, to, progress, colors])

  return (

    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundImage: getFallback(palette, isDark, width) }]}
      onLayout={({ nativeEvent: { layout } }) => {

        if (layout.width !== width || layout.height !== height) setSize({ width: layout.width, height: layout.height })

      }}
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