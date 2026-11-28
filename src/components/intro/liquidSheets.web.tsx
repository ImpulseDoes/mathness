import { useRef } from 'react'
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated'
import { SHEET_DELAYS, liquidSheetPath } from './liquid'

type LiquidSheetsProps = {

  enter: SharedValue<number>
  reveal: SharedValue<number>
  colors: string[]
  width: number
  height: number

}

export function LiquidSheets({ enter, reveal, colors, width, height }: LiquidSheetsProps) {

  const svg = useRef<SVGSVGElement>(null)

  useAnimatedReaction(

    () => [enter.get(), reveal.get()],

    ([enterValue, revealValue]) => {

      SHEET_DELAYS.forEach((delay, index) => {

        svg.current?.children[index]?.setAttribute('d', liquidSheetPath(enterValue, revealValue, delay, width, height))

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