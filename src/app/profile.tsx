import { useLocalSearchParams } from 'expo-router'
import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { IconButton } from '@/components/iconButton'
import { SlideScreen } from '@/components/overlay/slideScreen'
import { ProfileCard } from '@/components/profile/profileCard'
import { useOverlay } from '@/hooks/useOverlay'
import { useStrings } from '@/i18n/useStrings'
import { enterFromBelow } from '@/lib/motion'
import { readProfileParams } from '@/lib/profileLink'

export default function ProfileScreen() {

  const t = useStrings()
  const insets = useSafeAreaInsets()
  const overlay = useOverlay({ fallback: '/' })
  const profile = readProfileParams(useLocalSearchParams())

  return (

    <SlideScreen overlay={overlay}>

      <View className="flex-1" style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}>

        <View className="flex-row items-center justify-between px-6">
          <Text accessibilityRole="header" className="text-[28px] font-bold text-fg">{t.scanner.profileTitle}</Text>
          <IconButton icon="close" label={t.common.close} onPress={() => overlay.close()} />
        </View>

        <View className="flex-1 justify-center px-6">
          {profile ? (

            <Animated.View entering={enterFromBelow(0)}>
              <ProfileCard profile={profile} />
            </Animated.View>

          ) : (

            <Text className="text-center text-base text-fg/80">{t.scanner.invalidLink}</Text>

          )}
        </View>

      </View>
    </SlideScreen>
  )
}