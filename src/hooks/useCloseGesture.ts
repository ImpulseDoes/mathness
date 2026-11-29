import { usePanGesture } from 'react-native-gesture-handler'
import { cancelAnimation, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { useTaskStage } from '@/components/taskStage/taskStageContext'
import { shouldClose } from '@/lib/expand'
import { tapHaptic } from '@/lib/haptics'
import { CLOSE_DRAGGED_SCREEN } from '@/lib/motion'

const ACTIVATION_DISTANCE = 6
const SIDE_FOLLOW = 0.5
const RETURN = { duration: 260, dampingRatio: 0.8 }

export function useCloseGesture(isEnabled?: SharedValue<boolean>) {

  const { x, y, isShielded, isOriginReady, prepareClose, markClosing, collapse, closeDragged } = useTaskStage().closeDrag
  const isDragging = useSharedValue(false)
  const startX = useSharedValue(0)
  const startY = useSharedValue(0)

  return usePanGesture({

    enabled: isEnabled ?? true,
    maxPointers: 1,
    activeOffsetY: ACTIVATION_DISTANCE,
    failOffsetY: -ACTIVATION_DISTANCE,
    failOffsetX: [-ACTIVATION_DISTANCE, ACTIVATION_DISTANCE],

    onActivate: ({ translationX, translationY }) => {

      if (isShielded.get()) return

      cancelAnimation(x)
      cancelAnimation(y)
      isDragging.set(true)
      isOriginReady.set(false)
      startX.set(translationX - x.get() / SIDE_FOLLOW)
      startY.set(translationY - y.get())
      scheduleOnRN(prepareClose)

    },

    onUpdate: ({ translationX, translationY }) => {

      if (!isDragging.get() || isShielded.get()) return

      x.set((translationX - startX.get()) * SIDE_FOLLOW)
      y.set(Math.max(0, translationY - startY.get()))

    },

    onDeactivate: ({ velocityY, canceled }) => {

      if (!isDragging.get()) return

      isDragging.set(false)

      if (isShielded.get()) return

      if (canceled || !shouldClose(y.get(), velocityY)) {

        x.set(withSpring(0, RETURN))
        y.set(withSpring(0, RETURN))

        return

      }

      scheduleOnRN(tapHaptic)

      if (isOriginReady.get()) {

        scheduleOnRN(markClosing)
        collapse(CLOSE_DRAGGED_SCREEN)

      } else scheduleOnRN(closeDragged)

    },

  })

}