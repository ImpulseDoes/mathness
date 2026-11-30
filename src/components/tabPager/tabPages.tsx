import { TabSlot } from 'expo-router/ui'
import { View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import { GrainyGradient } from '@/components/grainyGradient'
import { usePagerGesture } from '@/hooks/usePager'
import { usePreloadReady } from '@/hooks/usePreloadReady'
import { useOverlayStore } from '@/stores/overlayStore'
import { useTabPager } from './tabPagerProvider'
import { TabScene } from './tabScene'

export function TabPages() {

  const { pager } = useTabPager()
  const canSwipe = usePreloadReady()
  const isCovered = useOverlayStore((state) => state.isTaskOpen || state.isBankOpen)
  const gesture = usePagerGesture(pager, canSwipe && !isCovered)

  return (

    <GestureDetector gesture={gesture}>
      <View collapsable={false} style={{ flex: 1, overflow: 'hidden', borderBottomLeftRadius: 36, borderBottomRightRadius: 36 }}>
        <GrainyGradient />
        <TabSlot
          detachInactiveScreens={false}
          renderFn={(descriptor, { isFocused }) => (

            <TabScene key={descriptor.route.key} route={descriptor.route.name} isFocused={isFocused}>
              {descriptor.render()}
            </TabScene>

          )}
        />
      </View>
    </GestureDetector>
  )
}