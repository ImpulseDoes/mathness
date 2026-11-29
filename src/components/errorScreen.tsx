import type { ErrorBoundaryProps } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useStrings } from '@/i18n/useStrings'

export function ErrorScreen({ error, retry }: ErrorBoundaryProps) {

  const t = useStrings().error

  useEffect(() => {

    console.error(error)
    SplashScreen.hideAsync()

  }, [error])

  return (

    <View className="flex-1 justify-center gap-8 bg-[#020309] px-7">

      <View accessibilityLiveRegion="polite" className="gap-3">
        <Text accessibilityRole="header" className="text-[28px] font-bold leading-9 text-white">{t.title}</Text>
        <Text className="text-lg leading-7 text-white/80">{t.description}</Text>
      </View>

      <Pressable accessibilityRole="button" onPress={retry} className="h-16 items-center justify-center rounded-3xl bg-white active:opacity-80">
        <Text className="text-lg font-semibold text-[#020309]">{t.retry}</Text>
      </Pressable>

    </View>
  )
}