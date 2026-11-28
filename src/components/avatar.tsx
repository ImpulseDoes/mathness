import { Text, View } from 'react-native'

export function Avatar({ name }: { name: string }) {

  return (

    <View className="h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10">
      <Text className="text-lg font-semibold text-white">{name.charAt(0).toUpperCase()}</Text>
    </View>

  )

}