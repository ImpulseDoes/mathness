import { useEffect, useRef, useState, type ReactNode } from 'react'
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, { cancelAnimation, ReduceMotion, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withSpring, withTiming, type SharedValue } from 'react-native-reanimated'
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets'
import { PressableScale } from '@/components/pressableScale'
import { tapHaptic } from '@/lib/haptics'
import { EASE_OUT } from '@/lib/motion'
import { COVERED_AT, noteStage, registerTile } from '@/lib/noteStage'
import { findMerge, getMergePoint, getNearestOrder, getNoteFrames, hasPassed, isStill, NOTE_GAP, type DragPoint, type NoteFrame } from '@/lib/notes'
import type { Note } from '@/stores/notebookStore'
import { noteColors } from '@/theme/noteColors'
import { NoteShape } from './noteShape'

const LONG_PRESS_MS = 260
const SWAP_DELAY_MS = 120
const APPROACH_STEP = 4
const HOVER_SCALE = 0.05
const MERGE_SHRINK = 0.2
const MOVE_SPRING = { damping: 22, stiffness: 240, mass: 0.9 }
const LIFT_SPRING = { damping: 20, stiffness: 260, mass: 1 }
const DROP_SPRING = { damping: 32, stiffness: 300, mass: 0.9 }
const DROP_TIMING = { duration: 280, easing: EASE_OUT }
const MERGE_TIMING = { duration: 240, easing: EASE_OUT }
const APPEAR_TIMING = { duration: 220, easing: EASE_OUT }
const RISE_TIMING = { duration: 460, easing: EASE_OUT }
const RISE_DISTANCE = 96
const RISE_DELAY_MS = 60
const RISE_STAGGER_MS = 35
const MAX_STAGGERED = 7
const { hiddenId: openedId, progress: openProgress } = noteStage
const lastHeights = new Map<string, number>()
let lastWidth = 0

function rememberWidth(width: number) {

  if (width !== lastWidth) lastHeights.clear()

  lastWidth = width

}

function rememberHeight(id: string, height: number) {

  lastHeights.set(id, height)

}

function getInitialGrid(notes: Note[]) {

  const order = notes.map((note) => note.id)
  const wide = Object.fromEntries(notes.map((note) => [note.id, note.isGroup]))
  const heights: Record<string, number> = {}

  for (const id of order) {

    const height = lastHeights.get(id)

    if (height !== undefined) heights[id] = height

  }

  return { order, wide, heights, width: lastWidth, height: lastWidth > 0 ? getNoteFrames(order, heights, wide, lastWidth).height : 0 }

}

type GridState = {

  layout: SharedValue<{ frames: Record<string, NoteFrame>, height: number }>
  order: SharedValue<string[]>
  heights: SharedValue<Record<string, number>>
  wide: SharedValue<Record<string, boolean>>
  width: SharedValue<number>
  canMerge: SharedValue<boolean>
  openedOpacity: SharedValue<number>
  activeId: SharedValue<string>
  hiddenId: SharedValue<string>
  dragX: SharedValue<number>
  dragY: SharedValue<number>
  touchX: SharedValue<number>
  touchY: SharedValue<number>
  mergeTarget: SharedValue<string>
  dropVersion: SharedValue<number>
  pendingReach: SharedValue<number | null>
  swapPoint: SharedValue<DragPoint | null>
  swapTimer: SharedValue<number>
  ghostVisible: SharedValue<number>
  ghostLift: SharedValue<number>
  ghostLeave: SharedValue<number>

}

type GridItemProps = {

  note: Note
  itemWidth: number
  enterIndex: number
  grid: GridState
  canDrag: boolean
  label: string
  children: ReactNode
  onPrepare: (id: string) => void
  onOpen: (note: Note) => void
  onDrop: (order: string[], version: number) => void
  onMerge: (dragId: string, targetId: string) => void

}

