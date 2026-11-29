import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { Icon, type IconName } from '@/components/icon'
import { Toggle } from '@/components/toggle'
import { useAppTheme } from '@/theme/appTheme'

type SettingRowProps = {

  leading: ReactNode
  label: string
  hint: string
  value: boolean
  disabled?: boolean
  onChange: (value: boolean) => void

}

export function SettingIcon({ name }: { name: IconName }) {

  const { fg } = useAppTheme()

  return (

    <View className="h-12 w-12 items-center justify-center rounded-full bg-fg/10">
      <Icon name={name} size={24} color={fg} />
    </View>
  )
}

export function SettingRow({ leading, label, hint, value, disabled, onChange }: SettingRowProps) {

  return (

    <View className="flex-row items-center gap-4 rounded-3xl bg-bg/55 p-4">

      {leading}

      <View className="flex-1">
        <Text className="text-lg font-semibold text-fg">{label}</Text>
        <Text className="text-sm text-fg/80">{hint}</Text>
      </View>

      <Toggle value={value} disabled={disabled} accessibilityLabel={label} onChange={onChange} />
    </View>
  )
}