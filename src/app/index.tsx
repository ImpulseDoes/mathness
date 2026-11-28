import Ionicons from '@expo/vector-icons/Ionicons'
import { eq } from 'drizzle-orm'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'
import { Redirect, router } from 'expo-router'
import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Avatar } from '@/components/avatar'
import { GrainyGradient } from '@/components/grainyGradient'
import { PressableScale } from '@/components/pressableScale'
import { accounts } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { formatShortDate, formatToday, greetingFor } from '@/lib/date'
import { enterFromBelow } from '@/lib/motion'
import { useSessionStore } from '@/stores/sessionStore'

export default function WelcomeScreen() {

  const db = useDatabase()
  const insets = useSafeAreaInsets()
  const activeAccountId = useSessionStore((state) => state.activeAccountId)
  const { data, updatedAt } = useLiveQuery(

    db.select().from(accounts).where(eq(accounts.id, activeAccountId ?? -1)),
    [activeAccountId],

  )

  if (!updatedAt) return <GrainyGradient />

  const account = data[0]

  if (!account) return <Redirect href="/onboarding" />

  const { weekday, day } = formatToday()

  return (

    <View className="flex-1 bg-black">
      <GrainyGradient />
      <View className="flex-1 px-7" style={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom + 28 }}>

        <Animated.View entering={enterFromBelow(0)}>
          <View className="flex-row items-center justify-between">

            <Text accessibilityRole="header" className="text-[26px] font-bold text-white">
              {weekday}, <Text className="text-white/50">{day}</Text>
            </Text>

            <PressableScale accessibilityLabel={`Konto ${account.name}, zmień konto`} onPress={() => router.push('/accounts')}>
              <Avatar name={account.name} />
            </PressableScale>

          </View>
        </Animated.View>

        <Animated.View entering={enterFromBelow(1)}>

          <Text className="mt-16 text-[38px] font-bold leading-[48px] text-white/50">

            <Text className="text-white">{greetingFor()},</Text> {account.name}! Czas na{' '}
            <Ionicons name="calculator-outline" size={32} color="white" importantForAccessibility="no" accessibilityElementsHidden />{' '}
            <Text className="text-white">trening z matmy</Text>. Zaczynamy?{' '}
            <Ionicons name="rocket-outline" size={32} color="white" importantForAccessibility="no" accessibilityElementsHidden />

          </Text>

        </Animated.View>

        <View className="flex-1" />

        <Animated.View entering={enterFromBelow(2)}>
          <View className="flex-row gap-6">

            <Text className="text-sm text-white/60">
              Konto: <Text className="text-white">offline</Text>
            </Text>

            <Text className="text-sm text-white/60">
              Od: <Text className="text-white">{formatShortDate(account.createdAt)}</Text>
            </Text>

          </View>
        </Animated.View>
      </View>
    </View>

  )

}