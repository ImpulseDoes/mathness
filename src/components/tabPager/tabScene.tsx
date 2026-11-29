import type { ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'
import { tabs } from '@/components/navBar/tabs'
import { usePageStyle } from '@/hooks/usePager'
import { usePreloadReady } from '@/hooks/usePreloadReady'
import { useTabPager } from './tabPagerProvider'

type TabSceneProps = {

  children: ReactNode
  route: string
  isFocused: boolean
  isLoaded: boolean

}

export function TabScene({ children, route, isFocused, isLoaded }: TabSceneProps) {

  const { pager } = useTabPager()
  const canPreload = usePreloadReady()
  const style = usePageStyle(pager, tabs.findIndex((tab) => tab.route === route))

  if (!isFocused && !isLoaded && !canPreload) return null

  return (

    <Animated.View
      accessibilityElementsHidden={!isFocused}
      importantForAccessibility={isFocused ? 'auto' : 'no-hide-descendants'}
      style={[StyleSheet.absoluteFill, style]}
    >
      {children}
    </Animated.View>
  )
}