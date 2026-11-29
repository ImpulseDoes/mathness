import { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated'
import { scheduleOnUI } from 'react-native-worklets'
import { getSlideSpan, type SlotRect } from '@/lib/fluid'

export const SLIDE_MS = 380

const SLIDE = { duration: SLIDE_MS, easing: Easing.bezier(0.4, 0, 0.2, 1) }

export function useFluidSlide(initialIndex: number) {

  const rects = useSharedValue<SlotRect[]>([])
  const start = useSharedValue<SlotRect | null>(null)
  const target = useSharedValue(initialIndex)
  const progress = useSharedValue(1)

  const span = useDerivedValue(() => {

    const end = rects.get()[target.get()]

    return getSlideSpan(start.get() ?? end, end, progress.get())

  })

  function measureSlot(index: number, { x, width }: SlotRect) {

    rects.modify((current) => {

      'worklet'

      const next = [...current]

      next[index] = { x, width }

      return next

    })

  }

  function slideTo(index: number) {

    scheduleOnUI(() => {

      'worklet'

      const current = span.get()

      start.set(current ? { x: current.left, width: current.right - current.left } : null)
      target.set(index)
      progress.set(0)
      progress.set(withTiming(1, SLIDE))

    })

  }

  return { rects, span, measureSlot, slideTo }

}