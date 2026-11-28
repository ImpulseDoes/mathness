import { Image } from 'expo-image'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useRef } from 'react'
import { StyleSheet, useWindowDimensions } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { useIntroStore } from '@/stores/introStore'
import { INTRO_BACKGROUND, liquidCrestY } from './liquid'
import { LiquidSheets } from './liquidSheets'

const LOGO = require('../../../assets/images/splash-icon.png')
const LOGO_WIDTH = 120
const LOGO_HEIGHT = 113
const LOGO_CLEARANCE = 32

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1)
const LOADING_MS = 1000
const FILL_FINISH_MS = 320
const REVEAL_MS = 1300
const CONTENT_ENTERS_AT = 0.5
const FADE_MS = 300

export function Intro() {

  const isDone = useIntroStore((state) => state.phase === 'done')

  return isDone ? null : <IntroOverlay />

}

function IntroOverlay() {

  const { width, height } = useWindowDimensions()
  const reducedMotion = useReducedMotion()
  const isLoading = useIntroStore((state) => state.phase === 'loading')
  const sheetColors = useIntroStore((state) => state.sheetColors)
  const setPhase = useIntroStore((state) => state.setPhase)
  const startedAt = useRef(0)
  const rise = useSharedValue(reducedMotion ? 1 : 0)
  const fill = useSharedValue(reducedMotion ? 1 : 0)
  const reveal = useSharedValue(0)
  const fade = useSharedValue(1)

  useEffect(() => {

    startedAt.current = Date.now()
    SplashScreen.hideAsync()

    if (reducedMotion) return

    rise.set(withTiming(1, { duration: LOADING_MS, easing: EASE_OUT }))
    fill.set(withTiming(0.8, { duration: LOADING_MS, easing: Easing.out(Easing.quad) }))

  }, [rise, fill, reducedMotion])

  useEffect(() => {

    if (isLoading) return

    const wait = Math.max(0, LOADING_MS - (Date.now() - startedAt.current))
    const exitMs = reducedMotion ? FADE_MS : REVEAL_MS
    const exitAt = wait + FILL_FINISH_MS

    const timers = [

      setTimeout(() => fill.set(withTiming(1, { duration: FILL_FINISH_MS, easing: EASE_OUT })), wait),

      setTimeout(() => {

        if (reducedMotion) fade.set(withTiming(0, { duration: exitMs }))
        else reveal.set(withTiming(1, { duration: exitMs, easing: Easing.linear }))

      }, exitAt),

      setTimeout(() => setPhase('revealed'), exitAt + (reducedMotion ? 0 : exitMs * CONTENT_ENTERS_AT)),
      setTimeout(() => setPhase('done'), exitAt + exitMs + 50),

    ]

    return () => timers.forEach(clearTimeout)

  }, [isLoading, reducedMotion, fill, fade, reveal, setPhase])

  const overlayStyle = useAnimatedStyle(() => ({

    opacity: fade.get(),
    backgroundColor: reveal.get() === 0 ? INTRO_BACKGROUND : 'transparent',

  }))

  const logoStyle = useAnimatedStyle(() => {

    const entering = (1 - rise.get()) * (height / 2 + LOGO_HEIGHT)
    const pushedByLiquid = Math.min(0, liquidCrestY(reveal.get(), height) - (height / 2 + LOGO_HEIGHT / 2 + LOGO_CLEARANCE))

    return { transform: [{ translateY: entering + pushedByLiquid * 1.15 }] }

  })

  const fillWindowStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - fill.get()) * LOGO_HEIGHT }] }))
  const fillImageStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (fill.get() - 1) * LOGO_HEIGHT }] }))

  return (

    <Animated.View
      accessibilityRole="progressbar"
      accessibilityLabel="Ładowanie"
      style={[StyleSheet.absoluteFill, styles.overlay, overlayStyle]}
    >
      {!reducedMotion && (

        <LiquidSheets reveal={reveal} colors={[sheetColors[1], sheetColors[0], INTRO_BACKGROUND]} width={width} height={height} />

      )}

      <Animated.View style={[styles.logo, logoStyle]}>

        <Image source={LOGO} style={[styles.logo, styles.ghost]} contentFit="contain" />

        <Animated.View style={[StyleSheet.absoluteFill, styles.logoWindow, fillWindowStyle]}>
          <Animated.View style={fillImageStyle}>
            <Image source={LOGO} style={styles.logo} contentFit="contain" />
          </Animated.View>
        </Animated.View>

      </Animated.View>
    </Animated.View>

  )

}

const styles = StyleSheet.create({

  overlay: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logo: { width: LOGO_WIDTH, height: LOGO_HEIGHT },
  ghost: { opacity: 0.14 },
  logoWindow: { overflow: 'hidden' },

})