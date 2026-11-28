import '../global.css'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { Intro } from '@/components/intro/intro'
import { DatabaseProvider } from '@/db/databaseProvider'
import { setupNotifications } from '@/lib/notifications'
import { AppThemeProvider, useAppTheme } from '@/theme/appTheme'

SplashScreen.preventAutoHideAsync()
setupNotifications()

function Navigator() {

  const { bg } = useAppTheme()

  return (

    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: bg } }}>
      <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
      <Stack.Screen name="accounts" options={{ presentation: 'modal' }} />
      <Stack.Screen name="challenge" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="scratchpad" options={{ animation: 'slide_from_bottom' }} />
    </Stack>

  )

}

export default function RootLayout() {

  return (

    <GestureHandlerRootView style={{ flex: 1 }}>

      <DatabaseProvider>
        <AppThemeProvider>
          <Navigator />
        </AppThemeProvider>
      </DatabaseProvider>

      <Intro />

    </GestureHandlerRootView>
  )
}