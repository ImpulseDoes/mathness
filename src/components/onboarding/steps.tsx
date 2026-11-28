import Ionicons from '@expo/vector-icons/Ionicons'
import type { ComponentProps, ReactNode } from 'react'
import { useState } from 'react'
import { ActivityIndicator, Switch, Text, TextInput, View } from 'react-native'
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated'
import { Avatar } from '@/components/avatar'
import { FluidIcon } from '@/components/fluidIcon'
import { FluidOrb } from '@/components/fluidOrb/fluidOrb'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { DAILY_REMINDER_HOUR, disableDailyReminder, enableDailyReminder } from '@/lib/notifications'
import { pickPhoto } from '@/lib/pickPhoto'
import { useSettingsStore } from '@/stores/settingsStore'
import { useAppTheme } from '@/theme/appTheme'
import { avatars, type AvatarOption } from '@/theme/avatars'
import { orbs, type Orb } from '@/theme/orbs'

type IconName = ComponentProps<typeof Ionicons>['name']

const COLLAPSED_AVATAR_COUNT = 6

export function StepTitle({ lead, children }: { lead: string; children: ReactNode }) {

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

  const t = useStrings().onboarding.name
  const { fgMuted, isDark } = useAppTheme()

  return (

    <View className="gap-8">

      <StepTitle lead={t.lead}>{t.title}</StepTitle>

      <TextInput
        value={name}
        onChangeText={onChangeName}
        onSubmitEditing={onSubmit}
        placeholder={t.placeholder}
        placeholderTextColor={fgMuted}
        accessibilityLabel={t.placeholder}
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
  avatar: AvatarOption['id']
  orb: Orb['id']
  photo: string | null
  onSelectPhoto: (photo: string | null) => void
  onSelectAvatar: (avatar: AvatarOption['id']) => void
  onSelectOrb: (orb: Orb['id']) => void

}

export function AvatarStep({ name, avatar, orb, photo, onSelectAvatar, onSelectOrb, onSelectPhoto }: AvatarStepProps) {

  const strings = useStrings()
  const t = strings.onboarding.avatar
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

      <StepTitle lead={`${name},`}>{t.title}</StepTitle>

      <View className="items-center">
        <Avatar avatar={avatar} orb={orb} photo={photo} size={120} animated />
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel={t.orb} className="-mx-1 flex-row">
        {orbs.map((option) => {

          const isSelected = option.id === orb

          return (

            <View key={option.id} className="w-1/6 items-center">
              <PressableScale
                selected={isSelected}
                accessibilityLabel={strings.orbs[option.id]}
                onPress={() => onSelectOrb(option.id)}
                className={`rounded-full border-2 p-1 ${isSelected ? 'border-fg' : 'border-transparent'}`}
              >
                <FluidOrb size={36} color={option.color} />
              </PressableScale>
            </View>
          )
        })}
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel={t.symbol} className="-mx-1 flex-row flex-wrap">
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
                accessibilityLabel={strings.avatars[option.id]}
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
            <Text className="text-sm font-semibold text-fg">{isExpanded ? t.showLess : t.showMore}</Text>
            <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={16} color={fg} />
          </PressableScale>
        </View>

        <View className="flex-row items-center gap-3">
          <View className="h-px flex-1 bg-fg/20" />
          <Text className="text-sm text-fg/70">{t.separator}</Text>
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
              <Text className="text-base font-semibold text-fg">{photo ? t.changePhoto : t.pickPhoto}</Text>
            </PressableScale>
          </View>

          {photo && (

            <PressableScale
              accessibilityLabel={t.removePhoto}
              onPress={() => onSelectPhoto(null)}
              className="h-14 w-14 items-center justify-center rounded-2xl bg-fg/10"
            >
              <Ionicons name="trash-outline" size={20} color={fg} />
            </PressableScale>

          )}

        </View>

        {photoStatus === 'error' && <ErrorMessage>{t.photoError}</ErrorMessage>}

      </Animated.View>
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

  const t = useStrings().onboarding.settings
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

      <StepTitle lead={t.lead}>{t.title}</StepTitle>

      <View className="gap-3">

        <SettingRow
          icon="pulse-outline"
          label={t.haptics}
          hint={t.hapticsHint}
          value={hapticsEnabled}
          onChange={setHapticsEnabled}
        />

        <SettingRow
          icon="notifications-outline"
          label={t.reminders}
          hint={t.remindersHint(DAILY_REMINDER_HOUR)}
          value={remindersEnabled}
          disabled={reminderStatus === 'saving'}
          onChange={toggleReminders}
        />

        {reminderStatus === 'error' && <ErrorMessage>{t.remindersError}</ErrorMessage>}

      </View>
    </View>
  )
}