import { NavigationBar } from 'expo-navigation-bar'
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { colorScheme as nativewindColorScheme, useColorScheme, vars } from 'nativewind'
import { createContext, use, useDeferredValue, useEffect, type ReactNode } from 'react'
import { Platform, View } from 'react-native'
import { useActiveAccount } from '@/hooks/useActiveAccount'
import { useIntroStore } from '@/stores/introStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useThemePreviewStore } from '@/stores/themePreviewStore'
import { getPalette, type Palette } from './palettes'

function hexToRgb(hex: string) {

  const value = parseInt(hex.slice(1), 16)

  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]

}

export type Scheme = 'dark' | 'light'

export function getScheme(palette: Palette, scheme: Scheme) {

  return { fg: hexToRgb(palette.ink[scheme]), bg: hexToRgb(palette[scheme].stops[0]) }

}

type AppTheme = {

  palette: Palette
  isDark: boolean
  fg: string
  fgMuted: string
  bg: string

}

const AppThemeContext = createContext<AppTheme | null>(null)

const isServerRender = Platform.OS === 'web' && typeof window === 'undefined'

if (!isServerRender) nativewindColorScheme.set(useSettingsStore.getState().colorScheme)

export function AppThemeProvider({ children }: { children: ReactNode }) {

  const preference = useSettingsStore((state) => state.colorScheme)
  const previewPaletteId = useThemePreviewStore((state) => state.paletteId)
  const { colorScheme } = useColorScheme()
  const { account } = useActiveAccount()
  const introPhase = useIntroStore((state) => state.phase)
  const isIntroCovering = introPhase === 'loading' || introPhase === 'ready'

  useEffect(() => {

    nativewindColorScheme.set(preference)

  }, [preference])

  const latestIsDark = colorScheme !== 'light'
  const latestPalette = getPalette(previewPaletteId ?? account?.palette)
  const deferredIsDark = useDeferredValue(latestIsDark)
  const deferredPalette = useDeferredValue(latestPalette)
  const isDark = introPhase === 'done' ? deferredIsDark : latestIsDark
  const palette = introPhase === 'done' ? deferredPalette : latestPalette
  const scheme = getScheme(palette, isDark ? 'dark' : 'light')

  const theme: AppTheme = {

    palette,
    isDark,
    fg: `rgb(${scheme.fg.join(', ')})`,
    fgMuted: `rgba(${scheme.fg.join(', ')}, 0.7)`,
    bg: `rgb(${scheme.bg.join(', ')})`,

  }

  const navigationTheme = isDark ? DarkTheme : DefaultTheme

  return (

    <AppThemeContext value={theme}>
      <View
        style={[

          { flex: 1, backgroundColor: theme.bg },
          vars({ '--fg': scheme.fg.join(' '), '--bg': scheme.bg.join(' '), '--accent': hexToRgb(palette.accent).join(' ') }),

        ]}
      >
        <ThemeProvider value={{ ...navigationTheme, colors: { ...navigationTheme.colors, background: theme.bg } }}>
          <StatusBar style={isDark || isIntroCovering ? 'light' : 'dark'} />
          <NavigationBar hidden style={isDark ? 'light' : 'dark'} />
          {children}
        </ThemeProvider>
      </View>
    </AppThemeContext>

  )

}

export function useAppTheme() {

  const theme = use(AppThemeContext)

  if (!theme) throw new Error('useAppTheme must be used inside AppThemeProvider')

  return theme

}