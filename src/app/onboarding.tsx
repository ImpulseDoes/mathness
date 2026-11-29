import { useEffect, useState } from 'react'
import { BackHandler, Keyboard, KeyboardAvoidingView, ScrollView, View } from 'react-native'
import Animated, { LinearTransition } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ErrorMessage } from '@/components/errorMessage'
import { LanguageStep } from '@/components/onboarding/languageStep'
import { AvatarStep, NameStep, SettingsStep } from '@/components/onboarding/steps'
import { ThemeStep } from '@/components/onboarding/themeStep'
import { Icon } from '@/components/icon'
import { SlideScreen } from '@/components/overlay/slideScreen'
import { PressableScale } from '@/components/pressableScale'
import { PrimaryButton } from '@/components/primaryButton'
import { accounts } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { useIntroReveal } from '@/hooks/useIntroReveal'
import { useOverlay } from '@/hooks/useOverlay'
import { useSwap } from '@/hooks/useSwap'
import { useStrings } from '@/i18n/useStrings'
import { appear, disappear, enterFromBelow } from '@/lib/motion'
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
type Database = ReturnType<typeof useDatabase>

async function insertAccount(db: Database, { photo, ...values }: Omit<typeof accounts.$inferInsert, 'photo'> & { photo: string | null }) {

  const savedPhoto = photo && (await savePhoto(photo))

  try {

    const [account] = await db.insert(accounts).values({ ...values, photo: savedPhoto }).returning({ id: accounts.id })

    return account.id

  } catch (error) {

    if (savedPhoto) deletePhoto(savedPhoto)

    throw error

  }

}

export default function OnboardingScreen() {

  const t = useStrings()
  const db = useDatabase()
  const insets = useSafeAreaInsets()
  const isRevealed = useIntroReveal()
  const { fg, palette } = useAppTheme()
  const setActiveAccount = useSessionStore((state) => state.setActiveAccount)
  const setPreviewPaletteId = useThemePreviewStore((state) => state.setPaletteId)
  const [step, setStep] = useState(0)
  const { swap, style: swapStyle } = useSwap()
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(avatars[0].id)
  const [orb, setOrb] = useState(orbs[0].id)
  const [photo, setPhoto] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const trimmedName = name.trim()
  const isSaving = status === 'saving'
  const canContinue = (step < NAME_STEP || trimmedName.length > 0) && !isSaving
  const canLeave = useSessionStore((state) => state.activeAccountId !== null)
  const canGoBack = step > 0 || canLeave

  const overlay = useOverlay({

    fallback: '/',

    onBack: () => {

      if (step === 0 && !canLeave) BackHandler.exitApp()
      else if (!isSaving) goBack()

      return true

    },

  })

  useEffect(() => () => setPreviewPaletteId(null), [setPreviewPaletteId])

  function goBack() {

    if (step === 0) overlay.close()
    else swap(-1, () => setStep(step - 1))

  }

  async function createAccount() {

    setStatus('saving')

    try {

      setActiveAccount(await insertAccount(db, { name: trimmedName, avatar, orb, photo, palette: palette.id }))
      overlay.close({ dismissesAll: true })

    } catch {

      setStatus('error')

    }

  }

  function goForward() {

    if (!canContinue) return

    Keyboard.dismiss()

    if (step === LAST_STEP) createAccount()
    else swap(1, () => setStep(step + 1))

  }

  return (

    <SlideScreen overlay={overlay}>
      {isRevealed && (

        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <View className="flex-1" style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}>

            <View className="h-12 flex-row items-center gap-4 px-7">

              {canGoBack && (

                <Animated.View entering={appear} exiting={disappear}>
                  <PressableScale
                    disabled={isSaving}
                    accessibilityLabel={step === 0 ? t.common.close : t.common.back}
                    onPress={goBack}
                    className="h-12 w-12 items-center justify-center rounded-full border border-fg/15 bg-fg/10"
                  >
                    <Icon name={step === 0 ? 'close' : 'arrowLeft'} size={22} color={fg} />
                  </PressableScale>
                </Animated.View>

              )}

              <Animated.View
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel={t.onboarding.progress(step + 1, STEP_COUNT)}
                layout={LinearTransition.duration(220)}
                style={{ flex: 1, flexDirection: 'row', gap: 6 }}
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
              </Animated.View>

            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerClassName="grow justify-center px-7 py-6">
              <Animated.View entering={enterFromBelow(0)}>
                <Animated.View style={swapStyle}>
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
              </Animated.View>
            </ScrollView>

            <Animated.View entering={enterFromBelow(1)}>
              <View className="gap-3 px-7">

                {status === 'error' && <ErrorMessage>{t.onboarding.createError}</ErrorMessage>}

                <PrimaryButton
                  label={isSaving ? t.onboarding.creating : step === LAST_STEP ? t.onboarding.start : t.onboarding.next}
                  disabled={!canContinue}
                  isLoading={isSaving}
                  onPress={goForward}
                />

              </View>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      )}
    </SlideScreen>
  )
}