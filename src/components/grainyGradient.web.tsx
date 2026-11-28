const NOISE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`

export function GrainyGradient() {

  return (

    <div
      style={{

        position: 'absolute',
        inset: 0,
        backgroundImage: [

          'radial-gradient(circle at 90% 95%, rgba(96, 165, 250, 0.75), rgba(37, 99, 235, 0.2) 45%, transparent 100%)',
          'linear-gradient(165deg, #020309 0%, #050d2b 30%, #0a2a8a 72%, #1d5cf0 100%)',

        ].join(', '),

      }}
    >
      <div style={{ position: 'absolute', inset: 0, backgroundImage: NOISE, mixBlendMode: 'overlay', opacity: 0.45 }} />
    </div>

  )

}