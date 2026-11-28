import { Canvas, FractalNoise, LinearGradient, RadialGradient, Rect, vec } from '@shopify/react-native-skia'
import { StyleSheet, useWindowDimensions } from 'react-native'

export function GrainyGradient() {

  const { width, height } = useWindowDimensions()

  return (

    <Canvas style={StyleSheet.absoluteFill}>

      <Rect x={0} y={0} width={width} height={height}>
        <LinearGradient
          start={vec(0, 0)}
          end={vec(width * 0.4, height)}
          colors={['#020309', '#050d2b', '#0a2a8a', '#1d5cf0']}
          positions={[0, 0.3, 0.72, 1]}
        />
      </Rect>

      <Rect x={0} y={0} width={width} height={height} blendMode="screen">
        <RadialGradient
          c={vec(width * 0.9, height * 0.95)}
          r={width * 1.1}
          colors={['rgba(96, 165, 250, 0.75)', 'rgba(37, 99, 235, 0.2)', 'rgba(0, 0, 0, 0)']}
          positions={[0, 0.45, 1]}
        />
      </Rect>

      <Rect x={0} y={0} width={width} height={height} blendMode="overlay" opacity={0.45}>
        <FractalNoise freqX={0.85} freqY={0.85} octaves={3} />
      </Rect>

    </Canvas>

  )

}