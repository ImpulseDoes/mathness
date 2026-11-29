import { useEffect, useRef, useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { TouchShield } from '@/components/overlay/touchShield'
import type { Overlay } from '@/hooks/useOverlay'
import { getFilletImage, getMorphFrame, getScaledBox, TAB_HEIGHT, TAB_WIDTH, type Box } from '@/lib/noteShape'
import { COVERED_AT, hasBackdrop, noteStage, type TileView } from '@/lib/noteStage'
import { NoteBackgroundLayer } from './noteBackdrop'

const CONTENT_FROM = 0.7
const SHEET_OPACITY = 0.85
const BASE_HEIGHT = 2400
const FILLET = TAB_HEIGHT / 2
const TAB_BASE_WIDTH = TAB_WIDTH + FILLET * 2
const OVERLAP = 1
const { origin, hiddenId } = noteStage

type NoteExpandScreenProps = {

  overlay: Overlay
  color: string
  sheet: Box
  children: ReactNode
  onOpened: () => void

}

function clamp(value: number) {

  'worklet'

  return Math.min(1, Math.max(0, value))

}

function getContentOpacity(progress: number) {

  'worklet'

  return clamp((progress - CONTENT_FROM) / (1 - CONTENT_FROM))

}

export function NoteExpandScreen({ overlay, color, sheet, children, onOpened }: NoteExpandScreenProps) {

  const { progress, isShielded, isHidden } = overlay
  const [ownsBackground] = useState(() => !hasBackdrop())
  const root = useRef<TileView>(null)
  const offset = useSharedValue({ x: 0, y: 0 })
  const hasOpened = useSharedValue(false)
  const hasStarted = useSharedValue(false)

  useEffect(() => () => progress.set(0), [progress])

  useAnimatedReaction(

    () => progress.get(),

    (value) => {

      if (value === 1 && !hasOpened.get()) {

        hasOpened.set(true)
        scheduleOnRN(onOpened)

      }

      if (value > 0.05) hasStarted.set(true)
      if (value === 0 && hasStarted.get()) hiddenId.set('')

    },

  )

  const frame = useDerivedValue(() => getMorphFrame(origin.get(), offset.get(), sheet, progress.get()))
  const box = useDerivedValue(() => getScaledBox(frame.get(), sheet.width, BASE_HEIGHT))

  const morphStyle = useAnimatedStyle(() => {

    const p = progress.get()
    const content = getContentOpacity(p)
    const handOver = 1 - ((1 - SHEET_OPACITY) * content) / (1 - SHEET_OPACITY * content)

    return { opacity: clamp(p / (origin.get() ? COVERED_AT : 0.4)) * clamp(handOver) }

  })

  const bodyStyle = useAnimatedStyle(() => {

    const { translateX, translateY, scale } = box.get()

    return { transform: [{ translateX }, { translateY }, { scale }] }

  })

  const clipStyle = useAnimatedStyle(() => ({ borderRadius: box.get().radius }))
  const fillStyle = useAnimatedStyle(() => ({ borderRadius: box.get().radius, transform: [{ translateY: -box.get().hiddenHeight }] }))

  const tabStyle = useAnimatedStyle(() => {

    const { x, y, width, tabWidth, tabHeight } = frame.get()

    return {

      opacity: tabHeight > 0 ? 1 : 0,
      transform: [

        { translateX: x + (width - TAB_BASE_WIDTH) / 2 },
        { translateY: y - (tabHeight + TAB_HEIGHT) / 2 },
        { scaleX: tabWidth / TAB_WIDTH },
        { scaleY: tabHeight / TAB_HEIGHT },

      ],

    }

  })

  const contentStyle = useAnimatedStyle(() => ({ opacity: getContentOpacity(progress.get()) }))

  function measureRoot() {

    root.current?.measureInWindow((x, y) => offset.set({ x, y }))

  }

  return (

    <View ref={root} collapsable={false} onLayout={measureRoot} style={[StyleSheet.absoluteFill, { opacity: isHidden ? 0 : 1 }]}>

      {ownsBackground && <NoteBackgroundLayer />}

      <Animated.View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.morph, morphStyle]}
      >

        <Animated.View style={[styles.body, { width: sheet.width }, bodyStyle]}>
          <Animated.View style={[styles.clip, clipStyle]}>
            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color }, fillStyle]} />
          </Animated.View>
        </Animated.View>

        <Animated.View style={[styles.tab, tabStyle]}>
          <View style={[styles.tabCenter, { backgroundColor: color }]} />
          <View style={[styles.fillet, styles.leftFillet, { backgroundImage: getFilletImage(color, '0%') }]} />
          <View style={[styles.fillet, styles.rightFillet, { backgroundImage: getFilletImage(color, '100%') }]} />
        </Animated.View>

      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, contentStyle]}>
        {children}
      </Animated.View>

      <TouchShield isActive={isShielded} />

    </View>
  )
}

const styles = StyleSheet.create({

  morph: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  body: { position: 'absolute', top: 0, left: 0, height: BASE_HEIGHT },
  clip: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  tab: { position: 'absolute', top: 0, left: 0, width: TAB_BASE_WIDTH, height: TAB_HEIGHT },
  tabCenter: { position: 'absolute', top: 0, left: FILLET, width: TAB_WIDTH, height: TAB_HEIGHT + OVERLAP, borderTopLeftRadius: FILLET, borderTopRightRadius: FILLET },
  fillet: { position: 'absolute', top: TAB_HEIGHT - FILLET, width: FILLET, height: FILLET },
  leftFillet: { left: 0 },
  rightFillet: { right: 0 },

})