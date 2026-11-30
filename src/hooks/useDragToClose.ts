import { usePanGesture } from 'react-native-gesture-handler'
import { cancelAnimation, withSpring, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'
import { shouldClose } from '@/lib/expand'
import { tapHaptic } from '@/lib/haptics'
import type { Overlay } from './useOverlay'

const ACTIVATION_DISTANCE = 8
const SIDE_FAIL = 14
const RETURN = { duration: 280, dampingRatio: 0.85 }

export function useDragToClose(overlay: Overlay, isEnabled?: SharedValue<boolean>) {

  const { height } = useSafeAreaFrame()
  const { progress, isShielded, close } = overlay

  function finishDrag() {

    tapHaptic()
    close()

  }

  return usePanGesture({

    enabled: isEnabled ?? true,
    maxPointers: 1,
    activeOffsetY: ACTIVATION_DISTANCE,
    failOffsetY: -ACTIVATION_DISTANCE,
    failOffsetX: [-SIDE_FAIL, SIDE_FAIL],

    onActivate: () => {

      if (!isShielded.get()) cancelAnimation(progress)

    },

    onUpdate: ({ translationY }) => {

      if (isShielded.get()) return

      progress.set(1 - Math.max(0, translationY) / height)

    },

    onDeactivate: ({ translationY, velocityY, canceled }) => {

      if (isShielded.get()) return

      if (!canceled && shouldClose(translationY, velocityY)) scheduleOnRN(finishDrag)
      else progress.set(withSpring(1, RETURN))

    }
  })
}