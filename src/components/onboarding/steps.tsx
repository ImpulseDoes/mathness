import Ionicons from '@expo/vector-icons/Ionicons'
import type { ComponentProps, ReactNode } from 'react'
import { useState } from 'react'
import { ActivityIndicator, Switch, Text, TextInput, View } from 'react-native'
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated'
import { Avatar } from '@/components/avatar'
import { FluidIcon } from '@/components/fluidIcon'
import { FluidOrb } from '@/components/fluidOrb/fluidOrb'
import { PressableScale } from '@/components/pressableScale'
import { DAILY_REMINDER_HOUR, disableDailyReminder, enableDailyReminder } from '@/lib/notifications'
import { pickPhoto } from '@/lib/pickPhoto'
import { useSettingsStore, type ColorSchemePreference } from '@/stores/settingsStore'
import { useThemePreviewStore } from '@/stores/themePreviewStore'
import { useAppTheme } from '@/theme/appTheme'
import { avatars } from '@/theme/avatars'
import { orbs } from '@/theme/orbs'
import { palettes } from '@/theme/palettes'

type IconName = ComponentProps<typeof Ionicons>['name']

const COLLAPSED_AVATAR_COUNT = 6

const appearanceOptions: { value: ColorSchemePreference; label: string; hint: string; icon: IconName }[] = [

  { value: 'system', label: 'Jak w systemie', hint: 'Zmienia się razem z telefonem', icon: 'phone-portrait-outline' },
  { value: 'light', label: 'Jasny', hint: 'Dobry w dzień', icon: 'sunny-outline' },
  { value: 'dark', label: 'Ciemny', hint: 'Lżejszy dla oczu wieczorem', icon: 'moon-outline' },

]

function StepTitle({ lead, children }: { lead: string; children: ReactNode }) {

  return (

    <Text accessibilityRole="header" className="text-[34px] font-bold leading-[44px] text-fg">
      {lead} <Text className="text-fg/60">{children}</Text>
    </Text>
  )
}

export function ErrorMessage({ children }: { children: ReactNode }) {

  const { isDark } = useAppTheme()

  return (

    <View accessibilityLiveRegion="polite" className="flex-row items-center gap-2 px-2">
      <Ionicons name="alert-circle" size={18} color={isDark ? '#fca5a5' : '#b91c1c'} />
      <Text className="flex-1 text-sm text-red-700 dark:text-red-300">{children}</Text>
    </View>
  )
}

type NameStepProps = {

  name: string
  onChangeName: (name: string) => void
  onSubmit: () => void

}

export function NameStep({ name, onChangeName, onSubmit }: NameStepProps) {

  const { fgMuted, isDark } = useAppTheme()

  return (

    <View className="gap-8">

      <StepTitle lead="Cześć!">Jaką nazwę wybierasz?</StepTitle>

      <TextInput
        value={name}
        onChangeText={onChangeName}
        onSubmitEditing={onSubmit}
        placeholder="Twoja nazwa"
        placeholderTextColor={fgMuted}
        accessibilityLabel="Twoja nazwa"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        keyboardAppearance={isDark ? 'dark' : 'light'}
        returnKeyType="next"
        maxLength={24}
        className="rounded-3xl border border-fg/15 bg-fg/10 px-6 py-5 text-lg text-fg"
      />
    </View>
  )
}

type AvatarStepProps = {

  name: string
  avatar: string
  orb: string
  photo: string | null
  onSelectPhoto: (photo: string | null) => void
  onSelectAvatar: (avatar: string) => void
  onSelectOrb: (orb: string) => void

}

