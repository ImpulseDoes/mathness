import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { zustandStorage } from '@/lib/storage'

type SessionState = {

  activeAccountId: number | null
  setActiveAccount: (id: number | null) => void

}

export const useSessionStore = create<SessionState>()(

  persist(

    (set) => ({

      activeAccountId: null,
      setActiveAccount: (activeAccountId) => set({ activeAccountId }),

    }),

    { name: 'session', storage: createJSONStorage(() => zustandStorage) },

  ),

)