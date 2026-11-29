import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ScrollView } from 'react-native-gesture-handler'
import Animated, { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated'
import { FluidIndicator } from '@/components/fluidIndicator'
import { PressableScale } from '@/components/pressableScale'
import { getFluidPath } from '@/lib/fluid'
import { STATE_MS } from '@/lib/motion'
import { getFluidEdges } from '@/lib/pager'
import { useAppTheme } from '@/theme/appTheme'

const CHIP_HEIGHT = 48
const RADIUS = CHIP_HEIGHT / 2
const MORPH = { duration: 380, easing: Easing.bezier(0.4, 0, 0.2, 1) }

type Chip<T extends string> = {

  id: T
  label: string
  badge?: number

}

type FilterChipsProps<T extends string> = {

  chips: Chip<T>[]
  value: T
  onChange: (id: T) => void

}

export function FilterChips<T extends string>({ chips, value, onChange }: FilterChipsProps<T>) {

  const { fg, bg } = useAppTheme()
  const [rowWidth, setRowWidth] = useState(0)
  const rects = useSharedValue<{ x: number, width: number }[]>([])
  const initialIndex = chips.findIndex((chip) => chip.id === value)
  const from = useSharedValue(initialIndex)
  const to = useSharedValue(initialIndex)
  const progress = useSharedValue(1)

  const path = useDerivedValue(() => {

    const a = rects.get()[from.get()]
    const b = rects.get()[to.get()]

    if (!a || !b) return ''

    const { head, tail } = getFluidEdges(progress.get())
    const isMovingRight = b.x >= a.x
    const left = a.x + (b.x - a.x) * (isMovingRight ? tail : head)
    const right = a.x + a.width + (b.x + b.width - a.x - a.width) * (isMovingRight ? head : tail)

    return getFluidPath(left + RADIUS, right - RADIUS, RADIUS, RADIUS, head - tail)

  })

  function select(id: T) {

    const index = chips.findIndex((chip) => chip.id === id)

    if (id === value) return

    from.set(to.get())
    to.set(index)
    progress.set(0)
    progress.set(withTiming(1, MORPH))
    onChange(id)

  }

  return (

    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content} style={styles.scroller}>
      <View accessibilityRole="tablist" className="flex-row gap-2" onLayout={({ nativeEvent }) => setRowWidth(nativeEvent.layout.width)}>

        {rowWidth > 0 && <FluidIndicator width={rowWidth} height={CHIP_HEIGHT} color={fg} path={path} />}

        {chips.map((chip, index) => {

          const isSelected = chip.id === value

          return (

            <View
              key={chip.id}
              onLayout={({ nativeEvent: { layout } }) => {

                const rect = { x: layout.x, width: layout.width }

                rects.modify((current) => {

                  'worklet'

                  const next = [...current]

                  next[index] = rect

                  return next

                })

              }}
            >
              <PressableScale
                role="tab"
                selected={isSelected}
                onPress={() => select(chip.id)}
                className={`h-12 flex-row items-center gap-2 rounded-full border-2 px-5 ${isSelected ? 'border-transparent' : 'border-fg/20'}`}
              >
                <Animated.Text style={[styles.label, { color: isSelected ? bg : fg, fontWeight: isSelected ? '600' : '400', transitionProperty: 'color', transitionDuration: STATE_MS }]}>
                  {chip.label}
                </Animated.Text>

                {chip.badge !== undefined && (

                  <View className={`h-6 min-w-6 items-center justify-center rounded-full px-1.5 ${isSelected ? 'bg-bg/20' : 'bg-fg/15'}`}>
                    <Text className={`text-xs font-semibold ${isSelected ? 'text-bg' : 'text-fg'}`} style={styles.number}>{chip.badge}</Text>
                  </View>

                )}
              </PressableScale>
            </View>

          )

        })}

      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({

  scroller: { marginVertical: -10 },
  content: { paddingHorizontal: 12, paddingVertical: 10 },
  label: { fontSize: 16 },
  number: { fontVariant: ['tabular-nums'] },

})