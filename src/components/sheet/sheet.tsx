import { useEffect, useState, type ReactNode } from 'react'
import { BackHandler, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, { Easing, FadeIn, FadeOut, interpolate, SlideInDown, SlideOutDown, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'
import { useStrings } from '@/i18n/useStrings'
import { useAppTheme } from '@/theme/appTheme'
import { SheetBackground } from './sheetBackground'

export const SHEET_RADIUS = 36
export const SHEET_PADDING = 12

const MARGIN = 12
const TOP_GAP = 24
const CLOSE_DISTANCE = 100
const CLOSE_VELOCITY = 800
const PULL_UP_RESISTANCE = 0.08
const HANDLE_WIDTH = 64
const HELD_HANDLE_WIDTH = 92
const HANDLE_HEIGHT = 7
const HANDLE_AREA_HEIGHT = 44
const ACTIVATE = [{ name: 'activate' }]
const SLIDE_EASING = Easing.bezier(0.32, 0.72, 0, 1)

type DragOptions = {

  offset: SharedValue<number>
  grip: SharedValue<number>
  enabled: boolean
  onClose: () => void

}

function useDragToClose({ offset, grip, enabled, onClose }: DragOptions) {

  return usePanGesture({

    enabled,
    activeOffsetY: [-8, 8],

    onBegin: () => {

      grip.set(withTiming(1, { duration: 120 }))

    },

    onUpdate: ({ translationY }) => {

      offset.set(translationY > 0 ? translationY : translationY * PULL_UP_RESISTANCE)

    },

    onDeactivate: ({ translationY, velocityY }) => {

      if (translationY > CLOSE_DISTANCE || velocityY > CLOSE_VELOCITY) scheduleOnRN(onClose)
      else offset.set(withSpring(0, { duration: 260, dampingRatio: 0.8 }))

    },

    onFinalize: () => {

      grip.set(withSpring(0, { duration: 220, dampingRatio: 0.7 }))

    },

  })

}

type SheetProps = {

  label: string
  children: ReactNode
  onClose: () => void

}

export function Sheet({ label, children, onClose }: SheetProps) {

  const t = useStrings().common
  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const { palette, fg } = useAppTheme()
  const [contentHeight, setContentHeight] = useState(0)
  const bottomGap = Math.max(insets.bottom, MARGIN)
  const maxContentHeight = height - insets.top - TOP_GAP - HANDLE_AREA_HEIGHT - bottomGap
  const isScrollable = contentHeight > maxContentHeight
  const offset = useSharedValue(0)
  const grip = useSharedValue(0)
  const headerDrag = useDragToClose({ offset, grip, enabled: true, onClose })
  const contentDrag = useDragToClose({ offset, grip, enabled: !isScrollable, onClose })
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }))
  const backdropStyle = useAnimatedStyle(() => ({ opacity: interpolate(offset.get(), [0, height], [1, 0.2], 'clamp') }))

  const handleStyle = useAnimatedStyle(() => ({

    width: interpolate(grip.get(), [0, 1], [HANDLE_WIDTH, HELD_HANDLE_WIDTH]),
    opacity: interpolate(grip.get(), [0, 1], [0.45, 0.9], 'clamp'),

  }))

  useEffect(() => {

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {

      onClose()

      return true

    })

    return () => subscription.remove()

  }, [onClose])

  return (

    <View role="dialog" aria-label={label} accessibilityViewIsModal onAccessibilityEscape={onClose} style={styles.overlay}>

      <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(180)} style={StyleSheet.absoluteFill}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: `${palette.dark.stops[0]}b3` }, backdropStyle]} />
        <Pressable accessibilityElementsHidden importantForAccessibility="no" onPress={onClose} style={StyleSheet.absoluteFill} />
      </Animated.View>

      <Animated.View
        entering={SlideInDown.duration(280).easing(SLIDE_EASING)}
        exiting={SlideOutDown.duration(200).easing(Easing.in(Easing.cubic))}
        style={{ paddingHorizontal: MARGIN, paddingBottom: bottomGap }}
      >
        <Animated.View style={[styles.sheet, sheetStyle]}>

          <SheetBackground />

          <GestureDetector gesture={headerDrag}>
            <View
              accessible
              collapsable={false}
              accessibilityRole="button"
              accessibilityLabel={t.close}
              accessibilityActions={ACTIVATE}
              onAccessibilityAction={onClose}
              style={styles.handleArea}
            >
              <Animated.View style={[styles.handle, { backgroundColor: fg }, handleStyle]} />
            </View>
          </GestureDetector>

          <GestureDetector gesture={contentDrag}>
            <View collapsable={false}>
              <ScrollView
                scrollEnabled={isScrollable}
                showsVerticalScrollIndicator={isScrollable}
                contentContainerStyle={{ padding: SHEET_PADDING, paddingTop: 0 }}
                style={{ flexGrow: 0, maxHeight: maxContentHeight }}
                onContentSizeChange={(_, newHeight) => setContentHeight(newHeight)}
              >
                {children}
              </ScrollView>
            </View>
          </GestureDetector>

          <View pointerEvents="none" className="absolute inset-0 border border-fg/15" style={{ borderRadius: SHEET_RADIUS }} />

        </Animated.View>
      </Animated.View>

    </View>
  )
}

const styles = StyleSheet.create({

  overlay: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end' },
  sheet: { borderRadius: SHEET_RADIUS, overflow: 'hidden' },
  handleArea: { height: HANDLE_AREA_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  handle: { height: HANDLE_HEIGHT, borderRadius: HANDLE_HEIGHT / 2 },

})