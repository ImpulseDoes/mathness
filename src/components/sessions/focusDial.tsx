import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { DIAL_MINUTES, DIAL_MS, DIAL_SECONDS, getCapsulePath, getCoveredUntil, getDialAngle, getDialDistance, getDialGeometry, getDialMinutes, getLiquidArcPath, getNeedlePath, getPlannedMs, getRingPath, getTicksPath, MINUTE_MS } from '@/lib/focus'
import { EASE_OUT } from '@/lib/motion'
import { DialArt } from './dialArt'

const LIQUID = { damping: 15, stiffness: 170, mass: 0.7 }
const TURN = { duration: 160, easing: EASE_OUT }
const STRETCH = 16
const LABELS = Array.from({ length: 12 }, (_, index) => index * 5)
const LABEL_SIZE = 28

type FocusDialProps = {

  size: number
  fg: string
  bg: string
  accent: string
  minutes: number
  seconds: number
  remainingMs: number
  isIdle: boolean
  isRunning: boolean
  clock: string
  caption: string
  accessibilityLabel: string
  accessibilityValue: string
  onMinutesChange: (minutes: number) => void
  onSecondsChange: (seconds: number) => void

}

function getSecondTurn(remainingMs: number) {

  return (remainingMs % MINUTE_MS) / MINUTE_MS

}

function getNearestTurn(current: number, target: number) {

  return target + Math.round(current - target)

}

function getWrappedSeconds(turn: number) {

  'worklet'

  return ((Math.round(turn * DIAL_SECONDS) % DIAL_SECONDS) + DIAL_SECONDS) % DIAL_SECONDS

}

function getWrappedDelta(delta: number) {

  'worklet'

  return delta > Math.PI ? delta - Math.PI * 2 : delta < -Math.PI ? delta + Math.PI * 2 : delta

}

export function FocusDial({ size, fg, bg, accent, minutes, seconds, remainingMs, isIdle, isRunning, clock, caption, accessibilityLabel, accessibilityValue, onMinutesChange, onSecondsChange }: FocusDialProps) {

  const geometry = getDialGeometry(size)
  const { center, bandOuter, bandInner, arcRadius, faceOuter, faceInner } = geometry
  const faceWidth = faceOuter - faceInner
  const fraction = useSharedValue(remainingMs / DIAL_MS)
  const planned = useSharedValue(getPlannedMs(minutes, seconds) / DIAL_MS)
  const display = useSharedValue(remainingMs / DIAL_MS)
  const wheel = useSharedValue(getSecondTurn(remainingMs))
  const isEnabled = useSharedValue(isIdle)
  const isLive = useSharedValue(isRunning)
  const isDragging = useSharedValue(false)
  const isTurning = useSharedValue(false)
  const lastMinutes = useSharedValue(minutes)
  const lastSeconds = useSharedValue(seconds)
  const lastAngle = useSharedValue(0)
  const arc = useDerivedValue(() => getLiquidArcPath(geometry, display.get(), (fraction.get() - display.get()) * STRETCH))
  const track = useDerivedValue(() => (isEnabled.get() ? '' : getCapsulePath(geometry, planned.get())))
  const coveredUntil = useDerivedValue(() => getCoveredUntil(geometry, display.get()))
  const wheelStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${-wheel.get() * 360}deg` }] }))

  useAnimatedReaction(

    () => fraction.get(),

    (value) => {

      display.set(isLive.get() ? value : withSpring(value, LIQUID))

    },

  )

  useEffect(() => {

    isEnabled.set(isIdle)
    isLive.set(isRunning)

    if (isDragging.get()) return

    const target = getNearestTurn(wheel.get(), getSecondTurn(remainingMs))

    fraction.set(remainingMs / DIAL_MS)
    planned.set(getPlannedMs(minutes, seconds) / DIAL_MS)
    wheel.set(isRunning ? target : withTiming(target, TURN))

  }, [fraction, planned, wheel, isEnabled, isLive, isDragging, remainingMs, minutes, seconds, isIdle, isRunning])

  function setTotal(nextMinutes: number, nextSeconds: number) {

    'worklet'

    fraction.set((nextMinutes * DIAL_SECONDS + nextSeconds) / (DIAL_MINUTES * DIAL_SECONDS))
    planned.set(fraction.get())

  }

  function turn(x: number, y: number) {

    'worklet'

    const angle = getDialAngle(center, x, y)
    const delta = getWrappedDelta(angle - lastAngle.get())

    lastAngle.set(angle)

    if (lastMinutes.get() >= DIAL_MINUTES) return

    wheel.set(wheel.get() - delta / (Math.PI * 2))

    const next = getWrappedSeconds(wheel.get())

    if (next === lastSeconds.get()) return

    lastSeconds.set(next)
    setTotal(lastMinutes.get(), next)
    scheduleOnRN(onSecondsChange, next)

  }

  function follow(x: number, y: number) {

    'worklet'

    const next = getDialMinutes(center, x, y, lastMinutes.get())

    if (next === lastMinutes.get()) return

    const nextSeconds = next >= DIAL_MINUTES ? 0 : lastSeconds.get()

    lastMinutes.set(next)
    lastSeconds.set(nextSeconds)
    setTotal(next, nextSeconds)
    scheduleOnRN(onMinutesChange, next)

  }

  const dragGesture = usePanGesture({

    enabled: isEnabled,
    maxPointers: 1,
    minDistance: 4,

    onActivate: ({ x, y }) => {

      isDragging.set(true)
      isTurning.set(getDialDistance(center, x, y) < faceOuter)
      lastMinutes.set(Math.floor(planned.get() * DIAL_MINUTES + 0.0001))
      lastSeconds.set(getWrappedSeconds(wheel.get()))
      lastAngle.set(getDialAngle(center, x, y))

      if (!isTurning.get()) follow(x, y)

    },

    onUpdate: ({ x, y }) => {

      if (isTurning.get()) turn(x, y)
      else follow(x, y)

    },

    onFinalize: () => {

      if (isTurning.get()) wheel.set(withTiming(Math.round(wheel.get() * DIAL_SECONDS) / DIAL_SECONDS, TURN))

      isDragging.set(false)
      isTurning.set(false)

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
          needle={getNeedlePath(geometry)}
          accent={accent}
          track={track}
          arc={arc}
          wheelStyle={wheelStyle}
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