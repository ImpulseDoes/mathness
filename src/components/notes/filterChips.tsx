import { startTransition, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ScrollView } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { FluidIndicator } from '@/components/fluidIndicator'
import { PressableScale } from '@/components/pressableScale'
import { useFluidSlide } from '@/hooks/useFluidSlide'
import { getCoverage, getSlidePath, type SlideSpan, type SlotRect } from '@/lib/fluid'
import { useAppTheme } from '@/theme/appTheme'

const CHIP_HEIGHT = 48
const RADIUS = CHIP_HEIGHT / 2

type Chip<T extends string> = {

  id: T
  label: string
  badge?: number

}

type FilterChipProps = {

  label: string
  badge?: number
  index: number
  isSelected: boolean
  rects: SharedValue<SlotRect[]>
  span: SharedValue<SlideSpan | null>
  onPress: () => void

}

function FilterChip({ label, badge, index, isSelected, rects, span, onPress }: FilterChipProps) {

  const { fg, bg } = useAppTheme()
  const coveredStyle = useAnimatedStyle(() => ({ opacity: getCoverage(span.get(), rects.get()[index]) }))

  return (

    <PressableScale
      role="tab"
      selected={isSelected}
      accessibilityLabel={badge === undefined ? label : `${label}, ${badge}`}
      onPress={onPress}
      className="h-12 flex-row items-center gap-2 rounded-full border-2 border-fg/20 px-5"
    >

      <View>
        <Text numberOfLines={1} style={[styles.label, styles.resting, { color: fg }]}>{label}</Text>
        <Animated.Text style={[styles.label, styles.selected, { color: bg }, coveredStyle]}>{label}</Animated.Text>
      </View>

      {badge !== undefined && (

        <View>

          <View className="h-6 min-w-6 items-center justify-center rounded-full bg-fg/15 px-1.5">
            <Text className="text-xs font-semibold text-fg" style={styles.number}>{badge}</Text>
          </View>

          <Animated.View style={[StyleSheet.absoluteFill, coveredStyle]}>
            <View className="flex-1 items-center justify-center rounded-full bg-bg/20">
              <Text className="text-xs font-semibold text-bg" style={styles.number}>{badge}</Text>
            </View>
          </Animated.View>

        </View>

      )}

    </PressableScale>
  )
}

type FilterChipsProps<T extends string> = {

  chips: Chip<T>[]
  value: T
  onChange: (id: T) => void

}

export function FilterChips<T extends string>({ chips, value, onChange }: FilterChipsProps<T>) {

  const { fg } = useAppTheme()
  const [rowWidth, setRowWidth] = useState(0)
  const [selected, setSelected] = useState(value)
  const { rects, span, measureSlot, slideTo } = useFluidSlide(chips.findIndex((chip) => chip.id === value))
  const path = useDerivedValue(() => getSlidePath(span.get(), RADIUS, RADIUS))

  function select(id: T) {

    if (id === selected) return

    slideTo(chips.findIndex((chip) => chip.id === id))
    setSelected(id)
    startTransition(() => onChange(id))

  }

  return (

    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content} style={styles.scroller}>
      <View accessibilityRole="tablist" className="flex-row gap-2" onLayout={({ nativeEvent }) => setRowWidth(nativeEvent.layout.width)}>

        {rowWidth > 0 && <FluidIndicator width={rowWidth} height={CHIP_HEIGHT} color={fg} path={path} />}

        {chips.map(({ id, label, badge }, index) => (

          <View key={id} onLayout={({ nativeEvent }) => measureSlot(index, nativeEvent.layout)}>
            <FilterChip
              label={label}
              badge={badge}
              index={index}
              isSelected={id === selected}
              rects={rects}
              span={span}
              onPress={() => select(id)}
            />
          </View>

        ))}

      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({

  scroller: { marginVertical: -10 },
  content: { paddingHorizontal: 12, paddingVertical: 10 },
  label: { fontSize: 16 },
  resting: { position: 'absolute', top: 0, right: 0, left: 0, textAlign: 'center' },
  selected: { fontWeight: '600' },
  number: { fontVariant: ['tabular-nums'] },

})