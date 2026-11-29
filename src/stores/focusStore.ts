import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { MINUTE_MS } from '@/lib/focus'
import { zustandStorage } from '@/lib/storage'
import { createId } from './notebookStore'

const HISTORY_LIMIT = 100

export type FocusSession = {

  id: string
  accountId: number
  label: string
  startedAt: number
  plannedMs: number
  focusedMs: number
  isCompleted: boolean

}

type FocusState = {

  minutes: number
  label: string
  startedAt: number | null
  endsAt: number | null
  remainingMs: number | null
  history: FocusSession[]
  isDndEnabled: boolean
  isBlockingEnabled: boolean
  setMinutes: (minutes: number) => void
  setLabel: (label: string) => void
  start: () => void
  pause: () => void
  finish: (accountId: number | null, isCompleted: boolean) => void
  reset: () => void
  setDndEnabled: (isDndEnabled: boolean) => void
  setBlockingEnabled: (isBlockingEnabled: boolean) => void

}

const idle = { startedAt: null, endsAt: null, remainingMs: null }

export const useFocusStore = create<FocusState>()(

  persist(

    (set, get) => ({

      minutes: 25,
      label: '',
      ...idle,
      history: [],
      isDndEnabled: true,
      isBlockingEnabled: true,

      setMinutes: (minutes) => set({ minutes }),
      setLabel: (label) => set({ label }),

      start: () => {

        const { endsAt, remainingMs, minutes, startedAt } = get()

        if (endsAt !== null) return

        const now = Date.now()

        set({ endsAt: now + (remainingMs ?? minutes * MINUTE_MS), remainingMs: null, startedAt: startedAt ?? now })

      },

      pause: () => {

        const { endsAt } = get()

        if (endsAt === null) return

        set({ endsAt: null, remainingMs: Math.max(0, endsAt - Date.now()) })

      },

      finish: (accountId, isCompleted) => {

        const { endsAt, remainingMs, minutes, startedAt, label, history } = get()
        const plannedMs = minutes * MINUTE_MS
        const leftMs = isCompleted ? 0 : endsAt !== null ? Math.max(0, endsAt - Date.now()) : (remainingMs ?? plannedMs)
        const focusedMs = plannedMs - leftMs

        if (startedAt === null || accountId === null || focusedMs < MINUTE_MS) return set(idle)

        const session = { id: createId(), accountId, label: label.trim(), startedAt, plannedMs, focusedMs, isCompleted }

        set({ ...idle, history: [session, ...history].slice(0, HISTORY_LIMIT) })

      },

      reset: () => set(idle),
      setDndEnabled: (isDndEnabled) => set({ isDndEnabled }),
      setBlockingEnabled: (isBlockingEnabled) => set({ isBlockingEnabled }),

    }),

    { name: 'focus', storage: createJSONStorage(() => zustandStorage) },

  ),
)