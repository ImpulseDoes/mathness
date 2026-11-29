import type { ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'
import { tabs } from '@/components/navBar/tabs'
import { usePageStyle } from '@/hooks/usePager'
import { useTabPager } from './tabPagerProvider'

type TabSceneProps = {

  children: ReactNode
  route: string
  isFocused: boolean

}

export function TabScene({ children, route, isFocused }: TabSceneProps) {

  const { pager } = useTabPager()
  const style = usePageStyle(pager, tabs.findIndex((tab) => tab.route === route))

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