export function AvatarStep({ name, avatar, orb, photo, onSelectAvatar, onSelectOrb, onSelectPhoto }: AvatarStepProps) {

  const { fg } = useAppTheme()
  const [isExpanded, setIsExpanded] = useState(() => avatars.findIndex((option) => option.id === avatar) >= COLLAPSED_AVATAR_COUNT)
  const [photoStatus, setPhotoStatus] = useState<'idle' | 'picking' | 'error'>('idle')
  const visibleAvatars = isExpanded ? avatars : avatars.slice(0, COLLAPSED_AVATAR_COUNT)

  async function choosePhoto() {

    setPhotoStatus('picking')

    try {

      const picked = await pickPhoto()

      if (picked) onSelectPhoto(picked)

      setPhotoStatus('idle')

    } catch {

      setPhotoStatus('error')

    }

  }

  return (

    <View className="gap-6">

      <StepTitle lead={`${name},`}>wybierz swój profil.</StepTitle>

      <View className="items-center">
        <Avatar avatar={avatar} orb={orb} photo={photo} size={120} animated />
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel="Kolor orba" className="-mx-1 flex-row">
        {orbs.map((option) => {

          const isSelected = option.id === orb

          return (

            <View key={option.id} className="w-1/6 items-center">
              <PressableScale
                selected={isSelected}
                accessibilityLabel={option.label}
                onPress={() => onSelectOrb(option.id)}
                className={`rounded-full border-2 p-1 ${isSelected ? 'border-fg' : 'border-transparent'}`}
              >
                <FluidOrb size={36} color={option.color} />
              </PressableScale>
            </View>
          )
        })}
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel="Symbol" className="-mx-1 flex-row flex-wrap">
        {visibleAvatars.map((option, index) => {

          const isSelected = !photo && option.id === avatar

          return (

            <Animated.View
              key={option.id}
              entering={index >= COLLAPSED_AVATAR_COUNT ? FadeIn.duration(200) : undefined}
              style={{ width: `${100 / COLLAPSED_AVATAR_COUNT}%`, padding: 4 }}
            >
              <PressableScale
                selected={isSelected}
                accessibilityLabel={option.label}
                onPress={() => onSelectAvatar(option.id)}
                className={`h-14 items-center justify-center rounded-2xl border-2 ${isSelected ? 'border-fg bg-fg/20' : 'border-transparent bg-fg/10'}`}
              >
                <FluidIcon shape={option.shape} size={24} color={fg} />
              </PressableScale>
            </Animated.View>
          )
        })}
      </View>

      <Animated.View layout={LinearTransition.duration(220)} style={{ gap: 20 }}>

        <View className="items-center">
          <PressableScale onPress={() => setIsExpanded(!isExpanded)} className="h-11 flex-row items-center gap-1.5 px-4">
            <Text className="text-sm font-semibold text-fg">{isExpanded ? 'Pokaż mniej' : 'Pokaż więcej'}</Text>
            <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={16} color={fg} />
          </PressableScale>
        </View>

        <View className="flex-row items-center gap-3">
          <View className="h-px flex-1 bg-fg/20" />
          <Text className="text-sm text-fg/70">Albo ustaw własny</Text>
          <View className="h-px flex-1 bg-fg/20" />
        </View>

        <View className="flex-row gap-3">

          <View className="flex-1">
            <PressableScale
              disabled={photoStatus === 'picking'}
              onPress={choosePhoto}
              className={`h-14 flex-row items-center justify-center gap-3 rounded-2xl border-2 ${photo ? 'border-fg bg-fg/20' : 'border-transparent bg-fg/10'}`}
            >
              {photoStatus === 'picking' ? <ActivityIndicator color={fg} /> : <Ionicons name="image-outline" size={20} color={fg} />}
              <Text className="text-base font-semibold text-fg">{photo ? 'Zmień zdjęcie' : 'Wybierz z galerii'}</Text>
            </PressableScale>
          </View>

          {photo && (

            <PressableScale
              accessibilityLabel="Usuń zdjęcie"
              onPress={() => onSelectPhoto(null)}
              className="h-14 w-14 items-center justify-center rounded-2xl bg-fg/10"
            >
              <Ionicons name="trash-outline" size={20} color={fg} />
            </PressableScale>

          )}

        </View>

        {photoStatus === 'error' && <ErrorMessage>Nie udało się otworzyć galerii. Spróbuj ponownie.</ErrorMessage>}

      </Animated.View>
    </View>
  )
}

export function PaletteStep() {

  const { palette: selected } = useAppTheme()
  const setPaletteId = useThemePreviewStore((state) => state.setPaletteId)

  return (

    <View className="gap-8">

      <StepTitle lead="Twój kolor.">Zmienisz go, kiedy chcesz.</StepTitle>

      <View accessibilityRole="radiogroup" className="-mx-1.5 flex-row flex-wrap">
        {palettes.map((palette) => {

          const isSelected = palette.id === selected.id
          const { stops, glow } = palette.dark

          return (

            <View key={palette.id} className="w-1/3 p-1.5">
              <PressableScale
                selected={isSelected}
                accessibilityLabel={palette.name}
                onPress={() => setPaletteId(palette.id)}
                className={`items-center gap-3 rounded-3xl border-2 px-2 py-4 ${isSelected ? 'border-fg bg-fg/20' : 'border-transparent bg-fg/10'}`}
              >

                <View
                  className="h-14 w-14 items-center justify-center rounded-full"
                  style={{ backgroundImage: `linear-gradient(155deg, ${stops[2]} 10%, ${stops[3]} 60%, rgb(${glow}))` }}
                >
                  {isSelected && <Ionicons name="checkmark" size={26} color="white" />}
                </View>

                <Text numberOfLines={1} className="text-sm font-semibold text-fg">
                  {palette.name}
                </Text>
              </PressableScale>
            </View>
          )
        })}
      </View>
    </View>
  )
}

