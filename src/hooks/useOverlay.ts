import { router, useIsFocused, type Href } from 'expo-router'
import { useEffect, useEffectEvent, useRef } from 'react'
import { BackHandler } from 'react-native'
import { useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { CLOSE_SCREEN, OPEN_SCREEN } from '@/lib/motion'
import { useIntroStore } from '@/stores/introStore'
import { useOverlayStore } from '@/stores/overlayStore'

type OverlayOptions = {

  fallback: Href
  sharedProgress?: SharedValue<number>
  onBack?: () => boolean

}

type CloseOptions = {

  dismissesAll?: boolean
  onClosed?: () => void

}

export type Overlay = ReturnType<typeof useOverlay>

function getInitialProgress() {

  return useIntroStore.getState().phase === 'done' ? 0 : 1

}

export function useOverlay({ fallback, sharedProgress, onBack }: OverlayOptions) {

  const isFocused = useIsFocused()
  const isDismissingAll = useOverlayStore((state) => state.isDismissingAll)
  const isClosing = useRef(false)
  const isShielded = useSharedValue(false)
  const ownProgress = useSharedValue(getInitialProgress())
  const progress = sharedProgress ?? ownProgress

  useEffect(() => {

    let frame = requestAnimationFrame(() => {

      frame = requestAnimationFrame(() => {

        if (!isClosing.current) progress.set(withTiming(1, OPEN_SCREEN))

      })
    })

    return () => cancelAnimationFrame(frame)

  }, [progress])

  useEffect(() => () => useOverlayStore.setState({ isDismissingAll: false }), [])

  function close({ dismissesAll = false, onClosed }: CloseOptions = {}) {

    if (isClosing.current) return

    function finish() {

      if (dismissesAll && router.canDismiss()) router.dismissAll()
      else if (router.canGoBack()) router.back()
      else router.replace(fallback)

      onClosed?.()

    }

    isClosing.current = true
    isShielded.set(true)

    if (dismissesAll) useOverlayStore.setState({ isDismissingAll: true })

    progress.set(withTiming(0, CLOSE_SCREEN, (finished) => {

      if (finished) scheduleOnRN(finish)

    }))
  }

  const handleBack = useEffectEvent(() => {

    if (!onBack?.()) close()

    return true

  })

  useEffect(() => {

    if (!isFocused) return

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => handleBack())

    return () => subscription.remove()

  }, [isFocused])

  return { progress, isShielded, isHidden: isDismissingAll && !isFocused, close }

}