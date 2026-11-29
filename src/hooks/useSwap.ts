import { useLayoutEffect, useRef, useState } from 'react'
import { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { EASE_OUT } from '@/lib/motion'

const DISTANCE = 28
const EXIT = { duration: 110, easing: Easing.in(Easing.quad) }
const ENTER = { duration: 240, easing: EASE_OUT }

export function useSwap() {

  const opacity = useSharedValue(1)
  const offset = useSharedValue(0)
  const direction = useRef(1)
  const [swapCount, setSwapCount] = useState(0)
  const style = useAnimatedStyle(() => ({ opacity: opacity.get(), transform: [{ translateX: offset.get() }] }))

  useLayoutEffect(() => {

    if (swapCount === 0) return

    offset.set(direction.current * DISTANCE)
    offset.set(withTiming(0, ENTER))
    opacity.set(withTiming(1, ENTER))

  }, [swapCount, offset, opacity])

  function swap(step: 1 | -1, change: () => void) {

    function applyChange() {

      change()
      setSwapCount((count) => count + 1)

    }

    direction.current = step
    offset.set(withTiming(-step * DISTANCE, EXIT))

    opacity.set(withTiming(0, EXIT, () => {

      scheduleOnRN(applyChange)

    }))
  }

  return { swap, style }

}