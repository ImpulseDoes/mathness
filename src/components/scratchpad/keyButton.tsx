import { useEffect, useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler'
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { useAppTheme } from '@/theme/appTheme'

export const KEY_HEIGHT = 48
export const KEY_GAP = 6

const RADIUS = 14
const PRESSED_RADIUS = KEY_HEIGHT / 2
const HOLD_LIMIT_MS = 60_000
const REPEAT_DELAY_MS = 380
const REPEAT_MS = 90
const FASTEST_REPEAT_MS = 35
const ACTIVATE = [{ name: 'activate' }]

const tones = { strong: 'bg-bg/75', soft: 'bg-bg/55', solid: 'bg-fg' }

type KeyButtonProps = {

  id: string
  label: string
  children: ReactNode
  tone?: keyof typeof tones
  selected?: boolean
  repeats?: boolean
  onPress: (id: string) => void

}

export function KeyButton({ id, label, children, tone = 'soft', selected, repeats = false, onPress }: KeyButtonProps) {

  const { fg, bg } = useAppTheme()
  const [isHeld, setIsHeld] = useState(false)
  const pressed = useSharedValue(0)

  const keyStyle = useAnimatedStyle(() => ({

    borderRadius: interpolate(pressed.get(), [0, 1], [RADIUS, PRESSED_RADIUS], 'clamp'),
    transform: [{ scale: 1 - pressed.get() * 0.08 }],

  }))

  const flashStyle = useAnimatedStyle(() => ({ opacity: interpolate(pressed.get(), [0, 1], [0, 0.3], 'clamp') }))

  useEffect(() => {

    if (!isHeld) return

    let delay = REPEAT_MS

    function repeat() {

      onPress(id)
      delay = Math.max(FASTEST_REPEAT_MS, delay * 0.9)
      timer = setTimeout(repeat, delay)

    }

    let timer = setTimeout(repeat, REPEAT_DELAY_MS)

    return () => clearTimeout(timer)

  }, [isHeld, id, onPress])

  function press() {

    onPress(id)

    if (repeats) setIsHeld(true)

  }

  function release() {

    setIsHeld(false)

  }

  const gesture = useTapGesture({

    maxDuration: HOLD_LIMIT_MS,
    hitSlop: KEY_GAP / 2,

    onBegin: () => {

      pressed.set(withTiming(1, { duration: 40 }))
      scheduleOnRN(press)

    },

    onFinalize: () => {

      pressed.set(withSpring(0, { damping: 20, stiffness: 400, mass: 1 }))
      scheduleOnRN(release)

    },

  })

  return (

    <GestureDetector gesture={gesture}>
      <Animated.View
        accessible
        collapsable={false}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected }}
        accessibilityActions={ACTIVATE}
        onAccessibilityAction={() => onPress(id)}
        style={[styles.key, keyStyle]}
      >
        <View className={`absolute inset-0 ${tones[tone]}`} />
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: tone === 'solid' ? bg : fg }, flashStyle]} />
        {children}
      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({

  key: { flex: 1, height: KEY_HEIGHT, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },

})