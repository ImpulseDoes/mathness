import '../global.css'
import '@/lib/notifications'

import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator'
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { Text, useColorScheme, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import migrations from '../../drizzle/migrations'
import { db } from '@/db/client'

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {

  const colorScheme = useColorScheme()
  const { success, error } = useMigrations(db, migrations)

  useEffect(() => {

    if (success || error) SplashScreen.hideAsync()

  }, [success, error])

  if (error) {

    return (

      <View className="flex-1 items-center justify-center p-6">
        <Text className="text-center text-red-500">Database migration failed: {error.message}</Text>
      </View>

    )

  }

  if (!success) return null

  return (

    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }} />
      </ThemeProvider>
    </GestureHandlerRootView>

  )

}