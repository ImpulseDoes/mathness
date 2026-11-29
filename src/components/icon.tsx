import glyphs from '@/theme/iconGlyphs.json'
import { FontIcon } from './fontIcon'

export type IconName = keyof typeof glyphs.icons

type IconProps = {

  name: IconName
  size: number
  color: string

}

export function Icon({ name, size, color }: IconProps) {

  return <FontIcon code={glyphs.icons[name]} size={size} color={color} />

}