function GridItem({ note, itemWidth, enterIndex, grid, canDrag, label, children, onPrepare, onOpen, onDrop, onMerge }: GridItemProps) {

  const id = note.id
  const hasAppeared = useRef(false)
  const { layout: gridLayout, activeId, hiddenId, openedOpacity, mergeTarget: currentTarget } = grid
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  const start = useSharedValue({ x: 0, y: 0 })
  const height = useSharedValue(0)
  const appear = useSharedValue(0)
  const rise = useSharedValue(enterIndex === -1 ? 0 : RISE_DISTANCE)
  const hover = useSharedValue(0)

  useAnimatedReaction(

    () => gridLayout.get().frames[id] ?? null,

    (frame) => {

      if (!frame || activeId.get() === id) return

      if (appear.get() === 0 || hiddenId.get() === id) {

        x.set(frame.x)
        y.set(frame.y)

        return

      }

      x.set(withSpring(frame.x, MOVE_SPRING))
      y.set(withSpring(frame.y, MOVE_SPRING))

    },

  )

  useAnimatedReaction(

    () => currentTarget.get() === id,

    (isTarget, wasTarget) => {

      if (isTarget !== wasTarget) hover.set(withSpring(isTarget ? 1 : 0, LIFT_SPRING))

    },

  )

  function cancelMove() {

    'worklet'

    if (grid.pendingReach.get() === null) return

    grid.pendingReach.set(null)
    cancelAnimation(grid.swapTimer)

  }

  function getMove() {

    'worklet'

    return getNearestOrder(grid.order.get(), grid.heights.get(), grid.wide.get(), grid.width.get(), id, { x: grid.dragX.get(), y: grid.dragY.get() })

  }

  function moveTo(order: string[]) {

    'worklet'

    cancelMove()
    grid.swapPoint.set({ x: grid.dragX.get(), y: grid.dragY.get() })
    grid.order.set(order)

  }

  function moveSoon(reach: number) {

    'worklet'

    const pendingReach = grid.pendingReach.get()

    if (pendingReach !== null && reach > pendingReach - APPROACH_STEP) return

    grid.pendingReach.set(reach)
    grid.swapTimer.set(0)
    grid.swapTimer.set(withDelay(SWAP_DELAY_MS, withTiming(1, { duration: 0, reduceMotion: ReduceMotion.Never }, (finished) => {

      if (!finished || grid.activeId.get() !== id || grid.pendingReach.get() === null) return

      const order = getMove()

      grid.pendingReach.set(null)

      if (order) moveTo(order)

    }), ReduceMotion.Never))

  }

  const gesture = usePanGesture({

    enabled: canDrag,
    maxPointers: 1,
    activateAfterLongPress: LONG_PRESS_MS,

    onBegin: () => {

      if (grid.activeId.get() === '') scheduleOnRN(onPrepare, id)

    },

    onActivate: ({ x: touchX, y: touchY }) => {

      start.set({ x: x.get(), y: y.get() })
      grid.dragX.set(x.get())
      grid.dragY.set(y.get())
      grid.touchX.set(touchX)
      grid.touchY.set(touchY)
      rise.set(0)
      grid.mergeTarget.set('')
      grid.pendingReach.set(null)
      grid.swapPoint.set(null)
      grid.ghostLeave.set(0)
      grid.ghostVisible.set(1)
      grid.ghostLift.set(withSpring(1, LIFT_SPRING))
      grid.hiddenId.set(id)
      grid.activeId.set(id)
      scheduleOnRN(tapHaptic)

    },

    onUpdate: ({ translationX, translationY }) => {

      if (grid.activeId.get() !== id) return

      const dragX = start.get().x + translationX
      const dragY = start.get().y + translationY
      const position = { x: dragX, y: dragY }
      const swapPoint = grid.swapPoint.get()

      grid.dragX.set(dragX)
      grid.dragY.set(dragY)

      if (swapPoint && isStill(swapPoint, position)) return

      grid.swapPoint.set(null)

      if (!grid.canMerge.get() || grid.wide.get()[id]) {

        const order = getMove()

        if (order) moveTo(order)

        return

      }

      const heights = grid.heights.get()
      const heldId = grid.mergeTarget.get()
      const { frames } = getNoteFrames(grid.order.get(), heights, grid.wide.get(), grid.width.get())
      const point = getMergePoint(position, { x: grid.touchX.get(), y: grid.touchY.get() }, itemWidth, height.get())
      const merge = findMerge(frames, heights, id, heldId, point)

      grid.mergeTarget.set(merge.id)

      if (merge.id !== '') {

        cancelMove()

        if (merge.id !== heldId) scheduleOnRN(tapHaptic)

        return

      }

      const order = getMove()

      if (!order) cancelMove()
      else if (heldId !== '' && hasPassed(frames, heights, id, heldId, point)) moveTo(order)
      else moveSoon(merge.reach)

    },

    onDeactivate: ({ canceled }) => {

      if (grid.activeId.get() !== id) return

      const mergeTarget = canceled ? '' : grid.mergeTarget.get()
      const order = canceled || mergeTarget !== '' ? null : getMove()

      cancelMove()

      if (order) grid.order.set(order)

      const heights = grid.heights.get()
      const { frames } = getNoteFrames(grid.order.get(), heights, grid.wide.get(), grid.width.get())

      if (mergeTarget !== '' && frames[mergeTarget]) {

        const target = frames[mergeTarget]
        const targetHeight = heights[mergeTarget] ?? height.get()

        grid.dragX.set(withTiming(target.x + (target.width - itemWidth) / 2, MERGE_TIMING))
        grid.dragY.set(withTiming(target.y + (targetHeight - height.get()) / 2, MERGE_TIMING))
        grid.ghostLeave.set(withTiming(1, MERGE_TIMING, (finished) => {

          if (finished) scheduleOnRN(onMerge, id, mergeTarget)

        }))

        return

      }

      const frame = frames[id] ?? { x: start.get().x, y: start.get().y }

      x.set(frame.x)
      y.set(frame.y)
      grid.activeId.set('')
      grid.mergeTarget.set('')
      grid.ghostLift.set(withTiming(0, DROP_TIMING))
      grid.dragX.set(withSpring(frame.x, DROP_SPRING))
      grid.dragY.set(withSpring(frame.y, DROP_SPRING, (finished) => {

        if (!finished || grid.hiddenId.get() !== id) return

        grid.hiddenId.set('')
        grid.ghostVisible.set(0)

      }))

      grid.dropVersion.set(grid.dropVersion.get() + 1)
      scheduleOnRN(onDrop, grid.order.get(), grid.dropVersion.get())

    },

  })

  const style = useAnimatedStyle(() => ({

    opacity: hiddenId.get() === id ? 0 : appear.get() * (openedId.get() === id ? openedOpacity.get() : 1),
    transform: [{ translateX: x.get() }, { translateY: y.get() + rise.get() }, { scale: 1 + hover.get() * HOVER_SCALE }],

  }))

  function measure({ nativeEvent: { layout } }: LayoutChangeEvent) {

    const measured = layout.height

    rememberHeight(id, measured)
    height.set(measured)
    grid.heights.modify((current) => {

      'worklet'

      return { ...current, [id]: measured }

    })

    if (hasAppeared.current) return

    const delay = enterIndex === -1 ? 0 : RISE_DELAY_MS + Math.min(enterIndex, MAX_STAGGERED) * RISE_STAGGER_MS

    hasAppeared.current = true
    appear.set(withDelay(delay, withTiming(1, APPEAR_TIMING)))
    rise.set(withDelay(delay, withTiming(0, RISE_TIMING)))

  }

  return (

    <Animated.View style={[styles.item, { width: itemWidth }, style]}>
      <GestureDetector gesture={gesture}>
        <View
          ref={(view) => {

            registerTile(id, view)

            return () => registerTile(id, null)

          }}
          collapsable={false}
          onLayout={measure}
        >
          <NoteShape width={itemWidth} lift={hover} color={noteColors[note.color]} />
          <PressableScale accessibilityLabel={label} onPress={() => onOpen(note)}>
            {children}
          </PressableScale>
        </View>
      </GestureDetector>
    </Animated.View>
  )
}

