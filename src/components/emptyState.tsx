import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { Icon, type IconName } from '@/components/icon'
import { appear } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'

type EmptyStateProps = {

  icon: IconName
  title: string
  description: string

}

export function EmptyState({ icon, title, description }: EmptyStateProps) {

  const { fg } = useAppTheme()

  return (

    <Animated.View entering={appear}>
      <View className="mt-6 items-center gap-5 rounded-3xl border border-fg/10 bg-bg/55 px-6 py-10">

        <View className="h-16 w-16 items-center justify-center rounded-full bg-fg/10">
          <Icon name={icon} size={28} color={fg} />
        </View>

        <View className="items-center gap-2">
          <Text className="text-center text-[22px] font-bold leading-8 text-fg">{title}</Text>
          <Text className="text-center text-base leading-6 text-fg/80">{description}</Text>
        </View>

      </View>
    </Animated.View>
  )
}