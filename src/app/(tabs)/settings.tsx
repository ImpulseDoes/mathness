import { View } from 'react-native'
import { Avatar } from '@/components/avatar'
import { GeneralSettings } from '@/components/settings/generalSettings'
import { SettingRow } from '@/components/settings/settingRow'
import { TabScreen } from '@/components/tabScreen'
import { useActiveAccount } from '@/hooks/useActiveAccount'
import { useStrings } from '@/i18n/useStrings'
import { useSettingsStore } from '@/stores/settingsStore'

export default function SettingsScreen() {

  const { settings: t, tabs } = useStrings()
  const { account } = useActiveAccount()
  const avatarAnimationEnabled = useSettingsStore((state) => state.avatarAnimationEnabled)
  const setAvatarAnimationEnabled = useSettingsStore((state) => state.setAvatarAnimationEnabled)

  return (

    <TabScreen title={tabs.settings}>
      {account && (

        <View className="-mx-3 gap-3 pt-6">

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
    </TabScreen>
  )
}