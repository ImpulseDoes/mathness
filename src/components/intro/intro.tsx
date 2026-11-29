import { Image } from 'expo-image'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useState } from 'react'
import { StyleSheet, useWindowDimensions } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { useStrings } from '@/i18n/useStrings'
import { useIntroStore } from '@/stores/introStore'
import { INTRO_BACKGROUND, liquidCarryY, liquidCrestY } from './liquid'
import { LiquidSheets } from './liquidSheets'

const LOGO = require('../../../assets/images/splash-icon.png')
const LOGO_WIDTH = 120
const LOGO_HEIGHT = 113
const LOGO_CLEARANCE = 32
const SPLASH_FADE_MS = 150
const LIQUID_MS = 1300
const HOLD_MS = 500
const CONTENT_ENTERS_AT = 0.5
const REDUCED_FADE_MS = 300

SplashScreen.setOptions({ fade: true, duration: SPLASH_FADE_MS })

export function Intro() {

  const isDone = useIntroStore((state) => state.phase === 'done')

  return isDone ? null : <IntroOverlay />

}

function IntroOverlay() {

  const t = useStrings()
  const { width, height } = useWindowDimensions()
  const reducedMotion = useReducedMotion()
  const isLoading = useIntroStore((state) => state.phase === 'loading')
  const isRevealed = useIntroStore((state) => state.phase === 'revealed')
  const sheetColors = useIntroStore((state) => state.sheetColors)
  const setPhase = useIntroStore((state) => state.setPhase)
  const [hasHeld, setHasHeld] = useState(false)
  const enter = useSharedValue(reducedMotion ? 1 : 0)
  const reveal = useSharedValue(0)
  const fade = useSharedValue(1)

  useEffect(() => {

    SplashScreen.hideAsync()

    const enterMs = reducedMotion ? 0 : LIQUID_MS

    const timers = [

      setTimeout(() => enter.set(withTiming(1, { duration: enterMs, easing: Easing.linear })), SPLASH_FADE_MS),
      setTimeout(() => setHasHeld(true), SPLASH_FADE_MS + enterMs + HOLD_MS),

    ]

    return () => timers.forEach(clearTimeout)

  }, [enter, reducedMotion])

  useEffect(() => {

    if (isLoading || !hasHeld) return

    const exitMs = reducedMotion ? REDUCED_FADE_MS : LIQUID_MS

    if (reducedMotion) fade.set(withTiming(0, { duration: exitMs }))
    else reveal.set(withTiming(1, { duration: exitMs, easing: Easing.linear }))

    const timers = [

      setTimeout(() => setPhase('revealed'), reducedMotion ? 0 : exitMs * CONTENT_ENTERS_AT),
      setTimeout(() => setPhase('done'), exitMs + 50),

    ]

    return () => timers.forEach(clearTimeout)

  }, [isLoading, hasHeld, reducedMotion, fade, reveal, setPhase])

  const overlayStyle = useAnimatedStyle(() => ({

    opacity: fade.get(),
    backgroundColor: reveal.get() === 0 ? INTRO_BACKGROUND : 'transparent',

  }))

  const logoStyle = useAnimatedStyle(() => {

    const carriedByLiquid = liquidCarryY(enter.get(), height / 2 + LOGO_HEIGHT)
    const pushedByLiquid = Math.min(0, liquidCrestY(reveal.get(), height) - (height / 2 + LOGO_HEIGHT / 2 + LOGO_CLEARANCE))

    return { transform: [{ translateY: carriedByLiquid + pushedByLiquid * 1.15 }] }

  })

  return (

    <Animated.View
      pointerEvents={isRevealed ? 'none' : 'auto'}
      accessibilityRole="progressbar"
      accessibilityLabel={t.common.loading}
      style={[StyleSheet.absoluteFill, styles.overlay, overlayStyle]}
    >
      {!reducedMotion && (

        <LiquidSheets
          enter={enter}
          reveal={reveal}
          colors={[sheetColors[1], sheetColors[0], INTRO_BACKGROUND]}
          width={width}
          height={height}
        />

      )}

      <Animated.View style={logoStyle}>
        <Image source={LOGO} style={styles.logo} contentFit="contain" />
      </Animated.View>
    </Animated.View>

  )

}

const styles = StyleSheet.create({

  overlay: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logo: { width: LOGO_WIDTH, height: LOGO_HEIGHT },

})