import { useRef } from 'react'
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated'
import { SHEET_DELAYS, liquidSheetPath } from './liquid'

type LiquidSheetsProps = {

  reveal: SharedValue<number>
  colors: string[]
  width: number
  height: number

}

export function LiquidSheets({ reveal, colors, width, height }: LiquidSheetsProps) {

  const svg = useRef<SVGSVGElement>(null)

  useAnimatedReaction(

    () => reveal.get(),

    (value) => {

      SHEET_DELAYS.forEach((delay, index) => {

        svg.current?.children[index]?.setAttribute('d', liquidSheetPath(value, delay, width, height))

      })

    },

    [width, height],

  )

  return (

    <svg ref={svg} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {SHEET_DELAYS.map((delay, index) => (

        <path key={delay} fill={colors[index]} />

      ))}
    </svg>

  )

}