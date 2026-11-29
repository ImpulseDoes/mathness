import { View } from 'react-native'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { useOverlayStore } from '@/stores/overlayStore'
import { useAppTheme } from '@/theme/appTheme'

const ICON_SIZE = 24
const DOT_SIZE = 6.5
const DOT_CENTER = { x: 17, y: 5.5 }

function openNotifications() {

  useOverlayStore.setState({ isNotificationsOpen: true })

}

type NotificationsButtonProps = {

  hasUnread?: boolean
  onPress?: () => void

}

export function NotificationsButton({ hasUnread = false, onPress }: NotificationsButtonProps) {

  const t = useStrings()
  const { fg } = useAppTheme()

  return (

    <PressableScale
      accessibilityLabel={hasUnread ? t.home.unreadNotifications : t.home.notifications}
      onPress={onPress ?? openNotifications}
      className="h-12 w-12 items-center justify-center rounded-full border border-fg/15 bg-fg/10"
    >
      <View style={{ width: ICON_SIZE, height: ICON_SIZE }}>

        <Icon name={hasUnread ? 'bellNotched' : 'bell'} size={ICON_SIZE} color={fg} />

        {hasUnread && (

          <View
            style={{

              position: 'absolute',
              left: DOT_CENTER.x - DOT_SIZE / 2,
              top: DOT_CENTER.y - DOT_SIZE / 2,
              width: DOT_SIZE,
              height: DOT_SIZE,
              borderRadius: DOT_SIZE / 2,
              backgroundColor: '#fb923c',

            }}
          />

        )}

      </View>
    </PressableScale>
  )
}