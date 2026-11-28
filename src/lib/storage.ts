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

export const storage = devBuildFeaturesEnabled ? createMmkvStorage() : createSqliteStorage()

export const zustandStorage: StateStorage = {

  getItem: (name) => storage.getString(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: (name) => storage.remove(name),

}