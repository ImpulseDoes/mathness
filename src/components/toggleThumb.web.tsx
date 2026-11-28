import { useRef } from 'react'
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated'
import { THUMB_SIZE, toggleThumbPath } from './toggleThumbPath'

type ToggleThumbProps = {

  progress: SharedValue<number>
  color: string

}

export function ToggleThumb({ progress, color }: ToggleThumbProps) {

  const path = useRef<SVGPathElement>(null)

  useAnimatedReaction(

    () => progress.get(),
    (value) => path.current?.setAttribute('d', toggleThumbPath(value)),

  )

  return (

    <svg width={THUMB_SIZE} height={THUMB_SIZE} style={{ display: 'block' }} aria-hidden>
      <path ref={path} fill={color} fillRule="evenodd" />
    </svg>
  )
}