import type { FluidShape } from '@/theme/fluidPath'

type FluidIconProps = {

  shape: FluidShape
  size: number
  color: string

}

export function FluidIcon({ shape, size, color }: FluidIconProps) {

  return (

    <svg width={size} height={size} viewBox={`0 0 ${shape.width} ${shape.height}`} aria-hidden>
      <path d={shape.path} fill={color} />
    </svg>
  )
}