import '../global.css'
import { Lexend_300Light } from '@expo-google-fonts/lexend/300Light'
import { Lexend_400Regular } from '@expo-google-fonts/lexend/400Regular'
import { Lexend_600SemiBold } from '@expo-google-fonts/lexend/600SemiBold'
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
      <Stack.Screen name="note" options={overlayOptions} />
      <Stack.Screen name="scratchpad" options={overlayOptions} />
      <Stack.Screen name="scanner" options={overlayOptions} />
      <Stack.Screen name="profile" options={overlayOptions} />
    </Stack>

  )

}

export default function RootLayout() {

  const [areIconsLoaded, iconsError] = useFonts({ [ICON_FONT]: require('../../assets/fonts/icons.ttf'), Lexend_300Light, Lexend_400Regular, Lexend_600SemiBold })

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