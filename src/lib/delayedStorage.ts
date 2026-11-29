import { AppState } from 'react-native'
import type { PersistStorage, StorageValue } from 'zustand/middleware'
import { zustandStorage } from './storage'

const SAVE_DELAY_MS = 300

const writers = new Map<string, () => void>()
let timer: ReturnType<typeof setTimeout> | undefined

function flush() {

  clearTimeout(timer)
  timer = undefined

  const pending = [...writers.values()]

  writers.clear()
  pending.forEach((write) => write())

}

AppState.addEventListener('change', (state) => {

  if (state !== 'active') flush()

})

export function createDelayedStorage<T>(): PersistStorage<T> {

  return {

    getItem: (name) => {

      const saved = zustandStorage.getItem(name) as string | null

      return saved === null ? null : (JSON.parse(saved) as StorageValue<T>)

    },

    setItem: (name, value) => {

      writers.set(name, () => zustandStorage.setItem(name, JSON.stringify(value)))
      timer ??= setTimeout(flush, SAVE_DELAY_MS)

    },

    removeItem: (name) => {

      writers.delete(name)
      zustandStorage.removeItem(name)

    },
  }
}