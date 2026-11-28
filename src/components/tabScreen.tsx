import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type TabScreenProps = {

  title?: string
  children?: ReactNode

}

export function TabScreen({ title, children }: TabScreenProps) {

  const insets = useSafeAreaInsets()

  return (

    <View className="flex-1 px-7" style={{ paddingTop: insets.top + 20 }}>

      {title && (

        <Text accessibilityRole="header" className="text-[28px] font-bold leading-9 text-fg">
          {title}
        </Text>

      )}

      {children}

    </View>
  )
}