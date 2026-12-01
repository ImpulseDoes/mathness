import { Text, View } from 'react-native'
import { useStrings } from '@/i18n/useStrings'
import { toProfileLink, type SharedProfile } from '@/lib/profileLink'
import { useAppTheme } from '@/theme/appTheme'
import { FADE_OVERSCROLL } from './fade'
import { PageFade } from './pageFade'
import { QrCode } from './qrCode'

const QR_SIZE = 168
const GLOW_TINT = 0.3

export function ProfileQrFade({ bleedX, bleedBottom }: { bleedX: number, bleedBottom: number }) {

  const { palette, isDark } = useAppTheme()

  return (

    <View pointerEvents="none" style={{ position: 'absolute', right: -bleedX, bottom: -bleedBottom - FADE_OVERSCROLL, left: -bleedX }}>
      <PageFade color={isDark ? palette.dark.stops[1] : palette.light.stops[0]} />
    </View>
  )
}

function tintWhite(rgb: string) {

  return `rgb(${rgb.split(',').map((channel) => Math.round(255 + (Number(channel) - 255) * GLOW_TINT)).join(', ')})`

}

export function ProfileQr({ profile }: { profile: SharedProfile }) {

  const t = useStrings().profileQr
  const { palette, isDark, fg } = useAppTheme()

  return (

    <View className="items-center gap-7 pb-8">

      <Text accessibilityRole="header" className="text-xl font-semibold text-fg">{t.title}</Text>

      <View accessible accessibilityRole="image" accessibilityLabel={t.label(profile.name)}>
        <QrCode
          content={toProfileLink(profile)}
          size={QR_SIZE}
          colors={[fg, isDark ? tintWhite(palette.dark.glow) : palette.dark.stops[2]]}
        />
      </View>
    </View>
  )
}