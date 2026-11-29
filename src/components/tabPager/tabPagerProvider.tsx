import { useTabTrigger } from 'expo-router/ui'
import { createContext, use, useEffect, useEffectEvent, useRef, type ReactNode } from 'react'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { tabs } from '@/components/navBar/tabs'
import { usePager, type Pager } from '@/hooks/usePager'

type TabPager = {

  pager: Pager
  activeIndex: number

}

const TabPagerContext = createContext<TabPager | null>(null)

export function TabPagerProvider({ children }: { children: ReactNode }) {

  const { width } = useSafeAreaFrame()
  const { getTrigger, switchTab } = useTabTrigger({ name: tabs[0].name })
  const activeIndex = Math.max(0, tabs.findIndex((tab) => getTrigger(tab.name)?.isFocused))
  const requested = useRef<number | null>(null)

  const pager = usePager({

    count: tabs.length,
    width,
    initialPage: activeIndex,

    onSettle: (page) => {

      if (page === (requested.current ?? activeIndex)) return

      requested.current = page
      switchTab(tabs[page].name, {})

    },

  })

  const followNavigation = useEffectEvent((index: number) => {

    if (requested.current === null) pager.goTo(index)
    else if (requested.current === index) requested.current = null

  })

  useEffect(() => {

    followNavigation(activeIndex)

  }, [activeIndex])

  return <TabPagerContext value={{ pager, activeIndex }}>{children}</TabPagerContext>

}

export function useTabPager() {

  const tabPager = use(TabPagerContext)

  if (!tabPager) throw new Error('useTabPager must be used inside TabPagerProvider')

  return tabPager

}