export function AppearanceStep() {

  const { fg } = useAppTheme()
  const colorScheme = useSettingsStore((state) => state.colorScheme)
  const setColorScheme = useSettingsStore((state) => state.setColorScheme)

  return (

    <View className="gap-8">

      <StepTitle lead="Jasno czy ciemno?">Wybierz wygląd aplikacji.</StepTitle>

      <View accessibilityRole="radiogroup" className="gap-3">
        {appearanceOptions.map((option) => {

          const isSelected = option.value === colorScheme

          return (

            <PressableScale
              key={option.value}
              selected={isSelected}
              accessibilityLabel={option.label}
              onPress={() => setColorScheme(option.value)}
              className={`flex-row items-center gap-4 rounded-3xl border-2 p-4 ${isSelected ? 'border-fg bg-fg/20' : 'border-transparent bg-fg/10'}`}
            >

              <View className="h-12 w-12 items-center justify-center rounded-full bg-fg/10">
                <Ionicons name={option.icon} size={24} color={fg} />
              </View>

              <View className="flex-1">
                <Text className="text-lg font-semibold text-fg">{option.label}</Text>
                <Text className="text-sm text-fg/70">{option.hint}</Text>
              </View>

              {isSelected && <Ionicons name="checkmark-circle" size={26} color={fg} />}

            </PressableScale>
          )
        })}
      </View>
    </View>
  )
}

type SettingRowProps = {

  icon: IconName
  label: string
  hint: string
  value: boolean
  disabled?: boolean
  onChange: (value: boolean) => void

}

function SettingRow({ icon, label, hint, value, disabled, onChange }: SettingRowProps) {

  const { fg, fgMuted, palette } = useAppTheme()

  return (

    <View className="flex-row items-center gap-4 rounded-3xl bg-fg/10 p-4">

      <View className="h-12 w-12 items-center justify-center rounded-full bg-fg/10">
        <Ionicons name={icon} size={24} color={fg} />
      </View>

      <View className="flex-1">
        <Text className="text-lg font-semibold text-fg">{label}</Text>
        <Text className="text-sm text-fg/70">{hint}</Text>
      </View>

      <Switch
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ true: palette.accent, false: fgMuted }}
        thumbColor="white"
      />
    </View>
  )
}

export function SettingsStep() {

  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled)
  const remindersEnabled = useSettingsStore((state) => state.remindersEnabled)
  const setHapticsEnabled = useSettingsStore((state) => state.setHapticsEnabled)
  const setRemindersEnabled = useSettingsStore((state) => state.setRemindersEnabled)
  const [reminderStatus, setReminderStatus] = useState<'idle' | 'saving' | 'error'>('idle')

  async function toggleReminders(enabled: boolean) {

    setReminderStatus('saving')

    try {

      const succeeded = enabled ? await enableDailyReminder() : await disableDailyReminder().then(() => true)

      if (succeeded) setRemindersEnabled(enabled)

      setReminderStatus(succeeded ? 'idle' : 'error')

    } catch {

      setReminderStatus('error')

    }

  }

  return (

    <View className="gap-8">

      <StepTitle lead="Ostatnia rzecz.">Ustaw resztę pod siebie.</StepTitle>

      <View className="gap-3">

        <SettingRow
          icon="pulse-outline"
          label="Wibracje"
          hint="Lekkie stuknięcie przy dotyku"
          value={hapticsEnabled}
          onChange={setHapticsEnabled}
        />

        <SettingRow
          icon="notifications-outline"
          label="Przypomnienia"
          hint={`Codziennie o ${DAILY_REMINDER_HOUR}:00`}
          value={remindersEnabled}
          disabled={reminderStatus === 'saving'}
          onChange={toggleReminders}
        />

        {reminderStatus === 'error' && <ErrorMessage>Nie udało się zmienić przypomnień. Sprawdź zgodę na powiadomienia w ustawieniach telefonu.</ErrorMessage>}

      </View>
    </View>
  )
}