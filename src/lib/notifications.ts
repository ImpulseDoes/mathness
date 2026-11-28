import {

  AndroidImportance,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
  setNotificationHandler,

} from 'expo-notifications'
import { Platform } from 'react-native'

setNotificationHandler({

  handleNotification: async () => ({

    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,

  }),

})

export async function ensureNotificationPermissions(): Promise<boolean> {

  if (Platform.OS === 'android') {

    await setNotificationChannelAsync('default', {

      name: 'Default',
      importance: AndroidImportance.DEFAULT,

    })

  }

  const current = await getPermissionsAsync()

  if (current.granted) return true

  const requested = await requestPermissionsAsync()

  return requested.granted

}