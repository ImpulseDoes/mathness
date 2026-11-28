import Ionicons from '@expo/vector-icons/Ionicons'
import { Redirect, router } from 'expo-router'
import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Avatar } from '@/components/avatar'
import { GrainyGradient } from '@/components/grainyGradient'
import { PressableScale } from '@/components/pressableScale'
import type { Account } from '@/db/schema'
import { useActiveAccount } from '@/hooks/useActiveAccount'
import { useIntroReveal } from '@/hooks/useIntroReveal'
import { useStrings } from '@/i18n/useStrings'
import { formatShortDate, formatToday, partOfDay } from '@/lib/date'
import { enterFromBelow } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'

export default function WelcomeScreen() {

  const { account, isLoading } = useActiveAccount()

  if (isLoading) return <GrainyGradient />

  if (!account) return <Redirect href="/onboarding" />

  return <Welcome account={account} />

}

function Welcome({ account }: { account: Account }) {

  const t = useStrings()
  const insets = useSafeAreaInsets()
  const isRevealed = useIntroReveal()
  const { fg } = useAppTheme()
  const { weekday, day } = formatToday(t.locale)

  return (

    <View className="flex-1 bg-bg">
      <GrainyGradient />
      {isRevealed && (

        <View className="flex-1 px-7" style={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom + 28 }}>

          <Animated.View entering={enterFromBelow(0)}>
            <View className="flex-row items-center justify-between">

              <Text accessibilityRole="header" className="text-[26px] font-bold text-fg">
                {weekday}, <Text className="text-fg/60">{day}</Text>
              </Text>

              <PressableScale accessibilityLabel={t.home.switchAccount(account.name)} onPress={() => router.push('/accounts')}>
                <Avatar avatar={account.avatar} orb={account.orb} photo={account.photo} animated />
              </PressableScale>

            </View>
          </Animated.View>

          <Animated.View entering={enterFromBelow(1)}>

            <Text className="mt-16 text-[38px] font-bold leading-[48px] text-fg/60">

              <Text className="text-fg">{t.home.greeting[partOfDay()]},</Text> {account.name}! {t.home.timeFor}{' '}
              <Ionicons name="calculator-outline" size={32} color={fg} importantForAccessibility="no" accessibilityElementsHidden />{' '}
              <Text className="text-fg">{t.home.training}</Text>. {t.home.ready}{' '}
              <Ionicons name="rocket-outline" size={32} color={fg} importantForAccessibility="no" accessibilityElementsHidden />

            </Text>

          </Animated.View>

          <View className="flex-1" />

          <Animated.View entering={enterFromBelow(2)}>
            <View className="flex-row gap-6">

              <Text className="text-sm text-fg/70">
                {t.home.account} <Text className="text-fg">{t.home.offline}</Text>
              </Text>

              <Text className="text-sm text-fg/70">
                {t.home.since} <Text className="text-fg">{formatShortDate(t.locale, account.createdAt)}</Text>
              </Text>

            </View>
          </Animated.View>
        </View>
      )}
    </View>
  )
}