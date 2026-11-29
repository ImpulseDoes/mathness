import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { deletePhoto } from '@/lib/photos'
import { zustandStorage } from '@/lib/storage'
import type { NoteColor } from '@/theme/noteColors'

export type ChecklistItem = {

  id: string
  text: string
  isDone: boolean

}

export type Note = {

  id: string
  accountId: number
  title: string
  body: string
  items: ChecklistItem[] | null
  photo: string | null
  color: NoteColor
  isImportant: boolean
  isGroup: boolean
  groupId: string | null
  updatedAt: number

}

type NotebookState = {

  notes: Note[]
  hasDragged: boolean
  save: (note: Note) => void
  remove: (id: string) => void
  toggleImportant: (id: string) => void
  toggleItem: (noteId: string, itemId: string) => void
  reorder: (ids: string[]) => void
  merge: (dragId: string, targetId: string) => void
  ungroup: (groupId: string) => void
  removeFromGroup: (noteId: string) => void

}

export function createId() {

  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

}

export function hasContent(note: Note) {

  return note.isGroup || note.title.trim() !== '' || note.body.trim() !== '' || note.photo !== null || (note.items ?? []).some((item) => item.text.trim() !== '')

}

function withoutEmptyGroups(notes: Note[]) {

  return notes.filter((note) => !note.isGroup || notes.some((member) => member.groupId === note.id))

}

export const useNotebookStore = create<NotebookState>()(

  persist(

    (set, get) => ({

      notes: [],
      hasDragged: false,

      save: (note) => set(({ notes }) => {

        const next = { ...note, updatedAt: Date.now() }
        const index = notes.findIndex(({ id }) => id === note.id)

        return { notes: index === -1 ? [next, ...notes] : notes.map((saved) => (saved.id === note.id ? next : saved)) }

      }),

      remove: (id) => {

        const photo = get().notes.find((note) => note.id === id)?.photo

        if (photo) deletePhoto(photo)

        set(({ notes }) => ({ notes: withoutEmptyGroups(notes.filter((note) => note.id !== id)) }))

      },

      toggleImportant: (id) => set(({ notes }) => ({

        notes: notes.map((note) => (note.id === id ? { ...note, isImportant: !note.isImportant } : note)),

      })),

      toggleItem: (noteId, itemId) => set(({ notes }) => ({

        notes: notes.map((note) => (note.id === noteId && note.items

          ? { ...note, updatedAt: Date.now(), items: note.items.map((item) => (item.id === itemId ? { ...item, isDone: !item.isDone } : item)) }

          : note)),

      })),

      reorder: (ids) => set(({ notes }) => {

        const moved = new Set(ids)
        const byId = new Map(notes.map((note) => [note.id, note]))
        const slots = notes.flatMap((note, index) => (moved.has(note.id) ? [index] : []))
        const next = [...notes]

        ids.forEach((id, order) => {

          const note = byId.get(id)

          if (note && slots[order] !== undefined) next[slots[order]] = note

        })

        return { notes: next, hasDragged: true }

      }),

      merge: (dragId, targetId) => set(({ notes }) => {

        const drag = notes.find((note) => note.id === dragId)
        const target = notes.find((note) => note.id === targetId)

        if (!drag || !target || drag.isGroup || drag.id === target.id) return {}

        const rest = notes.filter((note) => note.id !== dragId)
        const targetIndex = rest.findIndex((note) => note.id === targetId)

        if (target.isGroup) {

          const next = [...rest]

          next.splice(targetIndex + 1, 0, { ...drag, groupId: target.id })

          return { notes: withoutEmptyGroups(next), hasDragged: true }

        }

        const group: Note = {

          id: createId(),
          accountId: target.accountId,
          title: '',
          body: '',
          items: null,
          photo: null,
          color: target.color,
          isImportant: false,
          isGroup: true,
          groupId: target.groupId,
          updatedAt: Date.now(),

        }

        const next = [...rest]

        next.splice(targetIndex, 1, group, { ...target, groupId: group.id }, { ...drag, groupId: group.id })

        return { notes: withoutEmptyGroups(next), hasDragged: true }

      }),

      ungroup: (groupId) => set(({ notes }) => {

        const members = notes.filter((note) => note.groupId === groupId).map((note) => ({ ...note, groupId: null }))
        const rest = notes.filter((note) => note.groupId !== groupId)
        const groupIndex = rest.findIndex((note) => note.id === groupId)
        const next = [...rest]

        next.splice(groupIndex, 1, ...members)

        return { notes: next }

      }),

      removeFromGroup: (noteId) => set(({ notes }) => {

        const note = notes.find(({ id }) => id === noteId)

        if (!note?.groupId) return {}

        const rest = notes.filter(({ id }) => id !== noteId)
        const groupIndex = rest.findIndex(({ id }) => id === note.groupId)
        const next = [...rest]

        next.splice(groupIndex + 1, 0, { ...note, groupId: null })

        return { notes: withoutEmptyGroups(next) }

      }),

    }),

    {

      name: 'notebook',
      version: 1,
      storage: createJSONStorage(() => zustandStorage),
      migrate: (state) => {

        const { notes = [], ...rest } = state as { notes?: Note[] }

        return { ...rest, hasDragged: false, notes: notes.map((note) => ({ ...note, isGroup: note.isGroup ?? false, groupId: note.groupId ?? null })) }

      },

    },

  ),
)