import { Redirect, router } from 'expo-router'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Avatar } from '@/components/avatar'
import { GrainyGradient } from '@/components/grainyGradient'
import { PressableScale } from '@/components/pressableScale'
import type { Account } from '@/db/schema'
import { useActiveAccount } from '@/hooks/useActiveAccount'
import { useIntroReveal } from '@/hooks/useIntroReveal'
import { useStrings } from '@/i18n/useStrings'
import { enterFromBelow } from '@/lib/motion'

export default function HomeScreen() {

  const { account, isLoading } = useActiveAccount()

  return (

    <View className="flex-1 bg-bg">
      <GrainyGradient />
      {account && <Header account={account} />}
      {!account && !isLoading && <Redirect href="/onboarding" />}
    </View>
  )
}

function Header({ account }: { account: Account }) {

  const t = useStrings()
  const insets = useSafeAreaInsets()
  const isRevealed = useIntroReveal()

  if (!isRevealed) return null

  return (

    <Animated.View entering={enterFromBelow(0)}>
      <View className="flex-row justify-end px-7" style={{ paddingTop: insets.top + 20 }}>
        <PressableScale accessibilityLabel={t.home.switchAccount(account.name)} onPress={() => router.push('/accounts')}>
          <Avatar avatar={account.avatar} orb={account.orb} photo={account.photo} animated />
        </PressableScale>
      </View>
    </Animated.View>
  )
}