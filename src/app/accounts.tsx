import { useLiveQuery } from 'drizzle-orm/expo-sqlite'
import { router } from 'expo-router'
import { ScrollView, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Avatar } from '@/components/avatar'
import { Icon } from '@/components/icon'
import { IconButton } from '@/components/iconButton'
import { SlideScreen } from '@/components/overlay/slideScreen'
import { PressableScale } from '@/components/pressableScale'
import { accounts } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { useOverlay } from '@/hooks/useOverlay'
import { useStrings } from '@/i18n/useStrings'
import { enterFromBelow } from '@/lib/motion'
import { useSessionStore } from '@/stores/sessionStore'
import { useAppTheme } from '@/theme/appTheme'

export default function AccountsScreen() {

  const t = useStrings()
  const db = useDatabase()
  const insets = useSafeAreaInsets()
  const { fg } = useAppTheme()
  const { data, error } = useLiveQuery(db.select().from(accounts).orderBy(accounts.createdAt))
  const activeAccountId = useSessionStore((state) => state.activeAccountId)
  const setActiveAccount = useSessionStore((state) => state.setActiveAccount)
  const overlay = useOverlay({ fallback: '/' })

  if (error) throw error

  function selectAccount(id: number) {

    overlay.close({ onClosed: () => setActiveAccount(id) })

  }

  return (

    <SlideScreen overlay={overlay}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 48 }}>
        <View className="flex-row items-start justify-between gap-4">

          <Text accessibilityRole="header" className="flex-1 text-[28px] font-bold leading-9 text-fg">
            {t.accounts.title} <Text className="text-fg/75">{t.accounts.subtitle}</Text>
          </Text>

          <IconButton icon="close" label={t.common.close} onPress={() => overlay.close()} />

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
                  className={`flex-row items-center gap-4 rounded-3xl border p-4 ${isActive ? 'border-fg/60 bg-bg/55' : 'border-fg/10 bg-bg/55'}`}
                >
                  <Avatar avatar={account.avatar} orb={account.orb} photo={account.photo} />
                  <Text className="flex-1 text-lg font-semibold text-fg">{account.name}</Text>
                  {isActive && <Icon name="check" size={26} color={fg} />}
                </PressableScale>
              </Animated.View>

            )

          })}

          <Animated.View entering={enterFromBelow(data.length)}>
            <PressableScale
              onPress={() => router.push('/onboarding')}
              className="flex-row items-center justify-center gap-2 rounded-3xl border border-dashed border-fg/40 bg-bg/55 p-5"
            >
              <Icon name="add" size={22} color={fg} />
              <Text className="text-lg font-semibold text-fg">{t.accounts.add}</Text>
            </PressableScale>
          </Animated.View>
        </View>
      </ScrollView>
    </SlideScreen>
  )
}