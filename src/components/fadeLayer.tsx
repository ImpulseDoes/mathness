import type { ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import Animated from 'react-native-reanimated'
import { STATE_MS } from '@/lib/motion'

type FadeLayerProps = {

  isVisible: boolean
  className?: string
  style?: ViewStyle
  children?: ReactNode

}

export function FadeLayer({ isVisible, className = '', style, children }: FadeLayerProps) {

  return (

    <Animated.View
      pointerEvents="none"
      style={[

        StyleSheet.absoluteFill,
        { opacity: isVisible ? 1 : 0, transitionProperty: 'opacity', transitionDuration: STATE_MS, transitionTimingFunction: 'ease-out' },

      ]}
    >
      <View className={`flex-1 ${className}`} style={style}>{children}</View>
    </Animated.View>
  )
}