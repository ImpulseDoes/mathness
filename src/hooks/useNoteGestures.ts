import { usePanGesture } from 'react-native-gesture-handler'
import { useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets'
import type { Overlay } from '@/hooks/useOverlay'
import { tapHaptic } from '@/lib/haptics'
import { EASE_OUT } from '@/lib/motion'

const CLOSE_DISTANCE = 110
const CLOSE_VELOCITY = 900
const SWITCH_RATIO = 0.25
const SWITCH_VELOCITY = 500
const EDGE_RESISTANCE = 0.25
const RETURN_SPRING = { damping: 26, stiffness: 320, mass: 1, overshootClamping: true }
const SETTLE_TIMING = { duration: 240, easing: EASE_OUT }

type NoteGestureOptions = {

  overlay: Overlay
  pageWidth: number
  height: number
  count: number
  initialIndex: number
  onSettle: (index: number) => void
  onPrepareClose: () => void
  onClose: () => void

}

export function useNoteGestures({ overlay, pageWidth, height, count, initialIndex, onSettle, onPrepareClose, onClose }: NoteGestureOptions) {

  const position = useSharedValue(initialIndex)
  const activeIndex = useSharedValue(initialIndex)
  const start = useSharedValue(initialIndex)
  const isAtTop = useSharedValue(true)
  const { progress } = overlay

  const closeGesture = usePanGesture({

    enabled: isAtTop,
    maxPointers: 1,
    activeOffsetY: 6,
    failOffsetX: [-24, 24],

    onActivate: () => {

      scheduleOnRN(onPrepareClose)

    },

    onUpdate: ({ translationY }) => {

      progress.set(Math.min(1, Math.max(0, 1 - Math.max(0, translationY) / height)))

    },

    onDeactivate: ({ translationY, velocityY, canceled }) => {

      if (!canceled && (translationY > CLOSE_DISTANCE || velocityY > CLOSE_VELOCITY)) {

        scheduleOnRN(tapHaptic)
        scheduleOnRN(onClose)

        return

      }

      progress.set(withSpring(1, RETURN_SPRING))

    },

  })

  function settle(target: number) {

    'worklet'

    const changes = target !== activeIndex.get()

    if (changes) scheduleOnRN(tapHaptic)

    position.set(withTiming(target, SETTLE_TIMING, (finished) => {

      if (!finished || !changes) return

      activeIndex.set(target)
      scheduleOnRN(onSettle, target)

    }))

  }

  const swipeGesture = usePanGesture({

    maxPointers: 1,
    activeOffsetX: [-14, 14],
    failOffsetY: [-12, 12],

    onActivate: () => {

      start.set(position.get())

    },

    onUpdate: ({ translationX }) => {

      const raw = start.get() - translationX / pageWidth
      const last = count - 1

      position.set(raw < 0 ? raw * EDGE_RESISTANCE : raw > last ? last + (raw - last) * EDGE_RESISTANCE : raw)

    },

    onDeactivate: ({ translationX, velocityX }) => {

      const from = Math.round(start.get())
      const isFlick = Math.abs(velocityX) > SWITCH_VELOCITY
      const isFarEnough = Math.abs(translationX) > pageWidth * SWITCH_RATIO
      const direction = (isFlick ? -Math.sign(velocityX) : -Math.sign(translationX)) || 0
      const target = isFlick || isFarEnough ? Math.min(count - 1, Math.max(0, from + direction)) : from

      settle(target)

    },

  })

  function goTo(index: number) {

    scheduleOnUI(settle, Math.min(count - 1, Math.max(0, index)))

  }

  return { position, activeIndex, isAtTop, closeGesture, swipeGesture, goTo }

}