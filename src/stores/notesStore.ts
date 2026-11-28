import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { emptyEditor, type Editor } from '@/lib/scratchpad/editor'
import { zustandStorage } from '@/lib/storage'

const SAVE_DELAY_MS = 300
const HISTORY_LIMIT = 100
const DATE_LENGTH = 10

type NotesState = {

  notes: Record<string, Editor>
  history: Record<string, Editor[]>
  update: (key: string, change: (editor: Editor) => Editor) => void
  undo: (key: string) => void

}

let saveTimer: ReturnType<typeof setTimeout> | undefined

const delayedStorage = {

  ...zustandStorage,

  setItem: (name: string, value: string) => {

    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => zustandStorage.setItem(name, value), SAVE_DELAY_MS)

  },

}

function keepSameDay<Value>(entries: Record<string, Value>, key: string) {

  return Object.fromEntries(Object.entries(entries).filter(([other]) => other.slice(0, DATE_LENGTH) === key.slice(0, DATE_LENGTH)))

}

export function noteKey(date: string, accountId: number, slot: number) {

  return `${date}/${accountId}/${slot}`

}

export const useNotesStore = create<NotesState>()(

  persist(

    (set) => ({

      notes: {},
      history: {},

      update: (key, change) => set((state) => {

        const before = state.notes[key] ?? emptyEditor
        const after = change(before)

        if (after === before) return state

        const notes = { ...keepSameDay(state.notes, key), [key]: after }

        if (after.tokens === before.tokens) return { notes }

        return { notes, history: { ...keepSameDay(state.history, key), [key]: [...(state.history[key] ?? []), before].slice(-HISTORY_LIMIT) } }

      }),

      undo: (key) => set((state) => {

        const past = state.history[key] ?? []
        const previous = past.at(-1)

        if (!previous) return state

        const nextId = Math.max(previous.nextId, state.notes[key]?.nextId ?? 0)

        return { notes: { ...state.notes, [key]: { ...previous, nextId } }, history: { ...state.history, [key]: past.slice(0, -1) } }

      }),

    }),

    { name: 'notes', storage: createJSONStorage(() => delayedStorage), partialize: ({ notes }) => ({ notes }) },

  ),
)