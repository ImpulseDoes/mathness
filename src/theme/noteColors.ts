export const noteColors = {

  orange: '#f4875a',
  yellow: '#f5d45e',
  cream: '#f2e9c9',
  green: '#b6e08c',
  blue: '#a2c6f1',
  pink: '#f3a9c8',

}

export type NoteColor = keyof typeof noteColors
export const noteColorIds = Object.keys(noteColors) as NoteColor[]
export const NOTE_INK = '#1c1409'