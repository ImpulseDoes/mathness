import Ionicons from '@expo/vector-icons/Ionicons'
import { useLiveQuery } from 'drizzle-orm/expo-sqlite'
import { router } from 'expo-router'
import { ScrollView, Text, View } from 'react-native'
import { Avatar } from '@/components/avatar'
import { GrainyGradient } from '@/components/grainyGradient'
import { PressableScale } from '@/components/pressableScale'
import { accounts } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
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

      <ScrollView contentContainerClassName="px-6 pb-12 pt-10">

        <Text className="text-[28px] font-bold leading-9 text-white">
          Konta <Text className="text-white/50">na tym urządzeniu</Text>
        </Text>

        <View className="mt-8 gap-3">

          {data.map((account) => (

            <PressableScale
              key={account.id}
              onPress={() => selectAccount(account.id)}
              className="flex-row items-center gap-4 rounded-3xl border border-white/10 bg-white/10 p-4"
            >
              <Avatar name={account.name} />
              <Text className="flex-1 text-lg font-semibold text-white">{account.name}</Text>
              {account.id === activeAccountId && <Ionicons name="checkmark-circle" size={26} color="white" />}
            </PressableScale>

          ))}

          <PressableScale
            onPress={() => router.push('/onboarding')}
            className="flex-row items-center justify-center gap-2 rounded-3xl border border-dashed border-white/25 p-5"
          >
            <Ionicons name="add" size={22} color="white" />
            <Text className="text-lg font-semibold text-white">Dodaj konto</Text>
          </PressableScale>

        </View>

      </ScrollView>

    </View>

  )

}