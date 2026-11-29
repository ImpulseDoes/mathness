import { StyleSheet, Text, View } from 'react-native'
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated'
import { useNow } from '@/hooks/useNow'
import { useStrings } from '@/i18n/useStrings'
import { formatClock, MINUTE_MS } from '@/lib/focus'
import { appear } from '@/lib/motion'
import { formatAgo } from '@/lib/notes'
import type { FocusSession } from '@/stores/focusStore'

const VISIBLE = 20

export function FocusHistory({ sessions }: { sessions: FocusSession[] }) {

  const { sessions: t, notes } = useStrings()
  const now = useNow()
  const midnight = new Date(now).setHours(0, 0, 0, 0)
  const todayMinutes = Math.floor(sessions.filter(({ startedAt }) => startedAt >= midnight).reduce((sum, { focusedMs }) => sum + focusedMs, 0) / MINUTE_MS)

  return (

    <View className="mt-10">
      <View className="flex-row items-baseline justify-between gap-4">
        <Text accessibilityRole="header" className="text-xl font-semibold text-fg">{t.history}</Text>

        {todayMinutes > 0 && <Text className="text-sm text-fg/75">{t.today(Math.floor(todayMinutes / 60), todayMinutes % 60)}</Text>}
      </View>

      {sessions.length === 0 && <Text className="mt-3 text-base leading-6 text-fg/75">{t.historyEmpty}</Text>}

      <View className="mt-2">
        <LayoutAnimationConfig skipEntering>
          {sessions.slice(0, VISIBLE).map((session) => (

            <Animated.View key={session.id} entering={appear}>
              <View className="flex-row items-center gap-4 border-b border-fg/10 py-4">
                <View className="flex-1">
                  <Text numberOfLines={1} className="text-base font-semibold text-fg">{session.label || t.untitled}</Text>
                  <Text className="mt-0.5 text-sm text-fg/75">{`${formatAgo(notes.ago, session.startedAt, now)} · ${session.isCompleted ? t.completed : t.stopped}`}</Text>
                </View>

                <Text className="text-[28px] font-bold text-fg" style={styles.number}>{formatClock(session.focusedMs)}</Text>
              </View>
            </Animated.View>

          ))}
        </LayoutAnimationConfig>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({

  number: { fontVariant: ['tabular-nums'], textAlign: 'right' },

})