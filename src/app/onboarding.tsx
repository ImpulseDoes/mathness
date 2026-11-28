import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { GrainyGradient } from '@/components/grainyGradient'
import { PressableScale } from '@/components/pressableScale'
import { accounts } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { enterFromBelow } from '@/lib/motion'
import { useSessionStore } from '@/stores/sessionStore'

type Status = 'idle' | 'saving' | 'error'

export default function OnboardingScreen() {

  const db = useDatabase()
  const insets = useSafeAreaInsets()
  const setActiveAccount = useSessionStore((state) => state.setActiveAccount)
  const [name, setName] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const trimmedName = name.trim()
  const isSaving = status === 'saving'
  const canSubmit = trimmedName.length > 0 && !isSaving

  async function createAccount() {

    if (!canSubmit) return

    setStatus('saving')

    try {

      const [account] = await db.insert(accounts).values({ name: trimmedName }).returning({ id: accounts.id })

      setActiveAccount(account.id)
      router.dismissTo('/')

    } catch {

      setStatus('error')

    }

  }

  return (

    <View className="flex-1 bg-black">
      <GrainyGradient />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View className="flex-1 px-7" style={{ paddingTop: insets.top + 64, paddingBottom: insets.bottom + 24 }}>
          <Animated.View entering={enterFromBelow(0)}>

            <Text accessibilityRole="header" className="text-[38px] font-bold leading-[48px] text-white">
              Cześć! <Text className="text-white/50">Jak masz na imię?</Text>
            </Text>

            <Text className="mt-4 text-base text-white/60">Konto zostanie zapisane tylko na tym urządzeniu.</Text>

          </Animated.View>

          <View className="flex-1" />

          <Animated.View entering={enterFromBelow(1)}>
            <View className="gap-3">

              <TextInput
                value={name}
                onChangeText={(value) => {

                  setName(value)

                  if (status === 'error') setStatus('idle')

                }}
                onSubmitEditing={createAccount}
                editable={!isSaving}
                placeholder="Twoje imię"
                placeholderTextColor="rgba(255, 255, 255, 0.45)"
                accessibilityLabel="Twoje imię"
                autoCapitalize="words"
                autoComplete="given-name"
                keyboardAppearance="dark"
                returnKeyType="done"
                maxLength={32}
                className={`rounded-3xl border bg-white/10 px-6 py-5 text-lg text-white ${status === 'error' ? 'border-red-400' : 'border-white/15'}`}
              />

              {status === 'error' && (

                <View accessibilityLiveRegion="polite" className="flex-row items-center gap-2 px-2">
                  <Ionicons name="alert-circle" size={18} color="#fca5a5" />
                  <Text className="text-sm text-red-300">Nie udało się zapisać konta. Spróbuj ponownie.</Text>
                </View>

              )}

              <PressableScale
                disabled={!canSubmit}
                onPress={createAccount}
                className={`h-16 flex-row items-center justify-center gap-3 rounded-3xl ${canSubmit || isSaving ? 'bg-white' : 'bg-white/25'}`}
              >
                {isSaving && <ActivityIndicator color="#172554" />}
                <Text className={`text-lg font-semibold ${canSubmit || isSaving ? 'text-blue-950' : 'text-white/60'}`}>
                  {isSaving ? 'Tworzę konto' : 'Zaczynamy'}
                </Text>
              </PressableScale>
            </View>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </View>
  )
}