import { requireOptionalNativeModule } from 'expo'
import { Platform } from 'react-native'

type AppIconModule = {

  getIcons: () => string[]
  getIcon: () => string | null
  setIcon: (id: string) => boolean

}

export const appIcon = Platform.OS === 'android' ? requireOptionalNativeModule<AppIconModule>('AppIcon') : null

export const appIconImages: Record<string, number> = {

  nightly: require('@/assets/appIcons/nightly/legacy.png'),
  ocean: require('@/assets/appIcons/ocean/legacy.png'),
  aurora: require('@/assets/appIcons/aurora/legacy.png'),
  violet: require('@/assets/appIcons/violet/legacy.png'),
  rose: require('@/assets/appIcons/rose/legacy.png'),
  sunset: require('@/assets/appIcons/sunset/legacy.png'),
  graphite: require('@/assets/appIcons/graphite/legacy.png'),
}