import { useEffect } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated'
import { useAppTheme } from '@/theme/appTheme'

export const CARET_WIDTH = 3

const LEAD_MS = 90
const TRAIL_MS = 190
const BLINK_DELAY_MS = 600
const BLINK_MS = 480
const RAISED_SCALE = 0.62
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1)

type FluidCaretProps = {

  x: number
  y: number
  size: number
  isRaised: boolean

}

export function FluidCaret({ x, y, size, isRaised }: FluidCaretProps) {

  const { fg } = useAppTheme()
  const isMotionReduced = useReducedMotion()
  const start = useSharedValue(x)
  const end = useSharedValue(x + CARET_WIDTH)
  const top = useSharedValue(y)
  const lift = useSharedValue(isRaised ? 1 : 0)
  const opacity = useSharedValue(1)

  const caretStyle = useAnimatedStyle(() => ({

    opacity: opacity.get(),
    width: end.get() - start.get(),
    transform: [

      { translateX: start.get() },
      { translateY: top.get() - lift.get() * size * 0.5 },
      { scaleY: 1 - lift.get() * (1 - RAISED_SCALE) },

    ],

  }))

  useEffect(() => {

    const changesRow = Math.abs(top.get() - y) > 1
    const movesRight = x > start.get()
    const move = (leads: boolean) => ({ duration: changesRow || leads ? LEAD_MS : TRAIL_MS, easing: EASE_OUT })

    start.set(withTiming(x, move(!movesRight)))
    end.set(withTiming(x + CARET_WIDTH, move(movesRight)))
    top.set(withSpring(y, { duration: 300, dampingRatio: 0.75 }))

  }, [x, y, start, end, top])

  useEffect(() => {

    lift.set(withSpring(isRaised ? 1 : 0, { duration: 350, dampingRatio: 0.6 }))

  }, [isRaised, lift])

  useEffect(() => {

    opacity.set(1)

    if (!isMotionReduced) opacity.set(withDelay(BLINK_DELAY_MS, withRepeat(withTiming(0.15, { duration: BLINK_MS }), -1, true)))

  }, [x, y, isRaised, isMotionReduced, opacity])

  return <Animated.View style={[styles.caret, { height: size, backgroundColor: fg }, caretStyle]} />

}

const styles = StyleSheet.create({

  caret: { position: 'absolute', top: 0, left: 0, borderRadius: CARET_WIDTH / 2 },

})