import { Text, View } from 'react-native'
import { Avatar } from '@/components/avatar'
import { Icon, type IconName } from '@/components/icon'
import { useStrings } from '@/i18n/useStrings'
import type { SharedProfile } from '@/lib/profileLink'
import { useAppTheme } from '@/theme/appTheme'

function Stat({ icon, value, label }: { icon: IconName, value: number, label: string }) {

  const { fg } = useAppTheme()

  return (

    <View accessible accessibilityLabel={`${label}: ${value}`} className="flex-1 items-center gap-2">
      <View className="h-12 w-12 items-center justify-center rounded-full bg-fg/10">
        <Icon name={icon} size={22} color={fg} />
      </View>
      <Text className="text-xl font-bold text-fg">{value}</Text>
      <Text className="text-sm text-fg/75">{label}</Text>
    </View>
  )
}

export function ProfileDetails({ profile }: { profile: SharedProfile }) {

  const t = useStrings()
  const [year, month] = profile.joined.split('-').map(Number)

  return (

    <View className="gap-6 p-6">

      <View accessible className="items-center gap-4">

        <Avatar avatar={profile.avatar} orb={profile.orb} size={80} animated />

        <View className="items-center gap-1">
          <Text className="text-center text-2xl font-bold text-fg">{profile.name}</Text>
          <Text className="text-sm text-fg/75">{t.scanner.memberSince(`${t.calendar.monthsInDate[month - 1]} ${year}`)}</Text>
        </View>

      </View>

      <View className="flex-row">
        <Stat icon="flame" value={profile.streak} label={t.scanner.currentStreak} />
        <Stat icon="trophy" value={profile.best} label={t.scanner.bestStreak} />
      </View>

    </View>
  )
}

export function ProfileCard({ profile }: { profile: SharedProfile }) {

  return (

    <View className="rounded-3xl border border-fg/10 bg-bg/55">
      <ProfileDetails profile={profile} />
    </View>
  )
}