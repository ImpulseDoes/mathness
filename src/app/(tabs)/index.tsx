import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { NotificationsButton } from '@/components/notificationsButton'
import { TabScreen } from '@/components/tabScreen'
import { enterFromBelow } from '@/lib/motion'
import { useIntroStore } from '@/stores/introStore'

export default function HomeScreen() {

  const isRevealed = useIntroStore((state) => state.phase === 'revealed' || state.phase === 'done')

  return (

    <TabScreen>
      {isRevealed && (

        <Animated.View entering={enterFromBelow(0)}>
          <View className="flex-row justify-end">
            <NotificationsButton />
          </View>
        </Animated.View>

      )}
    </TabScreen>
  )
}