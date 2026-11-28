import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { zustandStorage } from '@/lib/storage'

export type ColorSchemePreference = 'system' | 'light' | 'dark'

type SettingsState = {

  colorScheme: ColorSchemePreference
  hapticsEnabled: boolean
  remindersEnabled: boolean
  setColorScheme: (colorScheme: ColorSchemePreference) => void
  setHapticsEnabled: (enabled: boolean) => void
  setRemindersEnabled: (enabled: boolean) => void

}

export const useSettingsStore = create<SettingsState>()(

  persist(

    (set) => ({

      colorScheme: 'system',
      hapticsEnabled: true,
      remindersEnabled: false,
      setColorScheme: (colorScheme) => set({ colorScheme }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setRemindersEnabled: (remindersEnabled) => set({ remindersEnabled }),

    }),

    { name: 'settings', storage: createJSONStorage(() => zustandStorage) },

  ),
)