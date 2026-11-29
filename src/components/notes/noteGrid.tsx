import { useEffect, useState, type ReactNode } from 'react'
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { PressableScale } from '@/components/pressableScale'
import { tapHaptic } from '@/lib/haptics'
import { EASE_OUT } from '@/lib/motion'
import { COVERED_AT, noteStage, registerTile } from '@/lib/noteStage'
import { findDropTarget, getNoteFrames, moveId, NOTE_GAP, type NoteFrame } from '@/lib/notes'
import type { Note } from '@/stores/notebookStore'
import { noteColors } from '@/theme/noteColors'
import { NoteShape } from './noteShape'

const LONG_PRESS_MS = 260
const MOVE_SPRING = { damping: 22, stiffness: 240, mass: 0.9 }
const LIFT_SPRING = { damping: 20, stiffness: 260 }
const DROP_SPRING = { damping: 32, stiffness: 300, mass: 0.9 }
const DROP_TIMING = { duration: 280, easing: EASE_OUT }
const MERGE_TIMING = { duration: 240, easing: EASE_OUT }
const APPEAR_TIMING = { duration: 220, easing: EASE_OUT }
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
  lastSwap: SharedValue<string>
  ghostVisible: SharedValue<number>
  ghostLift: SharedValue<number>
  ghostLeave: SharedValue<number>

}

type GridItemProps = {

  note: Note
  itemWidth: number
  grid: GridState
  canDrag: boolean
  label: string
  children: ReactNode
  onPrepare: (id: string) => void
  onOpen: (note: Note) => void
  onDrop: (order: string[]) => void
  onMerge: (dragId: string, targetId: string) => void

}

function GridItem({ note, itemWidth, grid, canDrag, label, children, onPrepare, onOpen, onDrop, onMerge }: GridItemProps) {

  const id = note.id
  const { layout: gridLayout, activeId, hiddenId, openedOpacity, mergeTarget: currentTarget } = grid
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  const start = useSharedValue({ x: 0, y: 0 })
  const height = useSharedValue(0)
  const appear = useSharedValue(0)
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
      grid.lastSwap.set('')
      grid.mergeTarget.set('')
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
      const order = grid.order.get()
      const heights = grid.heights.get()
      const { frames } = getNoteFrames(order, heights, grid.wide.get(), grid.width.get())
      const target = findDropTarget(order, frames, heights, id, dragX + grid.touchX.get(), dragY + grid.touchY.get())

      grid.dragX.set(dragX)
      grid.dragY.set(dragY)

      if (!target) {

        grid.lastSwap.set('')
        grid.mergeTarget.set('')

        return

      }

      if (target.isCenter && grid.canMerge.get() && !grid.wide.get()[id]) {

        if (grid.mergeTarget.get() !== target.id) {

          grid.mergeTarget.set(target.id)
          scheduleOnRN(tapHaptic)

        }

        return

      }

      grid.mergeTarget.set('')

      if (target.id === grid.lastSwap.get()) return

      grid.lastSwap.set(target.id)
      grid.order.set(moveId(order, id, target.id))

    },

    onDeactivate: () => {

      if (grid.activeId.get() !== id) return

      const mergeTarget = grid.mergeTarget.get()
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

      scheduleOnRN(onDrop, grid.order.get())

    },

  })

  const style = useAnimatedStyle(() => ({

    opacity: hiddenId.get() === id ? 0 : appear.get() * (openedId.get() === id ? openedOpacity.get() : 1),
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: 1 + hover.get() * 0.03 }],

  }))

  function measure({ nativeEvent: { layout } }: LayoutChangeEvent) {

    const measured = layout.height

    rememberHeight(id, measured)
    height.set(measured)
    grid.heights.modify((current) => {

      'worklet'

      return { ...current, [id]: measured }

    })

    if (appear.get() === 0) appear.set(withTiming(1, APPEAR_TIMING))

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

  const { dragX, dragY, ghostVisible, ghostLift, ghostLeave } = grid
  const lift = useDerivedValue(() => ghostLift.get() * 0.5)

  const style = useAnimatedStyle(() => ({

    opacity: ghostVisible.get() * (1 - ghostLeave.get() * 0.9),
    transform: [

      { translateX: dragX.get() },
      { translateY: dragY.get() },
      { scale: (1 + ghostLift.get() * 0.04) * (1 - ghostLeave.get() * 0.5) },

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
    lastSwap: useSharedValue(''),
    ghostVisible: useSharedValue(0),
    ghostLift: useSharedValue(0),
    ghostLeave: useSharedValue(0),

  }

  const { canMerge: canMergeValue } = grid

  useEffect(() => {

    order.set(idsKey === '' ? [] : idsKey.split(','))
    wide.set(Object.fromEntries(idsKey.split(',').map((id, index) => [id, wideKey.split(',')[index] === '1'])))

  }, [idsKey, wideKey, order, wide])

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

  function merge(dragId: string, targetId: string) {

    grid.activeId.set('')
    grid.mergeTarget.set('')
    grid.ghostVisible.set(0)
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
            grid={grid}
            canDrag={canDrag}
            label={getLabel(note)}
            onPrepare={setGhostId}
            onOpen={onOpen}
            onDrop={onReorder}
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