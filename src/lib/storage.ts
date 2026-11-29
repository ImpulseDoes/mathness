import type { StateStorage } from 'zustand/middleware'
import { devBuildFeaturesEnabled } from './runtime'

type KeyValueStorage = {

  getString: (key: string) => string | undefined
  set: (key: string, value: string) => void
  remove: (key: string) => void

}

function createMmkvStorage(): KeyValueStorage {

  const { createMMKV }: typeof import('react-native-mmkv') = require('react-native-mmkv')

  return createMMKV({ id: 'mathness' })

}

function createSqliteStorage(): KeyValueStorage {

  const { Storage }: typeof import('expo-sqlite/kv-store') = require('expo-sqlite/kv-store')

  return {

    getString: (key) => Storage.getItemSync(key) ?? undefined,
    set: (key, value) => Storage.setItemSync(key, value),

    remove: (key) => {

      Storage.removeItemSync(key)

    },

  }

}

function createMemoryStorage(): KeyValueStorage {

  const values = new Map<string, string>()

  return {

    getString: (key) => values.get(key),
    set: (key, value) => values.set(key, value),

    remove: (key) => {

      values.delete(key)

    },

  }

}

function createStorage(): KeyValueStorage {

  if (typeof window === 'undefined') return createMemoryStorage()

  return devBuildFeaturesEnabled ? createMmkvStorage() : createSqliteStorage()

}

export const storage = createStorage()

export const zustandStorage: StateStorage = {

  getItem: (name) => storage.getString(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: (name) => storage.remove(name),

}