type DragGhostProps = {

  note: Note | null
  width: number
  grid: GridState
  children: ReactNode

}

function DragGhost({ note, width, grid, children }: DragGhostProps) {

  const { dragX, dragY, ghostVisible, ghostLift, ghostLeave, mergeTarget } = grid
  const lift = useDerivedValue(() => ghostLift.get() * 0.5)
  const shrink = useDerivedValue<number>(() => withSpring(mergeTarget.get() === '' ? 0 : MERGE_SHRINK, LIFT_SPRING))

  const style = useAnimatedStyle(() => ({

    opacity: ghostVisible.get() * (1 - ghostLeave.get() * 0.9),
    transform: [

      { translateX: dragX.get() },
      { translateY: dragY.get() },
      { scale: (1 + ghostLift.get() * 0.04) * (1 - shrink.get()) * (1 - ghostLeave.get() * 0.5) },

    ],

  }))

  return (

    <Animated.View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.item, { width }, style]}
    >
      {note && <NoteShape width={width} lift={lift} color={noteColors[note.color]} />}
      {children}
    </Animated.View>
  )
}

type NoteGridProps = {

  notes: Note[]
  canDrag: boolean
  canMerge: boolean
  getLabel: (note: Note) => string
  renderContent: (note: Note) => ReactNode
  onOpen: (note: Note) => void
  onReorder: (ids: string[]) => void
  onMerge: (dragId: string, targetId: string) => void

}

