import { Canvas, Path } from '@shopify/react-native-skia'
import { useRef, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { GrainyGradient } from '@/components/grainyGradient'
import { TouchShield } from '@/components/overlay/touchShield'
import type { Overlay } from '@/hooks/useOverlay'
import { getMorphPath, NOTE_BODY_TOP, NOTE_RADIUS } from '@/lib/noteShape'
import { noteStage, type TileView } from '@/lib/noteStage'
import { useAppTheme } from '@/theme/appTheme'

const SHEET_RADIUS = 32
const FALLBACK_SCALE = 0.86
const COVERED_AT = 0.12
const CONTENT_FROM = 0.7
const SHEET_OPACITY = 0.85

type Box = { x: number, y: number, width: number, height: number }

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
  const { bg } = useAppTheme()
  const frame = useSafeAreaFrame()
  const root = useRef<TileView>(null)
  const offset = useSharedValue({ x: 0, y: 0 })
  const hasOpened = useSharedValue(false)
  const hasStarted = useSharedValue(false)

  useAnimatedReaction(

    () => progress.get(),

    (value) => {

      const tileOpacity = value < COVERED_AT ? 1 : 0

      if (tileOpacity !== noteStage.tileOpacity.get()) noteStage.tileOpacity.set(tileOpacity)

      if (value === 1 && !hasOpened.get()) {

        hasOpened.set(true)
        scheduleOnRN(onOpened)

      }

      if (value > 0.05) hasStarted.set(true)
      if (value === 0 && hasStarted.get()) noteStage.hiddenId.set('')

    },

  )

  const path = useDerivedValue(() => {

    const p = progress.get()
    const origin = noteStage.origin.get()
    const horizontal = 1 - (1 - p) ** 1.4
    const vertical = p ** 1.3

    if (!origin) {

      const scale = FALLBACK_SCALE + (1 - FALLBACK_SCALE) * horizontal
      const width = sheet.width * scale
      const height = sheet.height * scale

      return getMorphPath(sheet.x + (sheet.width - width) / 2, sheet.y + (sheet.height - height) / 2, width, height, SHEET_RADIUS, 0)

    }

    const tabTop = origin.isRound ? 0 : NOTE_BODY_TOP
    const from = { x: origin.x - offset.get().x, y: origin.y - offset.get().y + tabTop, width: origin.width, height: origin.height - tabTop }
    const fromRadius = origin.isRound ? origin.width / 2 : NOTE_RADIUS
    const x = from.x + (sheet.x - from.x) * horizontal
    const width = from.width + (sheet.width - from.width) * horizontal
    const y = from.y + (sheet.y - from.y) * vertical
    const height = from.height + (sheet.height - from.height) * vertical
    const tab = origin.isRound ? 0 : (1 - p) * (1 + Math.sin(p * Math.PI) * 0.8)

    return getMorphPath(x, y, width, height, fromRadius + (SHEET_RADIUS - fromRadius) * horizontal, tab)

  })

  const morphOpacity = useDerivedValue(() => {

    const p = progress.get()
    const content = getContentOpacity(p)
    const handOver = 1 - ((1 - SHEET_OPACITY) * content) / (1 - SHEET_OPACITY * content)

    return clamp(p / (noteStage.origin.get() ? COVERED_AT : 0.4)) * clamp(handOver)

  })

  const backgroundStyle = useAnimatedStyle(() => ({ opacity: clamp((progress.get() - 0.1) / 0.6) }))
  const contentStyle = useAnimatedStyle(() => ({ opacity: getContentOpacity(progress.get()) }))

  function measureRoot() {

    root.current?.measureInWindow((x, y) => offset.set({ x, y }))

  }

  return (

    <View ref={root} collapsable={false} onLayout={measureRoot} style={[StyleSheet.absoluteFill, { opacity: isHidden ? 0 : 1 }]}>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: bg }, backgroundStyle]}>
        <GrainyGradient />
      </Animated.View>

      <Canvas pointerEvents="none" style={{ position: 'absolute', width: frame.width, height: frame.height }}>
        <Path path={path} color={color} opacity={morphOpacity} />
      </Canvas>

      <Animated.View style={[StyleSheet.absoluteFill, contentStyle]}>
        {children}
      </Animated.View>

      <TouchShield isActive={isShielded} />

    </View>
  )
}