import { Canvas, Path } from '@shopify/react-native-skia'
import { StyleSheet } from 'react-native'
import { useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { SHEET_DELAYS, liquidSheetPath } from './liquid'

type LiquidSheetsProps = {

  reveal: SharedValue<number>
  colors: string[]
  width: number
  height: number

}

type LiquidSheetProps = Omit<LiquidSheetsProps, 'colors'> & { color: string; delay: number }

function LiquidSheet({ reveal, color, delay, width, height }: LiquidSheetProps) {

  const path = useDerivedValue(() => liquidSheetPath(reveal.get(), delay, width, height))

  return <Path path={path} color={color} />

}

export function LiquidSheets({ reveal, colors, width, height }: LiquidSheetsProps) {

  return (

    <Canvas style={StyleSheet.absoluteFill}>
      {SHEET_DELAYS.map((delay, index) => (

        <LiquidSheet key={delay} reveal={reveal} color={colors[index]} delay={delay} width={width} height={height} />

      ))}
    </Canvas>

  )

}