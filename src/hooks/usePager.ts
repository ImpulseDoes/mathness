import { useLayoutEffect, useRef } from 'react'
import { usePanGesture } from 'react-native-gesture-handler'
import { cancelAnimation, Easing, useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming, type WithTimingConfig } from 'react-native-reanimated'
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets'
import { tapHaptic } from '@/lib/haptics'
import { EASE_OUT } from '@/lib/motion'
import { getDrag, getGrabOffset, getPageDistance, shouldCommit } from '@/lib/pager'
import { isPagerMoving } from '@/lib/screenMotion'

const IDLE = 0
const DRAGGING = 1
const SETTLING = 2
const NO_PAGE = -1
const PARKED = 1.05
const ACTIVATION_DISTANCE = 18
const VERTICAL_FAIL = 10
const MIN_RELEASE_MS = 160
const EXTRA_RELEASE_MS = 160
const SHRINK = 0.08
const FADE = 0.7
const TAP = { duration: 320, easing: Easing.bezier(0.4, 0, 0.2, 1) }
const RETURN = { duration: 240, easing: EASE_OUT }

type PagerOptions = {

  count: number
  width: number
  initialPage?: number
  onSettle: (page: number) => void

}

export type Pager = ReturnType<typeof usePager>

export function usePager({ count, width, initialPage = 0, onSettle }: PagerOptions) {

  const from = useSharedValue(initialPage)
  const to = useSharedValue(initialPage)
  const progress = useSharedValue(0)
  const overscroll = useSharedValue(0)
  const phase = useSharedValue(IDLE)
  const heading = useSharedValue(0)
  const queued = useSharedValue(NO_PAGE)
  const settledPage = useRef(initialPage)
  const settleHandler = useRef(onSettle)
  const goToHandler = useRef<(page: number) => void>(() => { })

  useAnimatedReaction(

    () => phase.get() !== IDLE,

    (isMoving, wasMoving) => {

      if (wasMoving !== null && isMoving !== wasMoving) isPagerMoving.set(isMoving)

    },

  )

  function handleSettle(page: number, nextPage: number) {

    if (page !== settledPage.current) {

      settledPage.current = page
      settleHandler.current(page)

    }

    if (nextPage !== NO_PAGE) goToHandler.current(nextPage)

  }

  function finish(target: 0 | 1, config: WithTimingConfig) {

    'worklet'

    phase.set(SETTLING)
    heading.set(target)

    progress.set(withTiming(target, config, (finished) => {

      if (!finished) return

      const page = target === 1 ? to.get() : from.get()
      const nextPage = queued.get()

      from.set(page)
      to.set(page)
      progress.set(0)
      phase.set(IDLE)
      queued.set(NO_PAGE)
      scheduleOnRN(handleSettle, page, nextPage)

    }))
  }

  function goTo(page: number) {

    scheduleOnUI(() => {

      'worklet'

      if (phase.get() === DRAGGING) {

        queued.set(page)

        return

      }

      if (phase.get() === SETTLING) {

        const destination = heading.get() === 1 ? to.get() : from.get()

        queued.set(page === to.get() || page === from.get() ? NO_PAGE : page)

        if (page === destination) return

        if (page === to.get()) finish(1, TAP)
        else if (page === from.get()) finish(0, TAP)

        return

      }

      if (page === from.get()) return

      to.set(page)
      finish(1, TAP)

    })
  }

  useLayoutEffect(() => {

    settleHandler.current = onSettle
    goToHandler.current = goTo

  })

  function jumpTo(page: number) {

    settledPage.current = page

    scheduleOnUI(() => {

      'worklet'

      cancelAnimation(progress)
      cancelAnimation(overscroll)
      from.set(page)
      to.set(page)
      progress.set(0)
      overscroll.set(0)
      phase.set(IDLE)
      queued.set(NO_PAGE)

    })
  }

  function isShowing(page: number) {

    return phase.get() === IDLE && from.get() === page

  }

  function getDestination() {

    return phase.get() === SETTLING && heading.get() === 1 ? to.get() : from.get()

  }

  return { count, width, from, to, progress, overscroll, phase, queued, finish, goTo, jumpTo, isShowing, getDestination }

}

export function usePagerGesture({ count, width, from, to, progress, overscroll, phase, queued, finish }: Pager, enabled: boolean) {

  const grab = useSharedValue({ from: 0, to: 0, offset: 0 })
  const startX = useSharedValue(0)

  return usePanGesture({

    enabled,
    maxPointers: 1,
    activeOffsetX: [-ACTIVATION_DISTANCE, ACTIVATION_DISTANCE],
    failOffsetY: [-VERTICAL_FAIL, VERTICAL_FAIL],

    onActivate: ({ translationX }) => {

      cancelAnimation(progress)
      cancelAnimation(overscroll)
      phase.set(DRAGGING)
      queued.set(NO_PAGE)
      startX.set(translationX)
      grab.set({ from: from.get(), to: to.get(), offset: getGrabOffset(from.get(), to.get(), progress.get()) })

    },

    onUpdate: ({ translationX }) => {

      if (phase.get() !== DRAGGING) return

      const drag = getDrag(grab.get(), (startX.get() - translationX) / width, count)

      to.set(drag.to)
      progress.set(drag.progress)
      overscroll.set(drag.overscroll)

    },

    onDeactivate: ({ velocityX, canceled }) => {

      if (phase.get() !== DRAGGING) return

      const commits = !canceled && shouldCommit(from.get(), to.get(), progress.get(), velocityX)
      const target = commits ? 1 : 0
      const remaining = Math.abs(target - progress.get())

      if (commits) scheduleOnRN(tapHaptic)

      overscroll.set(withTiming(0, RETURN))
      finish(target, { duration: MIN_RELEASE_MS + EXTRA_RELEASE_MS * remaining, easing: EASE_OUT })

    },

  })

}

export function usePageStyle({ width, from, to, progress, overscroll }: Pager, page: number) {

  return useAnimatedStyle(() => {

    const distance = getPageDistance(page, from.get(), to.get(), progress.get())

    if (distance === null) return { opacity: 1, transform: [{ translateX: (page > from.get() ? PARKED : -PARKED) * width }, { scale: 1 }] }

    return {

      opacity: 1 - Math.abs(distance) * FADE,
      transform: [{ translateX: (distance + overscroll.get()) * width }, { scale: 1 - Math.abs(distance) * SHRINK }],

    }
  })
}