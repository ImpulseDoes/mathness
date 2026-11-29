import type { ErrorBoundaryProps } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useStrings } from '@/i18n/useStrings'
import { defaultPalette } from '@/theme/palettes'

const INK = defaultPalette.ink.dark
const BACKGROUND = defaultPalette.dark.stops[0]

export function ErrorScreen({ error, retry }: ErrorBoundaryProps) {

  const t = useStrings().error

  useEffect(() => {

    console.error(error)
    SplashScreen.hideAsync()

  }, [error])

  return (

    <View className="flex-1 justify-center gap-8 px-7" style={{ backgroundColor: BACKGROUND }}>

      <View accessibilityLiveRegion="polite" className="gap-3">
        <Text accessibilityRole="header" className="text-[28px] font-bold leading-9" style={{ color: INK }}>{t.title}</Text>
        <Text className="text-lg leading-7" style={{ color: INK, opacity: 0.8 }}>{t.description}</Text>
      </View>

      <Pressable accessibilityRole="button" onPress={retry} className="h-14 items-center justify-center rounded-3xl active:opacity-80" style={{ backgroundColor: INK }}>
        <Text className="text-xl font-semibold" style={{ color: BACKGROUND }}>{t.retry}</Text>
      </Pressable>

    </View>
  )
}