import { create } from 'zustand'

type ThemePreviewState = {

  paletteId: string | null
  setPaletteId: (paletteId: string | null) => void

}

export const useThemePreviewStore = create<ThemePreviewState>()((set) => ({

  paletteId: null,
  setPaletteId: (paletteId) => set({ paletteId }),

}))