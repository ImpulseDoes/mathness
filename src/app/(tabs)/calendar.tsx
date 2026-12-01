import { useState } from 'react'
import { Text, View } from 'react-native'
import { TaskActivity } from '@/components/activity/taskActivity'
import { MonthCalendar } from '@/components/calendar/monthCalendar'
import { Icon } from '@/components/icon'
import { ProfileQr, ProfileQrFade } from '@/components/qrCode/profileQr'
import { TabScreen } from '@/components/tabScreen'
import { useActiveAccount } from '@/hooks/useActiveAccount'
import { useDays } from '@/hooks/useDays'
import { useTaskCounts } from '@/hooks/useTaskCounts'
import { useToday } from '@/hooks/useToday'
import { useStrings } from '@/i18n/useStrings'
import { getSampleTaskCounts } from '@/lib/activity'
import { getSampleDays, getStreaks } from '@/lib/calendar'
import { toJoinedKey } from '@/lib/profileLink'
import { useAppTheme } from '@/theme/appTheme'

const FLAME_COLOR = '#fb923c'

export default function CalendarScreen() {

  const t = useStrings()
  const { fgMuted } = useAppTheme()
  const { account } = useActiveAccount()
  const today = useToday()
  const savedDays = useDays()
  const savedTaskCounts = useTaskCounts(today)
  const [showsSample, setShowsSample] = useState(false)
  const days = showsSample ? getSampleDays(today) : savedDays
  const taskCounts = showsSample ? getSampleTaskCounts(today) : savedTaskCounts
  const { current } = getStreaks(days, today)
  const saved = getStreaks(savedDays, today)

  return (

    <TabScreen
      title={t.tabs.calendar}
      onTitleLongPress={__DEV__ ? () => setShowsSample(!showsSample) : undefined}
      accessory={(

        <View
          accessible
          accessibilityLabel={t.calendar.streak(current)}
          className="h-12 flex-row items-center gap-2 rounded-full border border-fg/15 bg-fg/10 px-4"
        >
          <Icon name="flame" size={22} color={current > 0 ? FLAME_COLOR : fgMuted} />
          <Text className="text-lg font-bold text-fg">{current}</Text>
        </View>

      )}
    >

      <View className="-mx-3 gap-6 pt-4">

        <ProfileQrFade bleedX={16} bleedBottom={16} />

        <MonthCalendar days={days} today={today} />

        <View className="mx-3 h-px bg-fg/15" />

        <TaskActivity taskCounts={taskCounts} today={today} />

        <View className="mx-3 h-px bg-fg/15" />

        {account && (

          <ProfileQr
            profile={{

              name: account.name,
              avatar: account.avatar,
              orb: account.orb,
              joined: toJoinedKey(account.createdAt),
              streak: saved.current,
              best: saved.best,

            }}
          />

        )}

      </View>
    </TabScreen>
  )
}