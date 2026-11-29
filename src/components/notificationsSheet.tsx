import { Text, View } from 'react-native'
import { ErrorMessage } from '@/components/errorMessage'
import { Icon } from '@/components/icon'
import { PrimaryButton } from '@/components/primaryButton'
import { Sheet, SHEET_PADDING, SHEET_RADIUS } from '@/components/sheet/sheet'
import { useReminders } from '@/hooks/useReminders'
import { useStrings } from '@/i18n/useStrings'
import { DAILY_REMINDER_HOUR } from '@/lib/notifications'
import { useOverlayStore } from '@/stores/overlayStore'
import { useAppTheme } from '@/theme/appTheme'

function closeNotifications() {

  useOverlayStore.setState({ isNotificationsOpen: false })

}

export function NotificationsSheet() {

  const { home: t, settings } = useStrings()
  const { fg } = useAppTheme()
  const isOpen = useOverlayStore((state) => state.isNotificationsOpen)
  const reminders = useReminders()

  if (!isOpen) return null

  return (

    <Sheet label={t.notifications} onClose={closeNotifications}>
      <View className="items-center gap-5 bg-bg/40 px-5 py-7" style={{ borderRadius: SHEET_RADIUS - SHEET_PADDING }}>

        <View className="h-16 w-16 items-center justify-center rounded-full bg-fg/10">
          <Icon name="bell" size={28} color={fg} />
        </View>

        <View className="items-center gap-2">
          <Text accessibilityRole="header" className="text-center text-[22px] font-bold leading-8 text-fg">{t.notificationsEmpty}</Text>
          <Text className="text-center text-base leading-6 text-fg/80">
            {reminders.isEnabled ? t.notificationsOn(DAILY_REMINDER_HOUR) : t.notificationsOff(DAILY_REMINDER_HOUR)}
          </Text>
        </View>

        {!reminders.isEnabled && (

          <View className="w-full gap-3">
            <PrimaryButton label={t.enableReminders} isLoading={reminders.isSaving} onPress={() => reminders.setEnabled(true)} />
            {reminders.hasError && <ErrorMessage>{settings.remindersError}</ErrorMessage>}
          </View>

        )}

      </View>
    </Sheet>
  )
}