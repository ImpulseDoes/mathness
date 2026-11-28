import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'
import { photoUri } from '@/lib/photos'
import { getAvatar } from '@/theme/avatars'
import { getOrb } from '@/theme/orbs'
import { FluidIcon } from './fluidIcon'
import { FluidOrb } from './fluidOrb/fluidOrb'

type AvatarProps = {

  avatar: string
  orb: string
  photo?: string | null
  size?: number
  animated?: boolean

}

export function Avatar({ avatar, orb, photo, size = 48, animated }: AvatarProps) {

  const { color, ink } = getOrb(orb)
  const photoSize = Math.round(size * 0.88)

  return (

    <View className="items-center justify-center" style={{ width: size, height: size }}>

      <View style={StyleSheet.absoluteFill}>
        <FluidOrb size={size} color={color} animated={animated} />
      </View>

      {photo ? (
        <Image source={photoUri(photo)} style={{ width: photoSize, height: photoSize, borderRadius: photoSize / 2 }} contentFit="cover" transition={150} />
      ) : (
        <FluidIcon shape={getAvatar(avatar).shape} size={Math.round(size * 0.46)} color={ink} />
      )}

    </View>
  )
}
