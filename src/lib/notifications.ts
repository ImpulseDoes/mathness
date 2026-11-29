import { Platform } from 'react-native'
import { getStrings } from '@/i18n/useStrings'
import { devBuildFeaturesEnabled } from './runtime'

type NotificationsModule = typeof import('expo-notifications')

const Notifications: NotificationsModule | null = devBuildFeaturesEnabled ? require('expo-notifications') : null

const DAILY_REMINDER_ID = 'daily-reminder'

export const DAILY_REMINDER_HOUR = 18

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

export async function enableDailyReminder(): Promise<boolean> {

  if (!Notifications || Platform.OS === 'web') return false

  if (!(await ensureNotificationPermissions())) return false

  await Notifications.scheduleNotificationAsync({

    identifier: DAILY_REMINDER_ID,
    content: getStrings().reminder,
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: DAILY_REMINDER_HOUR, minute: 0 },

  })

  return true

}

export async function disableDailyReminder() {

  if (Platform.OS === 'web') return

  await Notifications?.cancelScheduledNotificationAsync(DAILY_REMINDER_ID)

}

const FOCUS_END_ID = 'focus-end'

export async function scheduleFocusEnd(endsAt: number, minutes: number) {

  if (!Notifications || Platform.OS === 'web') return

  await Notifications.cancelScheduledNotificationAsync(FOCUS_END_ID)

  if (!(await ensureNotificationPermissions())) return

  const { sessions } = getStrings()

  await Notifications.scheduleNotificationAsync({

    identifier: FOCUS_END_ID,
    content: { title: sessions.doneTitle, body: sessions.doneBody(minutes) },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: endsAt },

  })

}

export async function cancelFocusEnd() {

  if (!Notifications || Platform.OS === 'web') return

  await Notifications.cancelScheduledNotificationAsync(FOCUS_END_ID)

}