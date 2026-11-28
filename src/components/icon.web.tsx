import { useRef } from 'react'
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated'
import iconPaths from '@/theme/iconPaths.json'

export type IconName = keyof typeof iconPaths

type IconProps = {

  name: IconName
  size: number
  color: string | SharedValue<string>

}

export function Icon({ name, size, color }: IconProps) {

  const path = useRef<SVGPathElement>(null)

  useAnimatedReaction(

    () => typeof color === 'string' ? color : color.get(),
    (value) => path.current?.setAttribute('fill', value),

  )

  return (

    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }} aria-hidden>
      <path ref={path} d={iconPaths[name]} fillRule="evenodd" />
    </svg>
  )
}