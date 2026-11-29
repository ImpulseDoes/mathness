import { useState } from 'react'
import { disableDailyReminder, enableDailyReminder } from '@/lib/notifications'
import { useSettingsStore } from '@/stores/settingsStore'

export function useReminders() {

  const isEnabled = useSettingsStore((state) => state.remindersEnabled)
  const setRemindersEnabled = useSettingsStore((state) => state.setRemindersEnabled)
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle')

  async function setEnabled(enabled: boolean) {

    setStatus('saving')

    try {

      const succeeded = enabled ? await enableDailyReminder() : await disableDailyReminder().then(() => true)

      if (succeeded) setRemindersEnabled(enabled)

      setStatus(succeeded ? 'idle' : 'error')

    } catch {

      setStatus('error')

    }

  }

  return { isEnabled, isSaving: status === 'saving', hasError: status === 'error', setEnabled }

}