export function NoteGrid({ notes, canDrag, canMerge, getLabel, renderContent, onOpen, onReorder, onMerge }: NoteGridProps) {

  const [initial] = useState(() => getInitialGrid(notes))
  const [width, setWidth] = useState(initial.width)
  const [ghostId, setGhostId] = useState<string | null>(null)
  const savedDrop = useRef(0)
  const containerHeight = useSharedValue(initial.height)
  const idsKey = notes.map((note) => note.id).join()
  const wideKey = notes.map((note) => (note.isGroup ? 1 : 0)).join()
  const ghostNote = notes.find((note) => note.id === ghostId) ?? null

  const order = useSharedValue(initial.order)
  const heights = useSharedValue(initial.heights)
  const wide = useSharedValue(initial.wide)
  const gridWidth = useSharedValue(initial.width)
  const gridLayout = useDerivedValue(() => getNoteFrames(order.get(), heights.get(), wide.get(), gridWidth.get()))

  const grid: GridState = {

    layout: gridLayout,
    order,
    heights,
    wide,
    width: gridWidth,
    canMerge: useSharedValue(canMerge),
    openedOpacity: useDerivedValue<number>(() => (openProgress.get() < COVERED_AT ? 1 : 0)),
    activeId: useSharedValue(''),
    hiddenId: useSharedValue(''),
    dragX: useSharedValue(0),
    dragY: useSharedValue(0),
    touchX: useSharedValue(0),
    touchY: useSharedValue(0),
    mergeTarget: useSharedValue(''),
    dropVersion: useSharedValue(0),
    pendingReach: useSharedValue<number | null>(null),
    swapPoint: useSharedValue<DragPoint | null>(null),
    swapTimer: useSharedValue(0),
    ghostVisible: useSharedValue(0),
    ghostLift: useSharedValue(0),
    ghostLeave: useSharedValue(0),

  }

  const { canMerge: canMergeValue, activeId, dropVersion } = grid

  useEffect(() => {

    const version = savedDrop.current
    const ids = idsKey === '' ? [] : idsKey.split(',')
    const isWide = Object.fromEntries(ids.map((id, index) => [id, wideKey.split(',')[index] === '1']))

    scheduleOnUI(() => {

      'worklet'

      const current = order.get()
      const hasSameNotes = ids.length === current.length && ids.every((id) => current.includes(id))
      const isOutdated = activeId.get() !== '' || version < dropVersion.get()

      wide.set(isWide)

      if (!hasSameNotes || (!isOutdated && ids.some((id, index) => id !== current[index]))) order.set(ids)

    })

  }, [idsKey, wideKey, order, wide, activeId, dropVersion])

  useEffect(() => {

    canMergeValue.set(canMerge)

  }, [canMerge, canMergeValue])

  useAnimatedReaction(

    () => gridLayout.get().height,

    (height, previous) => {

      containerHeight.set(previous === null ? height : withTiming(height, { duration: 260, easing: EASE_OUT }))

    },

  )

  const containerStyle = useAnimatedStyle(() => ({ height: containerHeight.get() }))

  function layout({ nativeEvent }: LayoutChangeEvent) {

    rememberWidth(nativeEvent.layout.width)
    setWidth(nativeEvent.layout.width)
    grid.width.set(nativeEvent.layout.width)

  }

  function drop(ids: string[], version: number) {

    savedDrop.current = version
    onReorder(ids)

  }

  function merge(dragId: string, targetId: string) {

    grid.activeId.set('')
    grid.mergeTarget.set('')
    grid.ghostVisible.set(0)
    grid.ghostLift.set(0)
    onMerge(dragId, targetId)

  }

  const columnWidth = (width - NOTE_GAP) / 2

  return (

    <View onLayout={layout}>
      <Animated.View style={containerStyle}>

        {width > 0 && [...notes].sort((a, b) => (a.id < b.id ? -1 : 1)).map((note) => (

          <GridItem
            key={note.id}
            note={note}
            itemWidth={note.isGroup ? width : columnWidth}
            enterIndex={initial.order.indexOf(note.id)}
            grid={grid}
            canDrag={canDrag}
            label={getLabel(note)}
            onPrepare={setGhostId}
            onOpen={onOpen}
            onDrop={drop}
            onMerge={merge}
          >
            {renderContent(note)}
          </GridItem>

        ))}

        {width > 0 && (

          <DragGhost note={ghostNote} width={ghostNote?.isGroup ? width : columnWidth} grid={grid}>
            {ghostNote && renderContent(ghostNote)}
          </DragGhost>

        )}

      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({

  item: { position: 'absolute', top: 0, left: 0 },

})