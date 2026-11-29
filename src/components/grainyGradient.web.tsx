import { useAppTheme } from '@/theme/appTheme'
import { glowAlpha } from '@/theme/palettes'

const noise = (seed: number, alpha: number) => {

  const matrix = `0.8 0.8 0.8 0 -0.7 0.8 0.8 0.8 0 -0.7 0.8 0.8 0.8 0 -0.7 0 0 0 0 ${alpha}`

  return `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='${matrix}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`

}

const layer = { position: 'absolute', inset: 0 } as const

export function GrainyGradient() {

  const { palette, isDark } = useAppTheme()
  const { stops, glow } = isDark ? palette.dark : palette.light
  const [inner, outer] = glowAlpha[isDark ? 'dark' : 'light']

  return (

    <div
      style={{

        ...layer,
        pointerEvents: 'none',
        backgroundImage: [

          `radial-gradient(circle at 90% 95%, rgba(${glow}, ${inner}), rgba(${glow}, ${outer}) 45%, transparent 100%)`,
          `linear-gradient(165deg, ${stops[0]} 0%, ${stops[1]} 30%, ${stops[2]} 72%, ${stops[3]} 100%)`,

        ].join(', '),

      }}
    >
      <div style={{ ...layer, backgroundImage: noise(1, 1), mixBlendMode: 'soft-light' }} />
      <div style={{ ...layer, backgroundImage: noise(8, 0.06) }} />
    </div>
  )
}