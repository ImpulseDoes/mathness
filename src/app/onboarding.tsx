import Ionicons from '@expo/vector-icons/Ionicons'
import { router, useCanGoBack } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, BackHandler, Keyboard, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native'
import Animated, { FadeInLeft, FadeInRight, FadeOut } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { GrainyGradient } from '@/components/grainyGradient'
import { LanguageStep } from '@/components/onboarding/languageStep'
import { AvatarStep, ErrorMessage, NameStep, SettingsStep } from '@/components/onboarding/steps'
import { ThemeStep } from '@/components/onboarding/themeStep'
import { PressableScale } from '@/components/pressableScale'
import { accounts } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { useIntroReveal } from '@/hooks/useIntroReveal'
import { useStrings } from '@/i18n/useStrings'
import { enterFromBelow } from '@/lib/motion'
import { deletePhoto, savePhoto } from '@/lib/photos'
import { useSessionStore } from '@/stores/sessionStore'
import { useThemePreviewStore } from '@/stores/themePreviewStore'
import { useAppTheme } from '@/theme/appTheme'
import { avatars } from '@/theme/avatars'
import { orbs } from '@/theme/orbs'

const STEP_COUNT = 5
const NAME_STEP = 1
const LAST_STEP = STEP_COUNT - 1

type Status = 'idle' | 'saving' | 'error'

export default function OnboardingScreen() {

  const t = useStrings()
  const db = useDatabase()
  const insets = useSafeAreaInsets()
  const isRevealed = useIntroReveal()
  const { fg, bg, palette } = useAppTheme()
  const setActiveAccount = useSessionStore((state) => state.setActiveAccount)
  const setPreviewPaletteId = useThemePreviewStore((state) => state.setPaletteId)
  const [{ step, direction }, setPosition] = useState({ step: 0, direction: 0 })
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(avatars[0].id)
  const [orb, setOrb] = useState(orbs[0].id)
  const [photo, setPhoto] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const trimmedName = name.trim()
  const isSaving = status === 'saving'
  const canContinue = (step < NAME_STEP || trimmedName.length > 0) && !isSaving
  const canLeave = useCanGoBack()
  const canGoBack = step > 0 || canLeave

  useEffect(() => () => setPreviewPaletteId(null), [setPreviewPaletteId])

  useEffect(() => {

    if (step === 0) return

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {

      setPosition({ step: step - 1, direction: -1 })

      return true

    })

    return () => subscription.remove()

  }, [step])

  function goBack() {

    if (step === 0) router.back()
    else setPosition({ step: step - 1, direction: -1 })

  }

  async function createAccount() {

    setStatus('saving')

    let savedPhoto: string | null = null

    try {

      savedPhoto = photo && (await savePhoto(photo))

      const [account] = await db
        .insert(accounts)
        .values({ name: trimmedName, avatar, orb, photo: savedPhoto, palette: palette.id })
        .returning({ id: accounts.id })

      setActiveAccount(account.id)
      router.dismissTo('/')

    } catch {

      if (savedPhoto) deletePhoto(savedPhoto)

      setStatus('error')

    }

  }

  function goForward() {

    if (!canContinue) return

    Keyboard.dismiss()

    if (step === LAST_STEP) createAccount()
    else setPosition({ step: step + 1, direction: 1 })

  }

  const stepEntering = direction === 0 ? enterFromBelow(0) : (direction > 0 ? FadeInRight : FadeInLeft).duration(280)
  const isButtonActive = canContinue || isSaving

  return (

    <View className="flex-1 bg-bg">
      <GrainyGradient />
      {isRevealed && (

        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <View className="flex-1" style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}>

            <View className="h-12 flex-row items-center gap-4 px-7">

              {canGoBack && (

                <PressableScale
                  disabled={isSaving}
                  accessibilityLabel={step === 0 ? t.common.close : t.common.back}
                  onPress={goBack}
                  className="h-12 w-12 items-center justify-center rounded-full border border-fg/15 bg-fg/10"
                >
                  <Ionicons name={step === 0 ? 'close' : 'arrow-back'} size={22} color={fg} />
                </PressableScale>

              )}

              <View
                accessibilityRole="progressbar"
                accessibilityLabel={t.onboarding.progress(step + 1, STEP_COUNT)}
                className="flex-1 flex-row gap-1.5"
              >
                {Array.from({ length: STEP_COUNT }, (_, index) => (

                  <Animated.View
                    key={index}
                    style={{

                      flex: 1,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: fg,
                      opacity: index <= step ? 1 : 0.2,
                      transitionProperty: 'opacity',
                      transitionDuration: 200,

                    }}
                  />

                ))}
              </View>

            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerClassName="grow justify-center px-7 py-6">
              <Animated.View key={step} entering={stepEntering} exiting={FadeOut.duration(120)}>
                {step === 0 && <LanguageStep />}
                {step === NAME_STEP && <NameStep name={name} onChangeName={setName} onSubmit={goForward} />}
                {step === 2 && (
                  <AvatarStep
                    name={trimmedName}
                    avatar={avatar}
                    orb={orb}
                    photo={photo}
                    onSelectOrb={setOrb}
                    onSelectPhoto={setPhoto}
                    onSelectAvatar={(id) => {

                      setAvatar(id)
                      setPhoto(null)

                    }}
                  />
                )}
                {step === 3 && <ThemeStep />}
                {step === 4 && <SettingsStep />}
              </Animated.View>
            </ScrollView>

            <Animated.View entering={enterFromBelow(1)}>
              <View className="gap-3 px-7">

                {status === 'error' && <ErrorMessage>{t.onboarding.createError}</ErrorMessage>}

                <PressableScale
                  disabled={!canContinue}
                  onPress={goForward}
                  className={`h-16 flex-row items-center justify-center gap-3 rounded-3xl ${isButtonActive ? 'bg-fg' : 'bg-fg/20'}`}
                >
                  {isSaving && <ActivityIndicator color={bg} />}
                  <Text className={`text-lg font-semibold ${isButtonActive ? 'text-bg' : 'text-fg/60'}`}>
                    {isSaving ? t.onboarding.creating : step === LAST_STEP ? t.onboarding.start : t.onboarding.next}
                  </Text>
                </PressableScale>
              </View>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  )
}