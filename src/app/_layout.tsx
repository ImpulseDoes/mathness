import '../global.css'
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { ICON_FONT } from '@/components/fontIcon'
import { Intro } from '@/components/intro/intro'
import { DatabaseProvider } from '@/db/databaseProvider'
import { setupNotifications } from '@/lib/notifications'
import { AppThemeProvider, useAppTheme } from '@/theme/appTheme'

export { ErrorScreen as ErrorBoundary } from '@/components/errorScreen'

SplashScreen.preventAutoHideAsync()
setupNotifications()

const overlayOptions = {

  presentation: 'transparentModal',
  animation: 'none',
  contentStyle: { backgroundColor: 'transparent' },

} as const

function Navigator() {

  const { bg } = useAppTheme()

  return (

    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: bg } }}>
      <Stack.Screen name="onboarding" options={overlayOptions} />
      <Stack.Screen name="accounts" options={overlayOptions} />
      <Stack.Screen name="settings" options={overlayOptions} />
      <Stack.Screen name="scratchpad" options={overlayOptions} />
    </Stack>

  )

}

export default function RootLayout() {

  const [areIconsLoaded, iconsError] = useFonts({ [ICON_FONT]: require('../../assets/fonts/icons.ttf') })

  return (

    <GestureHandlerRootView style={{ flex: 1 }}>

      {(areIconsLoaded || iconsError) && (

        <DatabaseProvider>
          <AppThemeProvider>
            <Navigator />
          </AppThemeProvider>
        </DatabaseProvider>

      )}

      <Intro />

    </GestureHandlerRootView>
  )
}