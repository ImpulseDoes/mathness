import { StyleSheet, Text } from 'react-native'
import Animated, { FadeOut, useReducedMotion, withDelay, withSpring, withTiming } from 'react-native-reanimated'
import { getTokenWidth, type Cell } from '@/lib/scratchpad/layout'
import type { Token } from '@/lib/scratchpad/editor'
import { useAppTheme } from '@/theme/appTheme'

const STAGGER_MS = 35
const FONT_SCALE = 0.92
const WORD_FONT_SCALE = 0.75
const RAISED_FONT_SCALE = 0.62
const POP = { damping: 13, stiffness: 320, mass: 0.7 }
const SOFT_SYMBOLS = /^[+−·:/=≈<>≤≥≠]$/

function popIn(order: number) {

  return () => {

    'worklet'

    const delay = order * STAGGER_MS

    return {

      initialValues: { opacity: 0, transform: [{ translateY: 10 }, { scale: 0.4 }] },

      animations: {

        opacity: withDelay(delay, withTiming(1, { duration: 60 })),
        transform: [{ translateY: withDelay(delay, withSpring(0, POP)) }, { scale: withDelay(delay, withSpring(1, POP)) }],

      },

    }

  }

}

type GlyphProps = {

  token: Token
  position: Cell
  cellWidth: number
  size: number
  rowHeight: number

}

export function Glyph({ token, position, cellWidth, size, rowHeight }: GlyphProps) {

  const { fg } = useAppTheme()
  const isMotionReduced = useReducedMotion()
  const fontScale = token.isRaised ? RAISED_FONT_SCALE : token.text.length > 1 ? WORD_FONT_SCALE : FONT_SCALE
  const top = position.row * rowHeight + rowHeight - size * (token.isRaised ? 1.5 : 1)

  return (

    <Animated.View
      exiting={FadeOut.duration(90)}
      style={[

        styles.glyph,
        {

          width: cellWidth * getTokenWidth(token),
          height: size,
          transform: [{ translateX: position.column * cellWidth }, { translateY: top }],
          transitionProperty: 'transform',
          transitionDuration: isMotionReduced ? 0 : 160,
          transitionTimingFunction: 'ease-out',

        },

      ]}
    >
      <Animated.View entering={popIn(token.order)}>
        <Text
          allowFontScaling={false}
          style={{

            color: fg,
            fontSize: size * fontScale,
            lineHeight: size,
            fontWeight: '600',
            textAlign: 'center',
            opacity: SOFT_SYMBOLS.test(token.text) ? 0.7 : 1,

          }}
        >
          {token.text}
        </Text>
      </Animated.View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({

  glyph: { position: 'absolute', top: 0, left: 0 },

})