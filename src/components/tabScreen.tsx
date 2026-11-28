import { useState, type ReactNode } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { enterFromBelow } from '@/lib/motion'
import { useIntroStore } from '@/stores/introStore'
import { NotificationsButton } from './notificationsButton'

type TabScreenProps = {

  title?: string
  accessory?: ReactNode
  children?: ReactNode
  onTitleLongPress?: () => void

}

export function TabScreen({ title, accessory, children, onTitleLongPress }: TabScreenProps) {

  const insets = useSafeAreaInsets()
  const isRevealed = useIntroStore((state) => state.phase === 'revealed' || state.phase === 'done')
  const [entersWithIntro] = useState(() => useIntroStore.getState().phase !== 'done')

  return (

    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 20, paddingHorizontal: 28, paddingBottom: 16 }}
    >

      <View className="h-12 flex-row items-center gap-3">

        <Pressable disabled={!onTitleLongPress} onLongPress={onTitleLongPress} className="flex-1">
          {title && (

            <Text accessibilityRole="header" numberOfLines={1} className="text-[28px] font-bold leading-9 text-fg">
              {title}
            </Text>

          )}
        </Pressable>

        {accessory}

        {isRevealed && (

          <Animated.View entering={entersWithIntro ? enterFromBelow(0) : undefined}>
            <NotificationsButton />
          </Animated.View>

        )}

      </View>

      {children}

    </ScrollView>
  )
}