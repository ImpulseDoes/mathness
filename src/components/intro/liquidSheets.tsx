import { Canvas, Path } from '@shopify/react-native-skia'
import { StyleSheet } from 'react-native'
import { useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { SHEET_DELAYS, liquidSheetPath } from './liquid'

type LiquidSheetsProps = {

  enter: SharedValue<number>
  reveal: SharedValue<number>
  colors: string[]
  width: number
  height: number

}

type LiquidSheetProps = Omit<LiquidSheetsProps, 'colors'> & { color: string; delay: number }

function LiquidSheet({ enter, reveal, color, delay, width, height }: LiquidSheetProps) {

  const path = useDerivedValue(() => liquidSheetPath(enter.get(), reveal.get(), delay, width, height))

  return <Path path={path} color={color} />

}

export function LiquidSheets({ colors, ...sheet }: LiquidSheetsProps) {

  return (

    <Canvas style={StyleSheet.absoluteFill}>
      {SHEET_DELAYS.map((delay, index) => (

        <LiquidSheet key={delay} color={colors[index]} delay={delay} {...sheet} />

      ))}
    </Canvas>

  )

}