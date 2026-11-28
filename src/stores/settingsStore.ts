import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

type SettingsState = {

  hapticsEnabled: boolean
  setHapticsEnabled: (enabled: boolean) => void

}

export const useSettingsStore = create<SettingsState>()(

  persist(

    (set) => ({

      hapticsEnabled: true,
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),

    }),

    { name: 'settings', storage: createJSONStorage(() => zustandStorage) },

  ),

)