import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Icon } from '@/components/icon'
import { MorphCanvas, MorphPath } from '@/components/morphCanvas'
import { useStrings } from '@/i18n/useStrings'
import type { Note } from '@/stores/notebookStore'
import { noteFonts } from '@/theme/fonts'
import { NOTE_INK, noteColors } from '@/theme/noteColors'

const EDGE = 16
const FILLET = 10
const RADIUS = 24
const BASE_HEIGHT = 58
const SINK = 30
const WINDOW = 2

type PeekGeometry = { center: number, visibility: number }

function getGeometry(offset: number, width: number, pillWidth: number): PeekGeometry {

  'worklet'

  const left = EDGE + pillWidth / 2
  const right = width - EDGE - pillWidth / 2
  const outside = pillWidth / 2 + EDGE
  const distance = Math.abs(offset)
  const visibility = Math.max(0, 1 - Math.abs(distance - 1))
  const eased = 1 - (1 - visibility) ** 2

  if (offset <= -1) return { center: left + (offset + 1) * (left + outside), visibility: eased }
  if (offset >= 1) return { center: right + (offset - 1) * (width + outside - right), visibility: eased }
  if (offset < 0) return { center: width / 2 + offset * (width / 2 - left), visibility: eased }

  return { center: width / 2 + offset * (right - width / 2), visibility: eased }

}

function getPeekPath(center: number, pillWidth: number, height: number, bottom: number) {

  'worklet'

  if (height < 1) return ''

  const left = center - pillWidth / 2
  const right = center + pillWidth / 2
  const top = bottom - height
  const fillet = Math.min(FILLET, height / 2)
  const radius = Math.min(RADIUS, (height - fillet) / 1.2, pillWidth / 2)

  return [

    `M ${left - fillet} ${bottom}`,
    `A ${fillet} ${fillet} 0 0 0 ${left} ${bottom - fillet}`,
    `L ${left} ${top + radius}`,
    `A ${radius} ${radius} 0 0 1 ${left + radius} ${top}`,
    `L ${right - radius} ${top}`,
    `A ${radius} ${radius} 0 0 1 ${right} ${top + radius}`,
    `L ${right} ${bottom - fillet}`,
    `A ${fillet} ${fillet} 0 0 0 ${right + fillet} ${bottom} Z`,

  ].join(' ')

}

type PeekProps = {

  note: Note
  index: number
  width: number
  pillWidth: number
  canvasHeight: number
  position: SharedValue<number>

}

function PeekShape({ note, index, width, pillWidth, canvasHeight, bottomInset, position }: PeekProps & { bottomInset: number }) {

  const path = useDerivedValue(() => {

    const { center, visibility } = getGeometry(index - position.get(), width, pillWidth)

    return getPeekPath(center, pillWidth * (0.7 + visibility * 0.3), (BASE_HEIGHT + bottomInset) * visibility, canvasHeight)

  })

  return <MorphPath path={path} color={noteColors[note.color]} />

}

function PeekLabel({ note, index, width, pillWidth, position, onSelect }: Omit<PeekProps, 'canvasHeight'> & { onSelect: (index: number) => void }) {

  const t = useStrings().notes
  const insets = useSafeAreaInsets()

  const style = useAnimatedStyle(() => {

    const { center, visibility } = getGeometry(index - position.get(), width, pillWidth)

    return {

      opacity: visibility ** 2,
      transform: [{ translateX: center - pillWidth / 2 }, { translateY: (1 - visibility) * SINK }],

    }

  })

  const previousStyle = useAnimatedStyle(() => ({ opacity: index < position.get() ? 1 : 0 }))
  const nextStyle = useAnimatedStyle(() => ({ opacity: index > position.get() ? 1 : 0 }))

  return (

    <Animated.View style={[styles.label, { width: pillWidth, bottom: insets.bottom }, style]}>
      <Pressable accessibilityRole="button" accessibilityLabel={note.title || t.untitled} onPress={() => onSelect(index)} className="h-[58px] flex-row items-center gap-2 px-3">

        <Animated.View style={previousStyle}>
          <Icon name="chevronLeft" size={18} color={NOTE_INK} />
        </Animated.View>

        <View className="flex-1 items-center">
          <View>
            <Animated.Text style={[styles.caption, previousStyle]}>{t.previous}</Animated.Text>
            <Animated.Text style={[styles.caption, styles.overlay, nextStyle]}>{t.next}</Animated.Text>
          </View>
          <Text numberOfLines={1} className="text-sm" style={styles.title}>{note.title || t.untitled}</Text>
        </View>

        <Animated.View style={nextStyle}>
          <Icon name="chevronRight" size={18} color={NOTE_INK} />
        </Animated.View>

      </Pressable>
    </Animated.View>
  )
}

type NotePeeksProps = {

  pages: Note[]
  activeIndex: number
  width: number
  position: SharedValue<number>
  onSelect: (index: number) => void

}

export function NotePeeks({ pages, activeIndex, width, position, onSelect }: NotePeeksProps) {

  const insets = useSafeAreaInsets()
  const pillWidth = (width - EDGE * 3) / 2
  const canvasHeight = BASE_HEIGHT + insets.bottom + 4
  const first = Math.max(0, activeIndex - WINDOW)
  const visible = pages.slice(first, activeIndex + WINDOW + 1)

  return (

    <View pointerEvents="box-none" style={[styles.bar, { height: canvasHeight }]}>

      <MorphCanvas style={StyleSheet.absoluteFill}>
        {visible.map((note, offset) => (

          <PeekShape key={note.id} note={note} index={first + offset} width={width} pillWidth={pillWidth} canvasHeight={canvasHeight} bottomInset={insets.bottom} position={position} />

        ))}
      </MorphCanvas>

      {visible.map((note, offset) => (

        <PeekLabel key={note.id} note={note} index={first + offset} width={width} pillWidth={pillWidth} position={position} onSelect={onSelect} />

      ))}

    </View>
  )
}

const styles = StyleSheet.create({

  bar: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  label: { position: 'absolute', left: 0 },
  caption: { fontFamily: noteFonts.regular, fontSize: 11, color: 'rgba(28, 20, 9, 0.75)', textAlign: 'center' },
  overlay: { position: 'absolute', left: 0, right: 0 },
  title: { fontFamily: noteFonts.semibold, color: NOTE_INK },

})