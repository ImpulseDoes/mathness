import { create } from 'zustand'
import { storage } from '@/lib/storage'

type IntroPhase = 'loading' | 'ready' | 'revealed' | 'done'
type SheetColors = [string, string]

type IntroState = {

  phase: IntroPhase
  sheetColors: SheetColors
  release: (sheetColors?: SheetColors) => void
  setPhase: (phase: IntroPhase) => void

}

const SHEET_COLORS_KEY = 'intro-sheet-colors'

function readSheetColors(): SheetColors {

  const [deep, bright] = storage.getString(SHEET_COLORS_KEY)?.split(',') ?? []

  return deep && bright ? [deep, bright] : ['#0a2a8a', '#1d5cf0']

}

export const useIntroStore = create<IntroState>()((set, get) => ({

  phase: 'loading',
  sheetColors: readSheetColors(),

  release: (sheetColors) => {

    if (sheetColors) storage.set(SHEET_COLORS_KEY, sheetColors.join(','))

    if (get().phase !== 'loading') return

    set({ phase: 'ready', ...(sheetColors && { sheetColors }) })

  },

  setPhase: (phase) => set({ phase }),

}))