import { Image } from 'expo-image'
import { Text, View } from 'react-native'
import { FadeLayer } from '@/components/fadeLayer'
import { PressableScale } from '@/components/pressableScale'
import type { Language } from '@/i18n/strings'
import { useStrings } from '@/i18n/useStrings'
import { enableDailyReminder } from '@/lib/notifications'
import { useSettingsStore } from '@/stores/settingsStore'
import { StepTitle } from './steps'

export const languages: { code: Language; name: string; flag: number }[] = [

  { code: 'pl', name: 'Polski', flag: require('../../../assets/flags/pl.svg') },
  { code: 'en', name: 'English', flag: require('../../../assets/flags/gb.svg') },

]

export function selectLanguage(code: Language) {

  useSettingsStore.getState().setLanguage(code)

  if (useSettingsStore.getState().remindersEnabled) enableDailyReminder().catch(() => { })

}

export function LanguagePicker() {

  const language = useSettingsStore((state) => state.language)

  return (

    <View accessibilityRole="radiogroup" className="flex-row gap-3">
      {languages.map((option) => {

        const isSelected = option.code === language

        return (

          <View key={option.code} className="flex-1">
            <PressableScale
              role="radio"
              selected={isSelected}
              accessibilityLabel={option.name}
              onPress={() => selectLanguage(option.code)}
              className="h-16 flex-row items-center justify-center gap-3 rounded-2xl bg-bg/55"
            >
              <FadeLayer isVisible={isSelected} className="rounded-2xl border-2 border-fg bg-fg/10" />
              <Image source={option.flag} style={{ width: 33, height: 22, borderRadius: 6 }} contentFit="cover" />
              <Text className="text-base font-semibold text-fg">{option.name}</Text>
            </PressableScale>
          </View>
        )
      })}
    </View>
  )
}

export function LanguageStep() {

  const t = useStrings().onboarding.language

  return (

    <View className="gap-8">

      <StepTitle lead={t.lead}>{t.title}</StepTitle>

      <LanguagePicker />

    </View>
  )
}