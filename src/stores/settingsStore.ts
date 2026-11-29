import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { deviceLanguage, type Language } from '@/i18n/strings'
import { zustandStorage } from '@/lib/storage'

export type ColorSchemePreference = 'system' | 'light' | 'dark'

type SettingsState = {

  language: Language
  colorScheme: ColorSchemePreference
  hapticsEnabled: boolean
  remindersEnabled: boolean
  avatarAnimationEnabled: boolean
  setLanguage: (language: Language) => void
  setColorScheme: (colorScheme: ColorSchemePreference) => void
  setHapticsEnabled: (enabled: boolean) => void
  setRemindersEnabled: (enabled: boolean) => void
  setAvatarAnimationEnabled: (enabled: boolean) => void

}

export const useSettingsStore = create<SettingsState>()(

  persist(

    (set) => ({

      language: deviceLanguage(),
      colorScheme: 'system',
      hapticsEnabled: true,
      remindersEnabled: false,
      avatarAnimationEnabled: true,
      setLanguage: (language) => set({ language }),
      setColorScheme: (colorScheme) => set({ colorScheme }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setRemindersEnabled: (remindersEnabled) => set({ remindersEnabled }),
      setAvatarAnimationEnabled: (avatarAnimationEnabled) => set({ avatarAnimationEnabled }),

    }),

    { name: 'settings', storage: createJSONStorage(() => zustandStorage) },

  ),
)