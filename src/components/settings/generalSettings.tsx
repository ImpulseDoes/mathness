import { useState } from 'react'
import { ErrorMessage } from '@/components/errorMessage'
import { useStrings } from '@/i18n/useStrings'
import { DAILY_REMINDER_HOUR, disableDailyReminder, enableDailyReminder } from '@/lib/notifications'
import { useSettingsStore } from '@/stores/settingsStore'
import { SettingIcon, SettingRow } from './settingRow'

export function GeneralSettings() {

  const t = useStrings().settings
  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled)
  const remindersEnabled = useSettingsStore((state) => state.remindersEnabled)
  const setHapticsEnabled = useSettingsStore((state) => state.setHapticsEnabled)
  const setRemindersEnabled = useSettingsStore((state) => state.setRemindersEnabled)
  const [reminderStatus, setReminderStatus] = useState<'idle' | 'saving' | 'error'>('idle')

  async function toggleReminders(enabled: boolean) {

    setReminderStatus('saving')

    try {

      const succeeded = enabled ? await enableDailyReminder() : await disableDailyReminder().then(() => true)

      if (succeeded) setRemindersEnabled(enabled)

      setReminderStatus(succeeded ? 'idle' : 'error')

    } catch {

      setReminderStatus('error')

    }

  }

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
        value={remindersEnabled}
        disabled={reminderStatus === 'saving'}
        onChange={toggleReminders}
      />

      {reminderStatus === 'error' && <ErrorMessage>{t.remindersError}</ErrorMessage>}
    </>
  )
}