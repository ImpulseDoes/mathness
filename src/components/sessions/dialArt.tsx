import { Canvas, Path } from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'
import type { SharedValue } from 'react-native-reanimated'
import { MorphCanvas, MorphPath } from '@/components/morphCanvas'

export type DialArtProps = {

  size: number
  fg: string
  bg: string
  band: string
  hatch: string
  face: string
  ticks: string
  track: SharedValue<string>
  arc: SharedValue<string>
  needle: SharedValue<string>

}

export function DialArt({ size, fg, bg, band, hatch, face, ticks, track, arc, needle }: DialArtProps) {

  return (

    <View pointerEvents="none" style={{ position: 'absolute', width: size, height: size }}>

      <Canvas style={StyleSheet.absoluteFill}>
        <Path path={band} color={fg} opacity={0.07} />
        <Path path={hatch} color={fg} opacity={0.14} />
        <Path path={face} color={fg} />
        <Path path={ticks} color={bg} />
      </Canvas>

      <MorphCanvas style={StyleSheet.absoluteFill}>
        <MorphPath path={track} color={fg} opacity={0.2} />
        <MorphPath path={arc} color={fg} />
        <MorphPath path={needle} color={bg} />
      </MorphCanvas>

    </View>
  )
}