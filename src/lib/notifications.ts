import { Platform } from 'react-native'
import { devBuildFeaturesEnabled } from './runtime'

type NotificationsModule = typeof import('expo-notifications')

const Notifications: NotificationsModule | null = devBuildFeaturesEnabled ? require('expo-notifications') : null

export function setupNotifications() {

  Notifications?.setNotificationHandler({

    handleNotification: async () => ({

      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,

    }),

  })

}

export async function ensureNotificationPermissions(): Promise<boolean> {

  if (!Notifications) return false

  if (Platform.OS === 'android') {

    await Notifications.setNotificationChannelAsync('default', {

      name: 'Default',
      importance: Notifications.AndroidImportance.DEFAULT,

    })

  }

  const current = await Notifications.getPermissionsAsync()

  if (current.granted) return true

  const requested = await Notifications.requestPermissionsAsync()

  return requested.granted

}