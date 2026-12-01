import * as Linking from 'expo-linking'
import { useEffect } from 'react'
import { processColor } from 'react-native'
import { useStrings } from '@/i18n/useStrings'
import { getPlannedMs } from '@/lib/focus'
import { DISTRACTING_APPS, focusGuard } from '@/lib/focusGuard'
import { cancelFocusEnd, scheduleFocusEnd } from '@/lib/notifications'
import { useFocusStore } from '@/stores/focusStore'
import { useAppTheme } from '@/theme/appTheme'

function formatTime(time: number) {

  const date = new Date(time)

  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`

}

export function useFocusSync() {

  const t = useStrings().sessions
  const { palette } = useAppTheme()
  const endsAt = useFocusStore((state) => state.endsAt)
  const minutes = useFocusStore((state) => state.minutes)
  const seconds = useFocusStore((state) => state.seconds)
  const label = useFocusStore((state) => state.label)
  const isDndEnabled = useFocusStore((state) => state.isDndEnabled)
  const isBlockingEnabled = useFocusStore((state) => state.isBlockingEnabled)
  const accent = palette.dark.stops[3]

  useEffect(() => {

    if (endsAt === null) {

      cancelFocusEnd()
      focusGuard?.stop()

      return

    }

    let isCurrent = true

    scheduleFocusEnd(endsAt, minutes).finally(() => {

      if (!isCurrent || !focusGuard) return

      focusGuard.start({

        endsAt,
        totalMs: getPlannedMs(minutes, seconds),
        title: label.trim() || t.untitled,
        text: t.liveText(formatTime(endsAt)),
        color: Number(processColor(accent) ?? 0),
        url: Linking.createURL('/sessions'),
        blockedMessage: t.blockedToast,
        blocked: DISTRACTING_APPS,
        useDnd: isDndEnabled,
        useBlocking: isBlockingEnabled,

      })

    })

    return () => {

      isCurrent = false

    }

  }, [endsAt, minutes, seconds, label, isDndEnabled, isBlockingEnabled, accent, t])
}