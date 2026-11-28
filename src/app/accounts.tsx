import Ionicons from '@expo/vector-icons/Ionicons'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'
import { router } from 'expo-router'
import { Platform, ScrollView, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Avatar } from '@/components/avatar'
import { GrainyGradient } from '@/components/grainyGradient'
import { PressableScale } from '@/components/pressableScale'
import { accounts } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { useStrings } from '@/i18n/useStrings'
import { enterFromBelow } from '@/lib/motion'
import { useSessionStore } from '@/stores/sessionStore'
import { useAppTheme } from '@/theme/appTheme'

export default function AccountsScreen() {

  const t = useStrings()
  const db = useDatabase()
  const insets = useSafeAreaInsets()
  const paddingTop = Platform.OS === 'ios' ? 32 : insets.top + 20
  const { fg } = useAppTheme()
  const { data } = useLiveQuery(db.select().from(accounts).orderBy(accounts.createdAt))
  const activeAccountId = useSessionStore((state) => state.activeAccountId)
  const setActiveAccount = useSessionStore((state) => state.setActiveAccount)

  function selectAccount(id: number) {

    setActiveAccount(id)
    router.back()

  }

  return (

    <View className="flex-1 bg-bg">
      <GrainyGradient />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop, paddingBottom: insets.bottom + 48 }}>
        <View className="flex-row items-start justify-between gap-4">

          <Text accessibilityRole="header" className="flex-1 text-[28px] font-bold leading-9 text-fg">
            {t.accounts.title} <Text className="text-fg/60">{t.accounts.subtitle}</Text>
          </Text>

          <PressableScale
            accessibilityLabel={t.common.close}
            onPress={() => router.back()}
            className="h-12 w-12 items-center justify-center rounded-full border border-fg/15 bg-fg/10"
          >
            <Ionicons name="close" size={22} color={fg} />
          </PressableScale>

        </View>

        <View className="mt-8 gap-3">

          {data.map((account, index) => {

            const isActive = account.id === activeAccountId

            return (

              <Animated.View key={account.id} entering={enterFromBelow(index)}>
                <PressableScale
                  selected={isActive}
                  accessibilityLabel={isActive ? t.accounts.active(account.name) : account.name}
                  onPress={() => selectAccount(account.id)}
                  className={`flex-row items-center gap-4 rounded-3xl border p-4 ${isActive ? 'border-fg/40 bg-fg/15' : 'border-fg/10 bg-fg/10'}`}
                >
                  <Avatar avatar={account.avatar} orb={account.orb} photo={account.photo} />
                  <Text className="flex-1 text-lg font-semibold text-fg">{account.name}</Text>
                  {isActive && <Ionicons name="checkmark-circle" size={26} color={fg} />}
                </PressableScale>
              </Animated.View>

            )

          })}

          <Animated.View entering={enterFromBelow(data.length)}>
            <PressableScale
              onPress={() => router.push('/onboarding')}
              className="flex-row items-center justify-center gap-2 rounded-3xl border border-dashed border-fg/25 p-5"
            >
              <Ionicons name="add" size={22} color={fg} />
              <Text className="text-lg font-semibold text-fg">{t.accounts.add}</Text>
            </PressableScale>
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  )
}