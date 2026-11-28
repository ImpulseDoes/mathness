import { useEffect } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { tapHaptic } from '@/lib/haptics'
import { useAppTheme } from '@/theme/appTheme'
import { ToggleThumb } from './toggleThumb'
import { THUMB_SIZE } from './toggleThumbPath'

const WIDTH = 64
const HEIGHT = 32
const BORDER = 2
const GAP = (HEIGHT - BORDER * 2 - THUMB_SIZE) / 2
const TRAVEL = WIDTH - BORDER * 2 - GAP * 2 - THUMB_SIZE
const DURATION_MS = 380
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1)

type ToggleProps = {

  value: boolean
  disabled?: boolean
  accessibilityLabel: string
  onChange: (value: boolean) => void

}

export function Toggle({ value, disabled, accessibilityLabel, onChange }: ToggleProps) {

  const { fg, fgMuted } = useAppTheme()
  const progress = useSharedValue(value ? 1 : 0)
  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: progress.get() * TRAVEL }] }))
  const fillStyle = useAnimatedStyle(() => ({ opacity: progress.get() * 0.16 }))

  useEffect(() => {

    progress.set(withTiming(value ? 1 : 0, { duration: DURATION_MS, easing: EASE_IN_OUT }))

  }, [value, progress])

  return (

    <Pressable
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      onPress={() => {

        onChange(!value)
        tapHaptic()

      }}
    >
      <Animated.View
        style={[

          styles.track,
          { borderColor: value ? fg : fgMuted, opacity: disabled ? 0.5 : 1, transitionProperty: ['borderColor', 'opacity'], transitionDuration: 200 },

        ]}
      >

        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: fg }, fillStyle]} />

        <Animated.View style={thumbStyle}>
          <ToggleThumb progress={progress} color={fg} />
        </Animated.View>

      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({

  track: { width: WIDTH, height: HEIGHT, borderRadius: HEIGHT / 2, borderWidth: BORDER, padding: GAP, overflow: 'hidden' },

})