import type { ReactNode } from 'react'
import { useState } from 'react'
import { ActivityIndicator, Text, TextInput, View } from 'react-native'
import Animated, { LinearTransition } from 'react-native-reanimated'
import { Avatar } from '@/components/avatar'
import { ErrorMessage } from '@/components/errorMessage'
import { FadeLayer } from '@/components/fadeLayer'
import { FluidIcon } from '@/components/fluidIcon'
import { FluidOrb } from '@/components/fluidOrb/fluidOrb'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { GeneralSettings } from '@/components/settings/generalSettings'
import { useStrings } from '@/i18n/useStrings'
import { appear, disappear } from '@/lib/motion'
import { pickPhoto } from '@/lib/pickPhoto'
import { useAppTheme } from '@/theme/appTheme'
import { avatars, type AvatarOption } from '@/theme/avatars'
import { orbs, type Orb } from '@/theme/orbs'
import { getErrorColor } from '@/theme/results'

const COLLAPSED_AVATAR_COUNT = 6

export function StepTitle({ lead, children }: { lead: string; children: ReactNode }) {

  return (

    <Text accessibilityRole="header" className="text-[34px] font-bold leading-[44px] text-fg">
      {lead} <Text className="text-fg/75">{children}</Text>
    </Text>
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

      <View className="gap-2">

        <Text className="px-2 text-sm font-semibold text-fg/80">{t.label}</Text>

        <TextInput
          value={name}
          onChangeText={onChangeName}
          onSubmitEditing={onSubmit}
          placeholder={t.placeholder}
          placeholderTextColor={fgMuted}
          accessibilityLabel={t.label}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect={false}
          keyboardAppearance={isDark ? 'dark' : 'light'}
          returnKeyType="next"
          maxLength={24}
          className="rounded-3xl border border-fg/15 bg-bg/55 px-6 py-5 text-lg text-fg"
        />

      </View>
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
  const { fg, isDark } = useAppTheme()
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
                role="radio"
                selected={isSelected}
                accessibilityLabel={strings.orbs[option.id]}
                onPress={() => onSelectOrb(option.id)}
                className="rounded-full p-1.5"
              >
                <FadeLayer isVisible={isSelected} className="rounded-full border-2 border-fg" />
                <FluidOrb orb={option} size={36} />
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
              entering={index >= COLLAPSED_AVATAR_COUNT ? appear : undefined}
              exiting={index >= COLLAPSED_AVATAR_COUNT ? disappear : undefined}
              style={{ width: `${100 / COLLAPSED_AVATAR_COUNT}%`, padding: 4 }}
            >
              <PressableScale
                role="radio"
                selected={isSelected}
                accessibilityLabel={strings.avatars[option.id]}
                onPress={() => onSelectAvatar(option.id)}
                className="h-14 items-center justify-center rounded-2xl bg-bg/55"
              >
                <FadeLayer isVisible={isSelected} className="rounded-2xl border-2 border-fg bg-fg/10" />
                <FluidIcon symbol={option.id} size={24} color={fg} />
              </PressableScale>
            </Animated.View>
          )
        })}
      </View>

      <Animated.View layout={LinearTransition.duration(220)} style={{ gap: 20 }}>

        <View className="items-center">
          <PressableScale onPress={() => setIsExpanded(!isExpanded)} className="h-12 flex-row items-center gap-1.5 rounded-full bg-bg/55 px-4">
            <Text className="text-sm font-semibold text-fg">{isExpanded ? t.showLess : t.showMore}</Text>
            <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={16} color={fg} />
          </PressableScale>
        </View>

        <View className="flex-row items-center gap-3">
          <View className="h-px flex-1 bg-fg/20" />
          <Text className="text-sm text-fg/80">{t.separator}</Text>
          <View className="h-px flex-1 bg-fg/20" />
        </View>

        <View className="flex-row gap-3">

          <Animated.View layout={LinearTransition.duration(220)} style={{ flex: 1 }}>
            <PressableScale
              disabled={photoStatus === 'picking'}
              onPress={choosePhoto}
              className="h-14 flex-row items-center justify-center gap-3 rounded-2xl bg-bg/55"
            >
              <FadeLayer isVisible={photo !== null} className="rounded-2xl border-2 border-fg bg-fg/10" />
              {photoStatus === 'picking' ? <ActivityIndicator color={fg} /> : <Icon name="image" size={20} color={fg} />}
              <Text className="text-base font-semibold text-fg">{photo ? t.changePhoto : t.pickPhoto}</Text>
            </PressableScale>
          </Animated.View>

          {photo && (

            <Animated.View entering={appear} exiting={disappear}>
              <PressableScale
                accessibilityLabel={t.removePhoto}
                onPress={() => onSelectPhoto(null)}
                className="h-14 w-14 items-center justify-center rounded-2xl bg-bg/55"
              >
                <Icon name="trash" size={20} color={getErrorColor(isDark)} />
              </PressableScale>
            </Animated.View>

          )}

        </View>

        {photoStatus === 'error' && <ErrorMessage>{t.photoError}</ErrorMessage>}

      </Animated.View>
    </View>
  )
}

export function SettingsStep() {

  const t = useStrings().onboarding.settings

  return (

    <View className="gap-8">

      <StepTitle lead={t.lead}>{t.title}</StepTitle>

      <View className="gap-3">
        <GeneralSettings />
      </View>

    </View>
  )
}