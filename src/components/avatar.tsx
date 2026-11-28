import { Text, View } from 'react-native'
import { getAvatar } from '@/theme/avatars'
import { getPalette } from '@/theme/palettes'

type AvatarProps = {

  avatar: string
  palette: string
  size?: number

}

export function Avatar({ avatar, palette, size = 48 }: AvatarProps) {

  const { stops } = getPalette(palette).dark

  return (

    <View
      className="items-center justify-center border border-white/25"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundImage: `linear-gradient(160deg, ${stops[2]}, ${stops[3]})` }}
    >
      <Text allowFontScaling={false} style={{ fontSize: size * 0.5, lineHeight: size * 0.64 }}>
        {getAvatar(avatar).emoji}
      </Text>
    </View>

  )

}