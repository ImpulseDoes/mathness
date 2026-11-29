import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BackHandler, View, type NativeEventSubscription, type ViewInstance } from 'react-native'
import { useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'
import { navBarHeight } from '@/components/navBar/navBar'
import type { Rect } from '@/lib/expand'
import { CLOSE_SCREEN, OPEN_SCREEN } from '@/lib/motion'
import { useOverlayStore } from '@/stores/overlayStore'
import { NO_TASK, TaskStageContext } from './taskStageContext'
import { TaskStageView } from './taskStageView'

type Phase = 'closed' | 'opening' | 'open' | 'closing'

export function TaskStageProvider({ children }: { children: ReactNode }) {

  const insets = useSafeAreaInsets()
  const isTaskOpen = useOverlayStore((state) => state.isTaskOpen)
  const stage = useRef<ViewInstance>(null)
  const tiles = useRef(new Map<number, ViewInstance>())
  const phase = useRef<Phase>('closed')
  const currentSlot = useRef(0)
  const backSubscription = useRef<NativeEventSubscription | null>(null)
  const [slot, setSlot] = useState(0)
  const [session, setSession] = useState(0)
  const [tileWidth, setTileWidth] = useState(0)
  const progress = useSharedValue(0)
  const origin = useSharedValue<Rect | null>(null)
  const coveredSlot = useSharedValue(NO_TASK)
  const isVisible = useSharedValue(false)
  const isShielded = useSharedValue(false)

  useEffect(() => () => {

    backSubscription.current?.remove()
    useOverlayStore.setState({ isTaskOpen: false })

  }, [])

  function registerTile(tileSlot: number, tile: ViewInstance | null) {

    if (tile) tiles.current.set(tileSlot, tile)
    else tiles.current.delete(tileSlot)

  }

  function changeSlot(newSlot: number) {

    currentSlot.current = newSlot
    setSlot(newSlot)

  }

  function prepare(newSlot: number) {

    if (phase.current === 'closed') changeSlot(newSlot)

  }

  function moveOrigin(tileSlot: number) {

    const stageRect = stage.current?.getBoundingClientRect()
    const tileRect = tiles.current.get(tileSlot)?.getBoundingClientRect()
    let rect: Rect | null = null

    if (stageRect && tileRect && tileRect.width > 0) {

      const y = tileRect.y - stageRect.y
      const center = y + tileRect.height / 2

      if (center > 0 && center < stageRect.height - navBarHeight(insets.bottom)) {

        rect = { x: tileRect.x - stageRect.x, y, width: tileRect.width, height: tileRect.height }

      }

    }

    origin.set(rect)
    coveredSlot.set(rect ? tileSlot : NO_TASK)

  }

  function finishOpening() {

    if (phase.current !== 'opening') return

    phase.current = 'open'
    useOverlayStore.setState({ isTaskOpen: true })

  }

  function finishClosing() {

    phase.current = 'closed'
    backSubscription.current?.remove()
    backSubscription.current = null
    useOverlayStore.setState({ isTaskOpen: false })
    setSession((count) => count + 1)

  }

  function close() {

    if (phase.current !== 'open' && phase.current !== 'opening') return

    phase.current = 'closing'
    moveOrigin(currentSlot.current)
    isShielded.set(true)

    progress.set(withTiming(0, CLOSE_SCREEN, (finished) => {

      if (!finished) return

      coveredSlot.set(NO_TASK)
      isVisible.set(false)
      isShielded.set(false)
      scheduleOnRN(finishClosing)

    }))
  }

  function open(newSlot: number) {

    if (phase.current !== 'closed' || !stage.current) return

    phase.current = 'opening'

    backSubscription.current = BackHandler.addEventListener('hardwareBackPress', () => {

      close()

      return true

    })

    changeSlot(newSlot)
    moveOrigin(newSlot)
    isVisible.set(true)
    isShielded.set(true)

    progress.set(withTiming(1, OPEN_SCREEN, (finished) => {

      if (!finished) return

      isShielded.set(false)
      scheduleOnRN(finishOpening)

    }))
  }

  return (

    <TaskStageContext value={{ coveredSlot, registerTile, setTileWidth, prepare, open }}>

      <View
        collapsable={false}
        accessibilityElementsHidden={isTaskOpen}
        importantForAccessibility={isTaskOpen ? 'no-hide-descendants' : 'auto'}
        style={{ flex: 1 }}
      >
        {children}
      </View>

      <TaskStageView
        ref={stage}
        slot={slot}
        session={session}
        tileWidth={tileWidth}
        progress={progress}
        origin={origin}
        coveredSlot={coveredSlot}
        isVisible={isVisible}
        isShielded={isShielded}
        onChangeSlot={changeSlot}
        onClose={close}
      />

    </TaskStageContext>
  )
}