import { ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Avatar } from '@/components/avatar'
import { IconButton } from '@/components/iconButton'
import { SlideScreen } from '@/components/overlay/slideScreen'
import { AppearanceSettings } from '@/components/settings/appearanceSettings'
import { AppInfo } from '@/components/settings/appInfo'
import { GeneralSettings } from '@/components/settings/generalSettings'
import { SettingRow } from '@/components/settings/settingRow'
import { useActiveAccount } from '@/hooks/useActiveAccount'
import { useOverlay } from '@/hooks/useOverlay'
import { useStrings } from '@/i18n/useStrings'
import { useSettingsStore } from '@/stores/settingsStore'

export default function SettingsScreen() {

  const { settings: t, common } = useStrings()
  const insets = useSafeAreaInsets()
  const { account } = useActiveAccount()
  const avatarAnimationEnabled = useSettingsStore((state) => state.avatarAnimationEnabled)
  const setAvatarAnimationEnabled = useSettingsStore((state) => state.setAvatarAnimationEnabled)
  const overlay = useOverlay({ fallback: '/' })

  return (

    <SlideScreen overlay={overlay}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 48 }}>
        <View className="flex-row items-start justify-between gap-4">

          <Text accessibilityRole="header" className="flex-1 text-[28px] font-bold leading-9 text-fg">{t.title}</Text>

          <IconButton icon="close" label={common.close} onPress={() => overlay.close()} />

        </View>

        {account && (

          <View className="mt-8 gap-3">

            <AppearanceSettings account={account} />

            <SettingRow
              leading={<Avatar avatar={account.avatar} orb={account.orb} photo={account.photo} animated />}
              label={t.avatarAnimation}
              hint={t.avatarAnimationHint}
              value={avatarAnimationEnabled}
              onChange={setAvatarAnimationEnabled}
            />

            <GeneralSettings />

          </View>

        )}

        <AppInfo />
      </ScrollView>
    </SlideScreen>
  )
}