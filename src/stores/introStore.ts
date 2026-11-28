import { create } from 'zustand'

type IntroPhase = 'loading' | 'ready' | 'revealed' | 'done'

type IntroState = {

  phase: IntroPhase
  sheetColors: [string, string]
  release: (sheetColors?: [string, string]) => void
  setPhase: (phase: IntroPhase) => void

}

export const useIntroStore = create<IntroState>()((set, get) => ({

  phase: 'loading',
  sheetColors: ['#0a2a8a', '#1d5cf0'],

  release: (sheetColors) => {

    if (get().phase !== 'loading') return

    set({ phase: 'ready', ...(sheetColors && { sheetColors }) })

  },

  setPhase: (phase) => set({ phase }),

}))