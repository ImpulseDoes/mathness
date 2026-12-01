import { useIsFocused } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, TextInput, useWindowDimensions, View, type TextInputInstance } from 'react-native'
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { Icon, type IconName } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { FocusDial } from '@/components/sessions/focusDial'
import { FocusGuardSettings } from '@/components/sessions/focusGuardSettings'
import { FocusHistory } from '@/components/sessions/focusHistory'
import { TabScreen } from '@/components/tabScreen'
import { useFocusSync } from '@/hooks/useFocusSync'
import { useStrings } from '@/i18n/useStrings'
import { formatClock, getPlannedMs } from '@/lib/focus'
import { resultHaptic, tapHaptic, tickHaptic } from '@/lib/haptics'
import { useFocusStore } from '@/stores/focusStore'
import { useSessionStore } from '@/stores/sessionStore'
import { useAppTheme } from '@/theme/appTheme'

const TICK_MS = 250
const DOUBLE_TAP_MS = 300
const MAX_DIAL = 340

const { setLabel, start, pause, finish, reset } = useFocusStore.getState()
const useClock = create(() => ({ now: Date.now() }))

function tick() {

  useClock.setState({ now: Date.now() })

}

function changeMinutes(next: number) {

  tickHaptic(next % 5 === 0)
  useFocusStore.getState().setMinutes(next)

}

function changeSeconds(next: number) {

  tickHaptic(next % 5 === 0)
  useFocusStore.getState().setSeconds(next)

}

function SessionDial({ size }: { size: number }) {

  const t = useStrings().sessions
  const { fg, bg, palette } = useAppTheme()
  const { minutes, seconds, startedAt, endsAt, remainingMs } = useFocusStore()
  const now = useClock((state) => state.now)
  const isFocused = useIsFocused()
  const plannedMs = getPlannedMs(minutes, seconds)
  const isIdle = startedAt === null
  const isRunning = endsAt !== null
  const leftMs = isRunning ? Math.min(plannedMs, Math.max(0, endsAt - now)) : (remainingMs ?? plannedMs)

  useEffect(() => {

    if (endsAt === null || !isFocused) return

    const first = setTimeout(tick, 0)
    const ticker = setInterval(tick, TICK_MS)

    return () => {

      clearTimeout(first)
      clearInterval(ticker)

    }

  }, [endsAt, isFocused])

  return (

    <FocusDial
      size={size}
      fg={fg}
      bg={bg}
      accent={palette.accent}
      minutes={minutes}
      seconds={seconds}
      remainingMs={leftMs}
      isIdle={isIdle}
      isRunning={isRunning}
      clock={formatClock(leftMs)}
      caption={isRunning ? t.running : isIdle ? t.idle : t.paused}
      accessibilityLabel={t.dial}
      accessibilityValue={formatClock(plannedMs)}
      onMinutesChange={changeMinutes}
      onSecondsChange={changeSeconds}
    />
  )
}

export default function SessionsScreen() {

  const { tabs, sessions: t } = useStrings()
  const { fg, bg, fgMuted } = useAppTheme()
  const { width } = useWindowDimensions()
  const accountId = useSessionStore((state) => state.activeAccountId)
  const { label, startedAt, endsAt, history } = useFocusStore(useShallow((state) => ({ label: state.label, startedAt: state.startedAt, endsAt: state.endsAt, history: state.history })))
  const isIdle = startedAt === null
  const isRunning = endsAt !== null
  const input = useRef<TextInputInstance>(null)
  const lastTap = useRef(0)
  const [isEditing, setIsEditing] = useState(false)

  useFocusSync()

  function tapLabel() {

    const now = Date.now()

    if (now - lastTap.current > DOUBLE_TAP_MS) {

      lastTap.current = now

      return

    }

    lastTap.current = 0
    tapHaptic()
    setIsEditing(true)
    setTimeout(() => input.current?.focus(), 0)

  }

  useEffect(() => {

    if (endsAt === null) return

    const timeout = setTimeout(() => {

      finish(accountId, true)
      resultHaptic(true)

    }, Math.max(0, endsAt - Date.now()))

    return () => clearTimeout(timeout)

  }, [endsAt, accountId])

  function toggle() {

    tapHaptic()

    if (isRunning) {

      pause()

      return

    }

    tick()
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

  return (

    <TabScreen title={tabs.sessions} paddingBottom={40}>

      <View className="mt-7 items-center">
        <SessionDial size={Math.min(MAX_DIAL, width - 56)} />
      </View>

      <Pressable
        disabled={!isIdle || isEditing}
        accessibilityRole="button"
        accessibilityLabel={label || t.labelPlaceholder}
        accessibilityHint={t.editLabelHint}
        onPress={tapLabel}
        onLongPress={tapLabel}
        className="mt-7"
      >
        <View pointerEvents={isEditing ? 'auto' : 'none'}>
          <TextInput
            ref={input}
            value={label}
            onChangeText={setLabel}
            editable={isIdle && isEditing}
            onBlur={() => setIsEditing(false)}
            placeholder={isIdle ? t.labelPlaceholder : t.untitled}
            placeholderTextColor={fgMuted}
            accessibilityLabel={t.labelPlaceholder}
            maxLength={40}
            returnKeyType="done"
            className="text-center text-xl font-semibold text-fg"
            style={styles.input}
          />
        </View>
      </Pressable>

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