import Ionicons from '@expo/vector-icons/Ionicons'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'
import { router } from 'expo-router'
import { ScrollView, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { Avatar } from '@/components/avatar'
import { GrainyGradient } from '@/components/grainyGradient'
import { PressableScale } from '@/components/pressableScale'
import { accounts } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { enterFromBelow } from '@/lib/motion'
import { useSessionStore } from '@/stores/sessionStore'

export default function AccountsScreen() {

  const db = useDatabase()
  const { data } = useLiveQuery(db.select().from(accounts).orderBy(accounts.createdAt))
  const activeAccountId = useSessionStore((state) => state.activeAccountId)
  const setActiveAccount = useSessionStore((state) => state.setActiveAccount)

  function selectAccount(id: number) {

    setActiveAccount(id)
    router.back()

  }

  return (

    <View className="flex-1 bg-black">
      <GrainyGradient />
      <ScrollView contentContainerClassName="px-6 pb-12 pt-8">
        <View className="flex-row items-start justify-between gap-4">

          <Text accessibilityRole="header" className="flex-1 text-[28px] font-bold leading-9 text-white">
            Konta <Text className="text-white/50">na tym urządzeniu</Text>
          </Text>

          <PressableScale
            accessibilityLabel="Zamknij"
            onPress={() => router.back()}
            className="h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10"
          >
            <Ionicons name="close" size={22} color="white" />
          </PressableScale>

        </View>

        <View className="mt-8 gap-3">

          {data.map((account, index) => {

            const isActive = account.id === activeAccountId

            return (

              <Animated.View key={account.id} entering={enterFromBelow(index)}>
                <PressableScale
                  selected={isActive}
                  accessibilityLabel={isActive ? `${account.name}, aktywne konto` : account.name}
                  onPress={() => selectAccount(account.id)}
                  className={`flex-row items-center gap-4 rounded-3xl border p-4 ${isActive ? 'border-white/40 bg-white/15' : 'border-white/10 bg-white/10'}`}
                >
                  <Avatar name={account.name} />
                  <Text className="flex-1 text-lg font-semibold text-white">{account.name}</Text>
                  {isActive && <Ionicons name="checkmark-circle" size={26} color="white" />}
                </PressableScale>
              </Animated.View>

            )

          })}

          <Animated.View entering={enterFromBelow(data.length)}>
            <PressableScale
              onPress={() => router.push('/onboarding')}
              className="flex-row items-center justify-center gap-2 rounded-3xl border border-dashed border-white/25 p-5"
            >
              <Ionicons name="add" size={22} color="white" />
              <Text className="text-lg font-semibold text-white">Dodaj konto</Text>
            </PressableScale>
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  )
}