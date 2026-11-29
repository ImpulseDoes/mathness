import type { Strings } from '@/i18n/strings'
import type { Note } from '@/stores/notebookStore'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const CHECKLIST_PREVIEW = 4
const MERGE_ZONE = 0.22

export const NOTE_GAP = 10
export const DEFAULT_NOTE_HEIGHT = 168

export type NoteFilter = keyof Strings['notes']['filters']

export type NoteFrame = { x: number, y: number, width: number }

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

export function findDropTarget(order: string[], frames: Record<string, NoteFrame>, heights: Record<string, number>, activeId: string, x: number, y: number) {

  'worklet'

  for (const id of order) {

    const frame = frames[id]

    if (id === activeId || !frame) continue

    const height = heights[id] ?? DEFAULT_NOTE_HEIGHT
    const relativeX = (x - frame.x) / frame.width
    const relativeY = (y - frame.y) / height

    if (relativeX < 0 || relativeX > 1 || relativeY < 0 || relativeY > 1) continue

    const isCenter = relativeX > MERGE_ZONE && relativeX < 1 - MERGE_ZONE && relativeY > MERGE_ZONE && relativeY < 1 - MERGE_ZONE

    return { id, isCenter }

  }

  return null

}

export function moveId(order: string[], id: string, targetId: string) {

  'worklet'

  const next = order.filter((item) => item !== id)

  next.splice(order.indexOf(targetId), 0, id)

  return next

}