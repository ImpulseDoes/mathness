import { startTransition, useDeferredValue, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BackHandler, Keyboard, type NativeEventSubscription, type ViewInstance } from 'react-native'
import { useSharedValue, withTiming, type WithTimingConfig } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import type { Rect } from '@/lib/expand'
import { coveredIds, getTileRect, getTileWidth, setExpandController, type ExpandLevel } from '@/lib/expandStage'
import { CLOSE_DRAGGED_SCREEN, CLOSE_SCREEN, OPEN_SCREEN } from '@/lib/motion'

type Phase = 'closed' | 'opening' | 'open' | 'closing'

type ExpandStageOptions = {

  level: ExpandLevel
  bottomInset?: number
  onOpenChange?: (isOpen: boolean) => void

}

export type ExpandStage = ReturnType<typeof useExpandStage>['stage']

const nothingShown = { id: null as string | null, previewId: null as string | null, tileWidth: 0 }

export function useExpandStage({ level, bottomInset = 0, onOpenChange }: ExpandStageOptions) {

  const coveredId = coveredIds[level]
  const root = useRef<ViewInstance>(null)
  const phase = useRef<Phase>('closed')
  const currentId = useRef('')
  const backSubscription = useRef<NativeEventSubscription | null>(null)
  const [shown, setShown] = useState(nothingShown)
  const [isOpen, setIsOpen] = useState(false)
  const [isKeyboardLocked, setIsKeyboardLocked] = useState(false)
  const contentId = useDeferredValue(shown.id)
  const progress = useSharedValue(0)
  const origin = useSharedValue<Rect | null>(null)
  const isVisible = useSharedValue(false)
  const isShielded = useSharedValue(false)
  const isOriginReady = useSharedValue(false)
  const x = useSharedValue(0)
  const y = useSharedValue(0)

  function show(id: string) {

    if (currentId.current === id) return

    currentId.current = id
    setShown({ id, previewId: id, tileWidth: getTileWidth(level) })

  }

  function retarget(id: string) {

    currentId.current = id
    setShown((current) => ({ ...current, previewId: id }))

  }

  function aim(id: string) {

    const stageRect = root.current?.getBoundingClientRect()
    const tileRect = getTileRect(level, id)
    let rect: Rect | null = null

    if (stageRect && tileRect && tileRect.width > 0) {

      const left = tileRect.x - stageRect.x
      const top = tileRect.y - stageRect.y
      const centerX = left + tileRect.width / 2
      const centerY = top + tileRect.height / 2
      const isOnScreen = centerX > 0 && centerX < stageRect.width && centerY > 0 && centerY < stageRect.height - bottomInset

      if (isOnScreen) rect = { x: left, y: top, width: tileRect.width, height: tileRect.height }

    }

    origin.set(rect)
    coveredId.set(rect ? id : '')

  }

  function finishOpening() {

    if (phase.current !== 'opening') return

    phase.current = 'open'
    onOpenChange?.(true)
    startTransition(() => setIsOpen(true))

  }

  function finishClosing() {

    if (phase.current !== 'closing') return

    phase.current = 'closed'
    currentId.current = ''
    backSubscription.current?.remove()
    backSubscription.current = null
    onOpenChange?.(false)

    startTransition(() => {

      setIsOpen(false)
      setIsKeyboardLocked(false)
      setShown(nothingShown)

    })
  }

  function lockKeyboard() {

    if (!Keyboard.isVisible()) return

    setIsKeyboardLocked(true)
    Keyboard.dismiss()

  }

  function collapse(config: WithTimingConfig) {

    'worklet'

    isShielded.set(true)

    progress.set(withTiming(0, config, (finished) => {

      if (!finished) return

      coveredId.set('')
      isVisible.set(false)
      isShielded.set(false)
      x.set(0)
      y.set(0)
      scheduleOnRN(finishClosing)

    }))
  }

  function closeWith(config: WithTimingConfig) {

    if (phase.current !== 'open' && phase.current !== 'opening') return

    phase.current = 'closing'
    aim(currentId.current)
    collapse(config)
    lockKeyboard()

  }

  function close() {

    closeWith(CLOSE_SCREEN)

  }

  function closeDragged() {

    closeWith(CLOSE_DRAGGED_SCREEN)

  }

  function prepareClose() {

    if (phase.current !== 'open') return

    aim(currentId.current)
    isOriginReady.set(true)

  }

  function markClosing() {

    if (phase.current !== 'open') return

    phase.current = 'closing'
    lockKeyboard()

  }

  function prepare(id: string) {

    if (phase.current === 'closed') show(id)

  }

  function open(id: string) {

    if (phase.current !== 'closed' || !root.current) return

    phase.current = 'opening'
    aim(id)
    x.set(0)
    y.set(0)
    isVisible.set(true)
    isShielded.set(true)

    progress.set(withTiming(1, OPEN_SCREEN, (finished) => {

      if (!finished) return

      isShielded.set(false)
      scheduleOnRN(finishOpening)

    }))

    backSubscription.current = BackHandler.addEventListener('hardwareBackPress', () => {

      close()

      return true

    })

    show(id)

  }

  useLayoutEffect(() => setExpandController(level, { prepare, open }))

  useEffect(() => () => {

    backSubscription.current?.remove()
    coveredId.set('')

  }, [coveredId])

  const closeDrag = { x, y, isShielded, isOriginReady, prepareClose, markClosing, collapse, closeDragged }

  return {

    root,
    stage: { level, shown, contentId, isOpen, isKeyboardLocked, progress, origin, isVisible, isShielded, closeDrag, retarget, close },

  }
}