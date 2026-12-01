import { requireOptionalNativeModule } from 'expo'
import type { BarcodeScanningResult } from 'expo-camera'
import { useEffect, useRef, useState } from 'react'
import { AppState, Linking, StyleSheet, Text, View, type LayoutChangeEvent, type LayoutRectangle } from 'react-native'
import Animated, { cancelAnimation, Easing, FadeIn, FadeOut, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'
import { FluidIndicator } from '@/components/fluidIndicator'
import { Icon } from '@/components/icon'
import { IconButton } from '@/components/iconButton'
import { SlideScreen } from '@/components/overlay/slideScreen'
import { PressableScale } from '@/components/pressableScale'
import { ProfileDetails } from '@/components/profile/profileCard'
import { useOverlay } from '@/hooks/useOverlay'
import { useStrings } from '@/i18n/useStrings'
import { resultHaptic, tapHaptic } from '@/lib/haptics'
import { parseProfileLink, type SharedProfile } from '@/lib/profileLink'
import { getMorphPath, MORPH_MS, ramp, REDUCED_MORPH_MS, type MorphRect } from '@/lib/scanMorph'
import { useAppTheme } from '@/theme/appTheme'

type CameraModule = typeof import('expo-camera')
type Permission = 'unknown' | 'granted' | 'denied' | 'blocked'

const VIEWFINDER = 260
const CAMERA = VIEWFINDER + 48
const CAMERA_RADIUS = 28
const CARD_RADIUS = 24
const CORNER = 40
const CORNER_WEIGHT = 4
const INVALID_MS = 2000
const EMPTY_RECT: MorphRect = { x: 0, y: 0, width: 0, height: 0 }
const hasCamera = requireOptionalNativeModule('ExpoCamera') !== null

const CORNERS = [

  { top: 0, left: 0, borderTopWidth: CORNER_WEIGHT, borderLeftWidth: CORNER_WEIGHT },
  { top: 0, right: 0, borderTopWidth: CORNER_WEIGHT, borderRightWidth: CORNER_WEIGHT },
  { bottom: 0, left: 0, borderBottomWidth: CORNER_WEIGHT, borderLeftWidth: CORNER_WEIGHT },
  { bottom: 0, right: 0, borderBottomWidth: CORNER_WEIGHT, borderRightWidth: CORNER_WEIGHT },

]

function Viewfinder({ color }: { color: string }) {

  return (

    <View pointerEvents="none" style={styles.viewfinder}>
      {CORNERS.map((corner, index) => <View key={index} style={[styles.corner, corner, { borderColor: color }]} />)}
    </View>
  )
}

function Message({ text, action }: { text: string, action?: { label: string, onPress: () => void } }) {

  return (

    <View className="flex-1 items-center justify-center gap-5 px-8">

      <Text className="text-center text-base text-fg/80">{text}</Text>

      {action && (

        <PressableScale accessibilityLabel={action.label} onPress={action.onPress} className="h-12 items-center justify-center rounded-full border border-fg/15 bg-fg/10 px-5">
          <Text className="text-base font-semibold text-fg">{action.label}</Text>
        </PressableScale>

      )}
    </View>
  )
}

async function readPermission(camera: CameraModule, shouldRequest: boolean): Promise<Permission> {

  let response = await camera.Camera.getCameraPermissionsAsync()

  if (!response.granted && response.canAskAgain && shouldRequest) response = await camera.Camera.requestCameraPermissionsAsync()

  return response.granted ? 'granted' : response.canAskAgain ? 'denied' : 'blocked'

}

function useCamera() {

  const [camera, setCamera] = useState<CameraModule | null>(null)
  const [permission, setPermission] = useState<Permission>('unknown')

  useEffect(() => {

    if (!hasCamera) return

    let isCancelled = false

    import('expo-camera').then((module) => {

      if (!isCancelled) setCamera(module)

    })

    return () => { isCancelled = true }

  }, [])

  useEffect(() => {

    if (!camera) return

    readPermission(camera, true).then(setPermission)

    const subscription = AppState.addEventListener('change', (state) => {

      if (state === 'active') readPermission(camera, false).then(setPermission)

    })

    return () => subscription.remove()

  }, [camera])

  function request() {

    if (camera) readPermission(camera, true).then(setPermission)

  }

  return { camera, permission, request }

}

export default function ScannerScreen() {

  const t = useStrings()
  const insets = useSafeAreaInsets()
  const { fg, bg } = useAppTheme()
  const overlay = useOverlay({ fallback: '/' })
  const isMotionReduced = useReducedMotion()
  const { camera, permission, request } = useCamera()
  const [profile, setProfile] = useState<SharedProfile | null>(null)
  const [isSettled, setIsSettled] = useState(false)
  const [isInvalid, setIsInvalid] = useState(false)
  const [bodyHeight, setBodyHeight] = useState(0)
  const isLocked = useRef(false)
  const lastInvalid = useRef<string | null>(null)
  const invalidTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const cardArea = useRef<LayoutRectangle | null>(null)
  const card = useRef<LayoutRectangle | null>(null)
  const hasStarted = useRef(false)

  const reveal = useSharedValue(0)
  const from = useSharedValue(EMPTY_RECT)
  const to = useSharedValue(EMPTY_RECT)

  const path = useDerivedValue(() => getMorphPath(from.get(), to.get(), CAMERA_RADIUS, CARD_RADIUS, reveal.get()))
  const cameraLayerStyle = useAnimatedStyle(() => ({ opacity: 1 - ramp(reveal.get(), 0, 0.3) }))
  const cameraStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.04 * ramp(reveal.get(), 0, 0.3) }] }))
  const blobStyle = useAnimatedStyle(() => ({ opacity: ramp(reveal.get(), 0, 0.08) * (1 - ramp(reveal.get(), 0.88, 1)) }))
  const surfaceStyle = useAnimatedStyle(() => ({ opacity: ramp(reveal.get(), isMotionReduced ? 0 : 0.88, 1) }))

  const contentStyle = useAnimatedStyle(() => {

    const progress = ramp(reveal.get(), 0.35, 0.7)

    return { opacity: progress, transform: [{ translateY: (1 - progress) * 12 }] }

  })

  const actionStyle = useAnimatedStyle(() => {

    const progress = ramp(reveal.get(), 0.55, 0.85)

    return { opacity: progress, transform: [{ translateY: (1 - progress) * 16 }] }

  })

  useEffect(() => () => clearTimeout(invalidTimer.current), [])

  function startReveal() {

    if (hasStarted.current || !cardArea.current || !card.current) return

    hasStarted.current = true

    to.set({ x: cardArea.current.x + card.current.x, y: cardArea.current.y + card.current.y, width: card.current.width, height: card.current.height })
    resultHaptic(true)

    reveal.set(withTiming(1, { duration: isMotionReduced ? REDUCED_MORPH_MS : MORPH_MS, easing: Easing.linear }, (finished) => {

      if (finished) scheduleOnRN(setIsSettled, true)

    }))
  }

  function measureCamera({ nativeEvent: { layout } }: LayoutChangeEvent) {

    from.set({ x: layout.x + (layout.width - CAMERA) / 2, y: layout.y + (layout.height - CAMERA) / 2, width: CAMERA, height: CAMERA })

  }

  function measureCardArea({ nativeEvent: { layout } }: LayoutChangeEvent) {

    cardArea.current = layout
    startReveal()

  }

  function measureCard({ nativeEvent: { layout } }: LayoutChangeEvent) {

    card.current = layout
    startReveal()

  }

  function handleScanned({ data }: BarcodeScanningResult) {

    if (isLocked.current) return

    const scanned = parseProfileLink(data)

    if (scanned) {

      isLocked.current = true
      clearTimeout(invalidTimer.current)
      setIsInvalid(false)
      setProfile(scanned)

      return

    }

    if (data !== lastInvalid.current) tapHaptic()

    lastInvalid.current = data
    setIsInvalid(true)
    clearTimeout(invalidTimer.current)

    invalidTimer.current = setTimeout(() => {

      lastInvalid.current = null
      setIsInvalid(false)

    }, INVALID_MS)

  }

  function scanAgain() {

    isLocked.current = false
    lastInvalid.current = null
    hasStarted.current = false
    cardArea.current = null
    card.current = null
    cancelAnimation(reveal)
    reveal.set(0)
    setIsSettled(false)
    setProfile(null)

  }

  function renderCamera() {

    if (!hasCamera) return <Message text={t.scanner.notAvailable} />
    if (!camera || permission === 'unknown') return <Message text={t.common.loading} />
    if (permission === 'denied') return <Message text={t.scanner.noPermission} action={{ label: t.scanner.allowCamera, onPress: request }} />
    if (permission === 'blocked') return <Message text={t.scanner.noPermission} action={{ label: t.scanner.openSettings, onPress: () => Linking.openSettings() }} />

    const { CameraView } = camera

    return (

      <View className="flex-1 items-center justify-center" onLayout={measureCamera}>
        <Animated.View style={[styles.camera, cameraStyle]}>
          <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={profile ? undefined : handleScanned} />
          <Viewfinder color={isInvalid ? '#f87171' : '#ffffff'} />
        </Animated.View>
      </View>
    )
  }

  return (

    <SlideScreen overlay={overlay}>

      <View className="flex-1" style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}>

        <View className="flex-row items-center justify-between px-6">
          <Text accessibilityRole="header" className="text-[28px] font-bold text-fg">{t.scanner.title}</Text>
          <IconButton icon="close" label={t.common.close} onPress={() => overlay.close()} />
        </View>

        <View style={styles.body} onLayout={({ nativeEvent }) => setBodyHeight(nativeEvent.layout.height)}>

          {!isSettled && (

            <Animated.View
              entering={FadeIn.duration(220)}
              pointerEvents={profile ? 'none' : 'auto'}
              style={[StyleSheet.absoluteFill, cameraLayerStyle]}
            >
              <Text accessibilityLiveRegion="polite" className="mt-4 px-6 text-base text-fg/75">{isInvalid ? t.scanner.invalid : t.scanner.hint}</Text>
              {renderCamera()}
            </Animated.View>

          )}

          {profile && !isSettled && !isMotionReduced && bodyHeight > 0 && (

            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, blobStyle]}>
              <FluidIndicator width="100%" height={bodyHeight} color={bg.replace('rgb(', 'rgba(').replace(')', ', 0.55)')} path={path} />
            </Animated.View>

          )}

          {profile && (

            <Animated.View exiting={FadeOut.duration(120)} style={StyleSheet.absoluteFill}>

              <View className="flex-1 justify-center px-6" onLayout={measureCardArea}>
                <View onLayout={measureCard}>

                  <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, surfaceStyle]}>
                    <View className="flex-1 rounded-3xl border border-fg/10 bg-bg/55" />
                  </Animated.View>

                  <Animated.View style={contentStyle}>
                    <ProfileDetails profile={profile} />
                  </Animated.View>

                </View>
              </View>

              <Animated.View style={[styles.action, actionStyle]}>
                <PressableScale
                  accessibilityLabel={t.scanner.scanAnother}
                  onPress={scanAgain}
                  className="h-14 flex-row items-center justify-center gap-3 rounded-3xl border border-fg/15 bg-fg/10"
                >
                  <Icon name="qrCode" size={20} color={fg} />
                  <Text className="text-lg font-semibold text-fg">{t.scanner.scanAnother}</Text>
                </PressableScale>
              </Animated.View>

            </Animated.View>

          )}
        </View>
      </View>
    </SlideScreen>
  )
}

const styles = StyleSheet.create({

  body: { flex: 1 },
  camera: { width: CAMERA, height: CAMERA, alignItems: 'center', justifyContent: 'center', borderRadius: CAMERA_RADIUS, overflow: 'hidden' },
  viewfinder: { width: VIEWFINDER, height: VIEWFINDER },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderRadius: 4 },
  action: { paddingHorizontal: 24 },

})