import type { Strings } from '@/i18n/strings'

export type Orb = {

  id: keyof Strings['orbs']
  color: string
  ink: string
  image: number

}

export const orbs: Orb[] = [

  { id: 'blue', color: '#1a73f2', ink: '#04173a', image: require('../../assets/orbs/blue.webp') },
  { id: 'teal', color: '#0fb5a2', ink: '#02312c', image: require('../../assets/orbs/teal.webp') },
  { id: 'violet', color: '#8b5cf6', ink: '#1d0b47', image: require('../../assets/orbs/violet.webp') },
  { id: 'pink', color: '#ec4899', ink: '#450a28', image: require('../../assets/orbs/pink.webp') },
  { id: 'orange', color: '#f97316', ink: '#431a04', image: require('../../assets/orbs/orange.webp') },
  { id: 'lime', color: '#84cc16', ink: '#1d3005', image: require('../../assets/orbs/lime.webp') },

]

export function getOrb(id: string | null | undefined) {

  return orbs.find((orb) => orb.id === id) ?? orbs[0]

}