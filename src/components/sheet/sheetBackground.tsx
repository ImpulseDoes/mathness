import { Canvas, ColorMatrix, FractalNoise, LinearGradient, Rect, vec } from '@shopify/react-native-skia'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { GRAIN_FREQUENCY, grainMatrix } from '@/components/grainyGradient'
import { useAppTheme } from '@/theme/appTheme'
import { getSheetColors, SHEET_GRADIENT_LENGTH } from './sheetColors'

const GRAIN = grainMatrix(2.4, -0.7, 0.08)

export function SheetBackground() {

  const { palette, isDark } = useAppTheme()
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 })
  const colors = getSheetColors(palette, isDark)

  return (

    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundImage: `linear-gradient(${colors[0]}, ${colors[1]} ${SHEET_GRADIENT_LENGTH * 100}%)` }]}
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
    >
      {width > 0 && (

        <Canvas style={StyleSheet.absoluteFill}>
          <Rect x={0} y={0} width={width} height={height}>
            <LinearGradient start={vec(0, 0)} end={vec(0, height * SHEET_GRADIENT_LENGTH)} colors={colors} />
          </Rect>
          <Rect x={0} y={0} width={width} height={height}>
            <FractalNoise freqX={GRAIN_FREQUENCY} freqY={GRAIN_FREQUENCY} octaves={3} seed={5} />
            <ColorMatrix matrix={GRAIN} />
          </Rect>
        </Canvas>
      )}
    </View>
  )
}