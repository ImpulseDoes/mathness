import { useEffect, useState } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { GrainyGradient } from '@/components/grainyGradient'
import { tabs } from '@/components/navBar/tabs'
import { useTabPager } from '@/components/tabPager/tabPagerProvider'
import { getBackdropOpacity, noteStage, setBackdropReady } from '@/lib/noteStage'
import { useAppTheme } from '@/theme/appTheme'

const PREPARE_DELAY_MS = 300
const { progress } = noteStage

export function NoteBackgroundLayer() {

  const { bg } = useAppTheme()
  const style = useAnimatedStyle(() => ({ opacity: getBackdropOpacity(progress.get()) }))

  return (

    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { backgroundColor: bg }, style]}
    >
      <GrainyGradient />
    </Animated.View>
  )
}

function PreparedBackdrop() {

  useEffect(() => {

    setBackdropReady(true)

    return () => setBackdropReady(false)

  }, [])

  return <NoteBackgroundLayer />

}

export function NoteBackdrop() {

  const { activeIndex } = useTabPager()
  const [isPrepared, setIsPrepared] = useState(false)
  const isNotesTab = tabs[activeIndex].name === 'notes'

  useEffect(() => {

    if (!isNotesTab) return

    const timer = setTimeout(() => setIsPrepared(true), PREPARE_DELAY_MS)

    return () => {

      clearTimeout(timer)
      setIsPrepared(false)

    }

  }, [isNotesTab])

  return isPrepared && <PreparedBackdrop />

}