import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { DIAL_MINUTES, DIAL_MS, getCapsulePath, getCoveredUntil, getDialGeometry, getDialMinutes, getLiquidArcPath, getNeedlePath, getRingPath, getTicksPath } from '@/lib/focus'
import { EASE_OUT } from '@/lib/motion'
import { DialArt } from './dialArt'

const LIQUID = { damping: 15, stiffness: 170, mass: 0.7 }
const POINTER = { duration: 120, easing: EASE_OUT }
const STRETCH = 16
const NEEDLE_WIDTH = 2.5
const LABELS = Array.from({ length: 12 }, (_, index) => index * 5)
const LABEL_SIZE = 28

type FocusDialProps = {

  size: number
  fg: string
  bg: string
  minutes: number
  remainingMs: number
  isIdle: boolean
  isRunning: boolean
  clock: string
  caption: string
  accessibilityLabel: string
  accessibilityValue: string
  onMinutesChange: (minutes: number) => void

}

export function FocusDial({ size, fg, bg, minutes, remainingMs, isIdle, isRunning, clock, caption, accessibilityLabel, accessibilityValue, onMinutesChange }: FocusDialProps) {

  const geometry = getDialGeometry(size)
  const { center, bandOuter, bandInner, arcRadius, faceOuter, faceInner } = geometry
  const faceWidth = faceOuter - faceInner
  const fraction = useSharedValue(remainingMs / DIAL_MS)
  const planned = useSharedValue(minutes / DIAL_MINUTES)
  const display = useSharedValue(remainingMs / DIAL_MS)
  const pointer = useSharedValue(remainingMs / DIAL_MS)
  const isEnabled = useSharedValue(isIdle)
  const isLive = useSharedValue(isRunning)
  const isDragging = useSharedValue(false)
  const lastMinutes = useSharedValue(minutes)
  const arc = useDerivedValue(() => getLiquidArcPath(geometry, display.get(), (fraction.get() - display.get()) * STRETCH))
  const track = useDerivedValue(() => (isEnabled.get() ? '' : getCapsulePath(geometry, planned.get())))
  const needle = useDerivedValue(() => getNeedlePath(geometry, pointer.get(), NEEDLE_WIDTH))
  const coveredUntil = useDerivedValue(() => getCoveredUntil(geometry, display.get()))

  useAnimatedReaction(

    () => fraction.get(),

    (value) => {

      display.set(isLive.get() ? value : withSpring(value, LIQUID))
      pointer.set(isLive.get() ? value : withTiming(value, POINTER))

    },

  )

  useEffect(() => {

    isEnabled.set(isIdle)
    isLive.set(isRunning)

    if (isDragging.get()) return

    const target = remainingMs / DIAL_MS
    const plannedTarget = minutes / DIAL_MINUTES

    fraction.set(target)
    planned.set(plannedTarget)

  }, [fraction, planned, isEnabled, isLive, isDragging, remainingMs, minutes, isIdle, isRunning])

  function follow(x: number, y: number) {

    'worklet'

    const next = getDialMinutes(center, x, y, lastMinutes.get())

    if (next === lastMinutes.get()) return

    lastMinutes.set(next)
    fraction.set(next / DIAL_MINUTES)
    planned.set(next / DIAL_MINUTES)
    scheduleOnRN(onMinutesChange, next)

  }

  const dragGesture = usePanGesture({

    enabled: isEnabled,
    maxPointers: 1,
    minDistance: 4,

    onActivate: ({ x, y }) => {

      isDragging.set(true)
      lastMinutes.set(Math.round(planned.get() * DIAL_MINUTES))
      follow(x, y)

    },

    onUpdate: ({ x, y }) => {

      follow(x, y)

    },

    onFinalize: () => {

      isDragging.set(false)

    },

  })

  function adjust(step: number) {

    const next = Math.min(DIAL_MINUTES, Math.max(1, minutes + step))

    if (isIdle && next !== minutes) onMinutesChange(next)

  }

  return (

    <GestureDetector gesture={dragGesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ text: accessibilityValue }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) => adjust(nativeEvent.actionName === 'increment' ? 1 : -1)}
        style={{ width: size, height: size }}
      >
        <DialArt
          size={size}
          fg={fg}
          bg={bg}
          band={getRingPath(center, bandOuter, bandInner)}
          hatch={getTicksPath(center, bandOuter - 3, bandInner + 3, 180, 1)}
          face={getRingPath(center, faceOuter, faceInner)}
          ticks={getTicksPath(center, faceOuter - faceWidth * 0.22, faceInner + faceWidth * 0.22, 60, 1.6, 5, faceWidth * 0.2)}
          track={track}
          arc={arc}
          needle={needle}
        />

        {LABELS.map((value) => {

          const angle = (value / DIAL_MINUTES) * Math.PI * 2

          return (

            <DialLabel
              key={value}
              value={value}
              left={center + arcRadius * Math.sin(angle) - LABEL_SIZE / 2}
              top={center - arcRadius * Math.cos(angle) - LABEL_SIZE / 2}
              fg={fg}
              bg={bg}
              coveredUntil={coveredUntil}
            />

          )

        })}

        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
          <Text className="text-[44px] font-bold text-fg" style={styles.clock}>{clock}</Text>
          <Text className="mt-0.5 text-sm text-fg/75">{caption}</Text>
        </View>
      </View>
    </GestureDetector>
  )
}

type DialLabelProps = {

  value: number
  left: number
  top: number
  fg: string
  bg: string
  coveredUntil: SharedValue<number>

}

function DialLabel({ value, left, top, fg, bg, coveredUntil }: DialLabelProps) {

  const isCovered = useDerivedValue(() => value <= coveredUntil.get())
  const style = useAnimatedStyle(() => ({ color: isCovered.get() ? bg : fg, opacity: isCovered.get() ? 1 : 0.75 }))

  return (

    <Animated.Text style={[styles.label, { left, top }, style]}>
      {value}
    </Animated.Text>
  )
}

const styles = StyleSheet.create({

  center: { alignItems: 'center', justifyContent: 'center' },
  clock: { fontVariant: ['tabular-nums'], lineHeight: 50 },
  label: { position: 'absolute', width: LABEL_SIZE, height: LABEL_SIZE, lineHeight: LABEL_SIZE, fontSize: 13, fontWeight: '600', textAlign: 'center', includeFontPadding: false },

})