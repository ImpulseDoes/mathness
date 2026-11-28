import '../global.css'
import { DarkTheme, Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { DatabaseProvider } from '@/db/databaseProvider'
import { setupNotifications } from '@/lib/notifications'

SplashScreen.preventAutoHideAsync()
setupNotifications()

export default function RootLayout() {

  return (

    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={DarkTheme}>

        <StatusBar style="light" />

        <DatabaseProvider>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#020309' } }}>
            <Stack.Screen name="accounts" options={{ presentation: 'modal' }} />
          </Stack>
        </DatabaseProvider>

      </ThemeProvider>
    </GestureHandlerRootView>

  )

}