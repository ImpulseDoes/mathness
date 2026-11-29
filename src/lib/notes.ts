import type { Strings } from '@/i18n/strings'
import type { Note } from '@/stores/notebookStore'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const CHECKLIST_PREVIEW = 4
const MERGE_INSET = 0.25
const MAX_MERGE_INSET = 42
const MERGE_HOLD = 12
const FINGER_PULL = 0.4
const TALL_HALF = 85
const SLOT_GAIN = 12
const SAME_SLOT = 0.5
const STILL_DISTANCE = 10

export const NOTE_GAP = 10
export const DEFAULT_NOTE_HEIGHT = 168

export type NoteFilter = keyof Strings['notes']['filters']

export type NoteFrame = { x: number, y: number, width: number }

export type DragPoint = { x: number, y: number }

export function formatAgo(t: Strings['notes']['ago'], time: number, now: number) {

  const elapsed = Math.max(0, now - time)

  if (elapsed < MINUTE) return t.now
  if (elapsed < HOUR) return t.minutes(Math.floor(elapsed / MINUTE))
  if (elapsed < DAY) return t.hours(Math.floor(elapsed / HOUR))

  return t.days(Math.floor(elapsed / DAY))

}

export function getVisibleNotes(notes: Note[], filter: NoteFilter, groupId: string | null) {

  if (groupId) return notes.filter((note) => note.groupId === groupId)
  if (filter === 'important') return notes.filter((note) => note.isImportant)
  if (filter === 'todo') return notes.filter((note) => note.items !== null)

  return notes.filter((note) => note.groupId === null)

}

export function previewItems(note: Note) {

  return (note.items ?? []).filter((item) => item.text.trim() !== '').slice(0, CHECKLIST_PREVIEW)

}

export function getNoteFrames(order: string[], heights: Record<string, number>, wide: Record<string, boolean>, width: number) {

  'worklet'

  const column = (width - NOTE_GAP) / 2
  const bottoms = [0, 0]
  const frames: Record<string, NoteFrame> = {}

  for (const id of order) {

    const height = heights[id] ?? DEFAULT_NOTE_HEIGHT

    if (wide[id]) {

      const y = Math.max(bottoms[0], bottoms[1])

      frames[id] = { x: 0, y, width }
      bottoms[0] = y + height + NOTE_GAP
      bottoms[1] = bottoms[0]

      continue

    }

    const index = bottoms[0] <= bottoms[1] ? 0 : 1

    frames[id] = { x: index * (column + NOTE_GAP), y: bottoms[index], width: column }
    bottoms[index] += height + NOTE_GAP

  }

  return { frames, height: Math.max(0, Math.max(bottoms[0], bottoms[1]) - NOTE_GAP) }

}

function getMergeReach(frame: NoteFrame, height: number, point: DragPoint) {

  'worklet'

  const insetX = Math.min(frame.width * MERGE_INSET, MAX_MERGE_INSET)
  const insetY = Math.min(height * MERGE_INSET, MAX_MERGE_INSET)
  const reachX = Math.abs(point.x - frame.x - frame.width / 2) - (frame.width / 2 - insetX)
  const reachY = Math.abs(point.y - frame.y - height / 2) - (height / 2 - insetY)

  return Math.hypot(Math.max(0, reachX), Math.max(0, reachY))

}

export function getMergePoint(position: DragPoint, touch: DragPoint, width: number, height: number): DragPoint {

  'worklet'

  const restY = Math.min(Math.max(touch.y, Math.min(height / 2, TALL_HALF)), Math.max(height / 2, height - TALL_HALF))

  return {

    x: position.x + width / 2 + (touch.x - width / 2) * FINGER_PULL,
    y: position.y + restY + (touch.y - restY) * FINGER_PULL,

  }

}

export function findMerge(frames: Record<string, NoteFrame>, heights: Record<string, number>, activeId: string, heldId: string, point: DragPoint) {

  'worklet'

  let nearestId = ''
  let reach = Infinity

  for (const id in frames) {

    if (id === activeId) continue

    const distance = getMergeReach(frames[id], heights[id] ?? DEFAULT_NOTE_HEIGHT, point)

    if (id === heldId && distance < MERGE_HOLD) return { id, reach: 0 }

    if (distance < reach) {

      nearestId = id
      reach = distance

    }
  }

  return { id: reach === 0 ? nearestId : '', reach }

}

export function getNearestOrder(order: string[], heights: Record<string, number>, wide: Record<string, boolean>, width: number, activeId: string, position: DragPoint) {

  'worklet'

  const current = order.indexOf(activeId)
  const rest = order.filter((id) => id !== activeId)
  const column = (width - NOTE_GAP) / 2
  let left = 0
  let right = 0
  let best = current
  let bestDistance = Infinity
  let currentDistance = Infinity

  for (let index = 0; index <= rest.length; index++) {

    const isLeft = wide[activeId] || left <= right
    const slotX = isLeft ? 0 : column + NOTE_GAP
    const slotY = wide[activeId] ? Math.max(left, right) : isLeft ? left : right
    const distance = Math.hypot(slotX - position.x, slotY - position.y)
    const isSameSlot = Math.abs(distance - bestDistance) < SAME_SLOT

    if (index === current) currentDistance = distance

    if (isSameSlot ? Math.abs(index - current) < Math.abs(best - current) : distance < bestDistance) {

      best = index
      bestDistance = distance

    }

    if (index === rest.length) break

    const height = (heights[rest[index]] ?? DEFAULT_NOTE_HEIGHT) + NOTE_GAP

    if (wide[rest[index]]) {

      left = Math.max(left, right) + height
      right = left

    } else if (left <= right) left += height
    else right += height

  }

  if (current === -1 || best === current || bestDistance > currentDistance - SLOT_GAIN) return null

  rest.splice(best, 0, activeId)

  return rest

}

export function hasPassed(frames: Record<string, NoteFrame>, heights: Record<string, number>, activeId: string, targetId: string, finger: DragPoint) {

  'worklet'

  const own = frames[activeId]
  const target = frames[targetId]

  if (!own || !target) return false

  const ownX = own.x + own.width / 2
  const ownY = own.y + (heights[activeId] ?? DEFAULT_NOTE_HEIGHT) / 2
  const targetX = target.x + target.width / 2
  const targetY = target.y + (heights[targetId] ?? DEFAULT_NOTE_HEIGHT) / 2

  return (finger.x - targetX) * (targetX - ownX) + (finger.y - targetY) * (targetY - ownY) > 0

}

export function isStill(a: DragPoint, b: DragPoint) {

  'worklet'

  return Math.hypot(a.x - b.x, a.y - b.y) < STILL_DISTANCE

}