import { useId } from 'react'
import { getQrLayout, type QrCodeProps } from './layout'

export function QrCode({ content, size, colors }: QrCodeProps) {

  const gradientId = useId()
  const { scale, modules, finders, logo } = getQrLayout(content, size)
  const moduleCount = size / scale

  return (

    <svg width={size} height={size} viewBox={`0 0 ${moduleCount} ${moduleCount}`} fill={`url(#${gradientId})`} style={{ display: 'block' }} aria-hidden>

      <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={moduleCount} y2={moduleCount}>
        <stop offset={0} stopColor={colors[0]} />
        <stop offset={1} stopColor={colors[1]} />
      </linearGradient>

      <path d={`${modules} ${finders}`} />
      <path d={logo.path} fill={colors[0]} transform={`translate(${logo.x} ${logo.y}) scale(${logo.scale})`} />

    </svg>
  )
}