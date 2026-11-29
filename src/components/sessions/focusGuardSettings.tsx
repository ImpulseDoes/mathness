import { Text, View } from 'react-native'
import { SettingIcon, SettingRow } from '@/components/settings/settingRow'
import { useStrings } from '@/i18n/useStrings'
import { focusGuard, useFocusGuardStatus } from '@/lib/focusGuard'
import { useFocusStore } from '@/stores/focusStore'

export function FocusGuardSettings({ isLocked }: { isLocked: boolean }) {

  const t = useStrings().sessions
  const status = useFocusGuardStatus()
  const isDndEnabled = useFocusStore((state) => state.isDndEnabled)
  const isBlockingEnabled = useFocusStore((state) => state.isBlockingEnabled)
  const setDndEnabled = useFocusStore((state) => state.setDndEnabled)
  const setBlockingEnabled = useFocusStore((state) => state.setBlockingEnabled)

  if (!focusGuard || !status) return null

  function changeDnd(value: boolean) {

    setDndEnabled(value)

    if (value && !status?.hasDndAccess) focusGuard?.openDndSettings()

  }

  function changeBlocking(value: boolean) {

    setBlockingEnabled(value)

    if (value && !status?.isBlockerEnabled) focusGuard?.openBlockerSettings()

  }

  return (

    <View className="mt-10 gap-3">
      <Text accessibilityRole="header" className="text-xl font-semibold text-fg">{t.guardTitle}</Text>

      <SettingRow
        leading={<SettingIcon name="bellNotched" />}
        label={t.dnd}
        hint={isDndEnabled && !status.hasDndAccess ? t.needsAccess : t.dndHint}
        value={isDndEnabled && status.hasDndAccess}
        disabled={isLocked}
        onChange={changeDnd}
      />

      <SettingRow
        leading={<SettingIcon name="alert" />}
        label={t.blocking}
        hint={isBlockingEnabled && !status.isBlockerEnabled ? t.needsAccess : t.blockingHint}
        value={isBlockingEnabled && status.isBlockerEnabled}
        disabled={isLocked}
        onChange={changeBlocking}
      />
    </View>
  )
}