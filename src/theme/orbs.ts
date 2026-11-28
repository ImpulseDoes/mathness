import type { Strings } from '@/i18n/strings'

export type Orb = {

  id: keyof Strings['orbs']
  color: string
  ink: string

}

export const orbs: Orb[] = [

  { id: 'blue', color: '#1a73f2', ink: '#04173a' },
  { id: 'teal', color: '#0fb5a2', ink: '#02312c' },
  { id: 'violet', color: '#8b5cf6', ink: '#1d0b47' },
  { id: 'pink', color: '#ec4899', ink: '#450a28' },
  { id: 'orange', color: '#f97316', ink: '#431a04' },
  { id: 'lime', color: '#84cc16', ink: '#1d3005' },

]

export function getOrb(id: string | null | undefined) {

  return orbs.find((orb) => orb.id === id) ?? orbs[0]

}