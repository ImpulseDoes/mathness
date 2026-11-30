import Constants from 'expo-constants'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { zustandStorage } from '@/lib/storage'
import { parseCatalog, parseTask, taskPath, type BankTask, type Catalog, type TaskResult } from '@/lib/taskBank/types'
import { satisfies } from '@/lib/taskBank/version'

export const TASK_BANK_API = 0

const ENTRY_URL = 'https://raw.githubusercontent.com/udoes/mathness/main/entry.json'
const APP_VERSION = Constants.expoConfig?.version ?? '0.0.0'
const TIMEOUT_MS = 12_000
const REFRESH_MS = 10 * 60_000

export type BankStatus = 'idle' | 'loading' | 'ready' | 'error' | 'outdated'

type TaskBankState = {

  catalog: Catalog | null
  tasks: Record<string, BankTask>
  results: Record<string, TaskResult>
  status: BankStatus
  checkedAt: number
  topicStatus: Record<string, BankStatus>
  refresh: (force?: boolean) => Promise<void>
  loadTopic: (topic: string, force?: boolean) => Promise<void>
  saveResult: (accountId: number, path: string, isCorrect: boolean) => void

}

export function resultKey(accountId: number, path: string) {

  return `${accountId}/${path}`

}

async function fetchJson(url: string): Promise<unknown> {

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {

    const response = await fetch(url, { signal: controller.signal, headers: { 'Cache-Control': 'no-cache' } })

    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    return await response.json()

  } finally {

    clearTimeout(timer)

  }
}

const fetchedTopics = new Set<string>()

export const useTaskBankStore = create<TaskBankState>()(

  persist(

    (set, get) => ({

      catalog: null,
      tasks: {},
      results: {},
      status: 'idle',
      checkedAt: 0,
      topicStatus: {},

      refresh: async (force = false) => {

        const { status, checkedAt } = get()

        if (status === 'loading') return
        if (!force && status === 'ready' && Date.now() - checkedAt < REFRESH_MS) return

        set({ status: 'loading' })

        try {

          const catalog = parseCatalog(await fetchJson(ENTRY_URL))

          if (!catalog) throw new Error('Invalid entry.json')

          if (catalog.api > TASK_BANK_API || !satisfies(APP_VERSION, catalog.compatibleVersions)) {

            set({ status: 'outdated', checkedAt: Date.now() })

            return

          }

          fetchedTopics.clear()
          set({ catalog, status: 'ready', checkedAt: Date.now() })

        } catch {

          set({ status: 'error' })

        }
      },

      loadTopic: async (topicId, force = false) => {

        const { catalog, topicStatus } = get()
        const topic = catalog?.topics.find((item) => item.id === topicId)

        if (!catalog || !topic || topicStatus[topicId] === 'loading') return
        if (!force && fetchedTopics.has(topicId)) return

        set({ topicStatus: { ...get().topicStatus, [topicId]: 'loading' } })

        const paths = topic.subtopics.flatMap((subtopic) => subtopic.files.map((file) => taskPath(topic.id, subtopic.id, file)))

        const loaded = await Promise.all(paths.map(async (path) => {

          try {

            const task = parseTask(await fetchJson(`${catalog.baseUrl}/topics/${path}`))

            return task ? ([path, task] as const) : null

          } catch {

            return undefined

          }

        }))

        const hasFailed = loaded.some((entry) => entry === undefined)
        const fresh = Object.fromEntries(loaded.filter((entry) => !!entry))

        if (!hasFailed) fetchedTopics.add(topicId)

        set({

          tasks: { ...get().tasks, ...fresh },
          topicStatus: { ...get().topicStatus, [topicId]: hasFailed ? 'error' : 'ready' },

        })
      },

      saveResult: (accountId, path, isCorrect) => {

        set({ results: { ...get().results, [resultKey(accountId, path)]: { isCorrect, at: Date.now() } } })

      },

    }),

    {

      name: 'task-bank',
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ catalog, tasks, results }) => ({ catalog, tasks, results }),

    }
  )
)