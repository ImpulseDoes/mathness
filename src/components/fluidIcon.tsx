import type { AvatarOption } from '@/theme/avatars'
import glyphs from '@/theme/iconGlyphs.json'
import { FontIcon } from './fontIcon'

type FluidIconProps = {

  symbol: AvatarOption['id']
  size: number
  color: string

}

export function FluidIcon({ symbol, size, color }: FluidIconProps) {

  return <FontIcon code={glyphs.symbols[symbol]} size={size} color={color} />

}