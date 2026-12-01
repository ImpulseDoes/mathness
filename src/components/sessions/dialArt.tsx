import { Canvas, Path } from '@shopify/react-native-skia'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import Animated, { type AnimatedStyle, type SharedValue } from 'react-native-reanimated'
import { MorphCanvas, MorphPath } from '@/components/morphCanvas'

export type DialArtProps = {

  size: number
  fg: string
  bg: string
  accent: string
  band: string
  hatch: string
  face: string
  ticks: string
  needle: string
  track: SharedValue<string>
  arc: SharedValue<string>
  wheelStyle: AnimatedStyle<ViewStyle>

}

export function DialArt({ size, fg, bg, accent, band, hatch, face, ticks, needle, track, arc, wheelStyle }: DialArtProps) {

  return (

    <View pointerEvents="none" style={{ position: 'absolute', width: size, height: size }}>

      <Canvas style={StyleSheet.absoluteFill}>
        <Path path={band} color={fg} opacity={0.07} />
        <Path path={hatch} color={fg} opacity={0.14} />
        <Path path={face} color={fg} />
      </Canvas>

      <Animated.View style={[StyleSheet.absoluteFill, wheelStyle]}>
        <Canvas style={StyleSheet.absoluteFill}>
          <Path path={ticks} color={bg} />
        </Canvas>
      </Animated.View>

      <MorphCanvas style={StyleSheet.absoluteFill}>
        <MorphPath path={track} color={fg} opacity={0.2} />
        <MorphPath path={arc} color={fg} />
      </MorphCanvas>

      <Canvas style={StyleSheet.absoluteFill}>
        <Path path={needle} color={accent} />
      </Canvas>

    </View>
  )
}