type GradientScheme = {

  stops: [string, string, string, string]
  glow: string

}

export type Palette = {

  id: string
  name: string
  accent: string
  dark: GradientScheme
  light: GradientScheme

}

export const palettes: Palette[] = [

  {
    id: 'ocean',
    name: 'Ocean',
    accent: '#3b82f6',
    dark: { stops: ['#020309', '#050d2b', '#0a2a8a', '#1d5cf0'], glow: '96, 165, 250' },
    light: { stops: ['#f6f8ff', '#e3ebff', '#b9cdff', '#7ea3f5'], glow: '191, 212, 255' },
  },
  {
    id: 'aurora',
    name: 'Zorza',
    accent: '#14b8a6',
    dark: { stops: ['#020807', '#032420', '#0b6b5c', '#14b8a6'], glow: '94, 234, 212' },
    light: { stops: ['#f3fdfb', '#dcf7f1', '#a5e8db', '#5fcfbd'], glow: '204, 251, 241' },
  },
  {
    id: 'violet',
    name: 'Fiolet',
    accent: '#8b5cf6',
    dark: { stops: ['#05030b', '#160b33', '#4c1d95', '#8b5cf6'], glow: '196, 181, 253' },
    light: { stops: ['#f8f6ff', '#ece6ff', '#cdbfff', '#a48bf5'], glow: '237, 233, 254' },
  },
  {
    id: 'rose',
    name: 'Róż',
    accent: '#ec4899',
    dark: { stops: ['#0a0306', '#2a0a1b', '#86113f', '#ec4899'], glow: '249, 168, 212' },
    light: { stops: ['#fff6fa', '#ffe4ef', '#fbb8d3', '#f17fb0'], glow: '252, 231, 243' },
  },
  {
    id: 'sunset',
    name: 'Zachód',
    accent: '#f97316',
    dark: { stops: ['#0a0403', '#2a0e06', '#9a3412', '#f97316'], glow: '253, 186, 116' },
    light: { stops: ['#fff8f2', '#ffeadb', '#fdc9a1', '#f9a066'], glow: '255, 237, 213' },
  },
  {
    id: 'graphite',
    name: 'Grafit',
    accent: '#64748b',
    dark: { stops: ['#030304', '#0f1014', '#2a2d36', '#5b6170'], glow: '203, 213, 225' },
    light: { stops: ['#f8f9fb', '#eceef2', '#d3d7df', '#a9b0bd'], glow: '241, 245, 249' },
  },

]

export const defaultPalette = palettes[0]

export function getPalette(id: string | null | undefined) {

  return palettes.find((palette) => palette.id === id) ?? defaultPalette

}