import { Canvas, Path } from '@shopify/react-native-skia'
import { requireNativeView, requireOptionalNativeModule } from 'expo'
import type { ReactNode } from 'react'
import { Platform, processColor, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native'
import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated'
import { devBuildFeaturesEnabled } from '@/lib/runtime'

type NativeMorphProps = ViewProps & {

  path?: string
  fillColor: number
  evenOdd: boolean

}

type MorphCanvasProps = {

  style: StyleProp<ViewStyle>
  children: ReactNode

}

type MorphPathProps = {

  path: SharedValue<string>
  color: string
  opacity?: number
  evenOdd?: boolean

}

const hasNativeView = Platform.OS === 'android' && devBuildFeaturesEnabled && requireOptionalNativeModule('MorphView') !== null
const AnimatedMorphView = hasNativeView ? Animated.createAnimatedComponent(requireNativeView<NativeMorphProps>('MorphView')) : null

function NativeMorphCanvas({ style, children }: MorphCanvasProps) {

  return <View pointerEvents="none" style={style}>{children}</View>

}

function SkiaMorphCanvas({ style, children }: MorphCanvasProps) {

  return <Canvas pointerEvents="none" style={style}>{children}</Canvas>

}

function NativeMorphPath({ path, color, opacity = 1, evenOdd = false }: MorphPathProps) {

  const animatedProps = useAnimatedProps(() => ({ path: path.get() }))

  if (!AnimatedMorphView) return null

  return (

    <AnimatedMorphView
      animatedProps={animatedProps}
      fillColor={processColor(color) as number}
      evenOdd={evenOdd}
      style={[StyleSheet.absoluteFill, { opacity }]}
    />
  )
}

function SkiaMorphPath({ path, color, opacity = 1, evenOdd = false }: MorphPathProps) {

  return <Path path={path} color={color} opacity={opacity} fillType={evenOdd ? 'evenOdd' : 'winding'} />

}

export const MorphCanvas = hasNativeView ? NativeMorphCanvas : SkiaMorphCanvas
export const MorphPath = hasNativeView ? NativeMorphPath : SkiaMorphPath