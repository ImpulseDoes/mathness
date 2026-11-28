import { router } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { GrainyGradient } from '@/components/grainyGradient'
import { PressableScale } from '@/components/pressableScale'
import { accounts } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { useSessionStore } from '@/stores/sessionStore'

export default function OnboardingScreen() {

  const db = useDatabase()

  const insets = useSafeAreaInsets()
  const setActiveAccount = useSessionStore((state) => state.setActiveAccount)
  const [name, setName] = useState('')

  const trimmedName = name.trim()

  async function createAccount() {

    if (!trimmedName) return

    const [account] = await db.insert(accounts).values({ name: trimmedName }).returning({ id: accounts.id })

    setActiveAccount(account.id)
    router.dismissTo('/')

  }

  return (

    <View className="flex-1 bg-black">

      <GrainyGradient />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View className="flex-1 px-7" style={{ paddingTop: insets.top + 64, paddingBottom: insets.bottom + 24 }}>

          <Animated.View entering={FadeInDown.duration(600)}>

            <Text className="text-[38px] font-bold leading-[48px] text-white">
              Cześć! <Text className="text-white/50">Jak masz na imię?</Text>
            </Text>

            <Text className="mt-4 text-base text-white/50">Konto zostanie zapisane tylko na tym urządzeniu.</Text>

          </Animated.View>

          <View className="flex-1" />

          <Animated.View entering={FadeInDown.delay(150).duration(600)}>
            <View className="gap-3">

              <TextInput
                value={name}
                onChangeText={setName}
                onSubmitEditing={createAccount}
                placeholder="Twoje imię"
                placeholderTextColor="rgba(255, 255, 255, 0.4)"
                autoCapitalize="words"
                autoComplete="given-name"
                keyboardAppearance="dark"
                returnKeyType="done"
                maxLength={32}
                className="rounded-3xl border border-white/15 bg-white/10 px-6 py-5 text-lg text-white"
              />

              <PressableScale
                disabled={!trimmedName}
                onPress={createAccount}
                className={`items-center rounded-3xl py-5 ${trimmedName ? 'bg-white' : 'bg-white/25'}`}
              >
                <Text className="text-lg font-semibold text-blue-950">Zaczynamy</Text>
              </PressableScale>

            </View>
          </Animated.View>

        </View>
      </KeyboardAvoidingView>

    </View>

  )

}