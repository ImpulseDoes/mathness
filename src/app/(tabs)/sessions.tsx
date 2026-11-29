import { useIsFocused } from 'expo-router'
import { useEffect, useState } from 'react'
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native'
import { Icon, type IconName } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { FocusDial } from '@/components/sessions/focusDial'
import { FocusGuardSettings } from '@/components/sessions/focusGuardSettings'
import { FocusHistory } from '@/components/sessions/focusHistory'
import { TabScreen } from '@/components/tabScreen'
import { useFocusSync } from '@/hooks/useFocusSync'
import { useStrings } from '@/i18n/useStrings'
import { formatClock, MINUTE_MS } from '@/lib/focus'
import { resultHaptic, tapHaptic, tickHaptic } from '@/lib/haptics'
import { useFocusStore } from '@/stores/focusStore'
import { useSessionStore } from '@/stores/sessionStore'
import { useAppTheme } from '@/theme/appTheme'

const TICK_MS = 250
const MAX_DIAL = 340

export default function SessionsScreen() {

  const { tabs, sessions: t } = useStrings()
  const { fg, bg, fgMuted } = useAppTheme()
  const { width } = useWindowDimensions()
  const accountId = useSessionStore((state) => state.activeAccountId)
  const { minutes, label, startedAt, endsAt, remainingMs, history, setMinutes, setLabel, start, pause, finish, reset } = useFocusStore()
  const [now, setNow] = useState(() => Date.now())
  const plannedMs = minutes * MINUTE_MS
  const isIdle = startedAt === null
  const isRunning = endsAt !== null
  const leftMs = isRunning ? Math.min(plannedMs, Math.max(0, endsAt - now)) : (remainingMs ?? plannedMs)
  const caption = isRunning ? t.running : isIdle ? t.idle : t.paused
  const isFocused = useIsFocused()

  useFocusSync()

  useEffect(() => {

    if (endsAt === null || !isFocused) return

    const tick = () => setNow(Date.now())
    const first = setTimeout(tick, 0)
    const ticker = setInterval(tick, TICK_MS)

    return () => {

      clearTimeout(first)
      clearInterval(ticker)

    }

  }, [endsAt, isFocused])

  useEffect(() => {

    if (endsAt === null) return

    const timeout = setTimeout(() => {

      finish(accountId, true)
      resultHaptic(true)

    }, Math.max(0, endsAt - Date.now()))

    return () => clearTimeout(timeout)

  }, [endsAt, accountId, finish])

  function toggle() {

    tapHaptic()

    if (isRunning) {

      pause()

      return

    }

    setNow(Date.now())
    start()

  }

  function stop() {

    tapHaptic()
    finish(accountId, false)

  }

  function clear() {

    tapHaptic()
    reset()

  }

  function changeMinutes(next: number) {

    tickHaptic(next % 5 === 0)
    setMinutes(next)

  }

  return (

    <TabScreen title={tabs.sessions} paddingBottom={40}>

      <View className="mt-7 items-center">
        <FocusDial
          size={Math.min(MAX_DIAL, width - 56)}
          fg={fg}
          bg={bg}
          minutes={minutes}
          remainingMs={leftMs}
          isIdle={isIdle}
          isRunning={isRunning}
          clock={formatClock(leftMs)}
          caption={caption}
          accessibilityLabel={t.dial}
          accessibilityValue={t.minutes(minutes)}
          onMinutesChange={changeMinutes}
        />
      </View>

      <TextInput
        value={label}
        onChangeText={setLabel}
        editable={isIdle}
        placeholder={isIdle ? t.labelPlaceholder : t.untitled}
        placeholderTextColor={fgMuted}
        accessibilityLabel={t.labelPlaceholder}
        maxLength={40}
        returnKeyType="done"
        className="mt-7 text-center text-xl font-semibold text-fg"
        style={styles.input}
      />

      <View className="mt-5 flex-row items-center gap-3 self-center rounded-full border border-fg/15 bg-fg/10 p-2">
        <ControlButton icon="undo" color={fg} label={t.reset} isDisabled={isIdle} onPress={clear} />

        <PressableScale
          accessibilityLabel={isRunning ? t.pause : isIdle ? t.start : t.resume}
          onPress={toggle}
          className="h-16 w-16 items-center justify-center rounded-full bg-fg"
        >
          <Icon name={isRunning ? 'pause' : 'play'} size={28} color={bg} />
        </PressableScale>

        <ControlButton icon="stop" color={fg} label={t.finish} isDisabled={isIdle} onPress={stop} />
      </View>

      <FocusGuardSettings isLocked={!isIdle} />

      <FocusHistory sessions={history.filter((session) => session.accountId === accountId)} />

    </TabScreen>
  )
}

type ControlButtonProps = {

  icon: IconName
  color: string
  label: string
  isDisabled: boolean
  onPress: () => void

}

function ControlButton({ icon, color, label, isDisabled, onPress }: ControlButtonProps) {

  return (

    <PressableScale
      accessibilityLabel={label}
      disabled={isDisabled}
      onPress={onPress}
      className={`h-14 w-14 items-center justify-center rounded-full ${isDisabled ? 'opacity-40' : ''}`}
    >
      <Icon name={icon} size={24} color={color} />
    </PressableScale>
  )
}

const styles = StyleSheet.create({

  input: { paddingVertical: 6 },

})