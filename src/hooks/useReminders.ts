import { useState } from 'react'
import { disableDailyReminder, enableDailyReminder } from '@/lib/notifications'
import { useSettingsStore } from '@/stores/settingsStore'

async function changeReminders(enabled: boolean) {

  if (enabled) return enableDailyReminder()

  await disableDailyReminder()

  return true

}

export function useReminders() {

  const isEnabled = useSettingsStore((state) => state.remindersEnabled)
  const setRemindersEnabled = useSettingsStore((state) => state.setRemindersEnabled)
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle')

  async function setEnabled(enabled: boolean) {

    setStatus('saving')

    const succeeded = await changeReminders(enabled).catch(() => false)

    if (succeeded) setRemindersEnabled(enabled)

    setStatus(succeeded ? 'idle' : 'error')

  }

  return { isEnabled, isSaving: status === 'saving', hasError: status === 'error', setEnabled }

}