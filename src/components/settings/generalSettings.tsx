import { ErrorMessage } from '@/components/errorMessage'
import { useReminders } from '@/hooks/useReminders'
import { useStrings } from '@/i18n/useStrings'
import { DAILY_REMINDER_HOUR } from '@/lib/notifications'
import { useSettingsStore } from '@/stores/settingsStore'
import { AppIconPicker } from './appIconPicker'
import { SettingIcon, SettingRow } from './settingRow'

export function GeneralSettings() {

  const t = useStrings().settings
  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled)
  const setHapticsEnabled = useSettingsStore((state) => state.setHapticsEnabled)
  const reminders = useReminders()

  return (

    <>
      <SettingRow
        leading={<SettingIcon name="vibrate" />}
        label={t.haptics}
        hint={t.hapticsHint}
        value={hapticsEnabled}
        onChange={setHapticsEnabled}
      />

      <SettingRow
        leading={<SettingIcon name="bell" />}
        label={t.reminders}
        hint={t.remindersHint(DAILY_REMINDER_HOUR)}
        value={reminders.isEnabled}
        disabled={reminders.isSaving}
        onChange={reminders.setEnabled}
      />

      {reminders.hasError && <ErrorMessage>{t.remindersError}</ErrorMessage>}

      <AppIconPicker />
    </>
  )
}