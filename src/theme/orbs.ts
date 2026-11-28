export type Orb = {

  id: string
  label: string
  color: string
  ink: string

}

export const orbs: Orb[] = [

  { id: 'blue', label: 'Niebieski', color: '#1a73f2', ink: '#04173a' },
  { id: 'teal', label: 'Morski', color: '#0fb5a2', ink: '#02312c' },
  { id: 'violet', label: 'Fioletowy', color: '#8b5cf6', ink: '#1d0b47' },
  { id: 'pink', label: 'Różowy', color: '#ec4899', ink: '#450a28' },
  { id: 'orange', label: 'Pomarańczowy', color: '#f97316', ink: '#431a04' },
  { id: 'lime', label: 'Limonkowy', color: '#84cc16', ink: '#1d3005' },

]

export function getOrb(id: string | null | undefined) {

  return orbs.find((orb) => orb.id === id) ?? orbs[0]

}