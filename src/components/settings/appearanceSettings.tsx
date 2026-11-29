import { eq } from 'drizzle-orm'
import { Image } from 'expo-image'
import { useRef, useState, type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated'
import { FluidIndicator } from '@/components/fluidIndicator'
import { Icon } from '@/components/icon'
import { languages, selectLanguage } from '@/components/onboarding/languageStep'
import { PressableScale } from '@/components/pressableScale'
import { accounts, type Account } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { useStrings } from '@/i18n/useStrings'
import { getSlidePath, type SlotRect } from '@/lib/fluid'
import { STATE_MS } from '@/lib/motion'
import { useSettingsStore, type ColorSchemePreference } from '@/stores/settingsStore'
import { useAppTheme } from '@/theme/appTheme'
import { palettes } from '@/theme/palettes'
import { AppIconPicker } from './appIconPicker'

const MORPH_MS = 380
const MORPH = { duration: MORPH_MS, easing: Easing.bezier(0.4, 0, 0.2, 1) }
const SEGMENT_HEIGHT = 40
const SEGMENT_PADDING = 4
const SWATCH_SIZE = 40
const SWATCH_RING = 4
const modes: ColorSchemePreference[] = ['system', 'light', 'dark']

function useFluidSelection<T>(options: T[], value: T, onCommit: (value: T) => void) {

  const initialIndex = Math.max(0, options.indexOf(value))
  const [selected, setSelected] = useState(value)
  const commit = useRef<ReturnType<typeof setTimeout> | null>(null)
  const from = useSharedValue(initialIndex)
  const to = useSharedValue(initialIndex)
  const progress = useSharedValue(1)

  function select(next: T) {

    if (next === selected) return

    from.set(to.get())
    to.set(options.indexOf(next))
    progress.set(0)
    progress.set(withTiming(1, MORPH))
    setSelected(next)

    if (commit.current) clearTimeout(commit.current)

    commit.current = setTimeout(() => onCommit(next), MORPH_MS)

  }

  return { selected, select, from, to, progress }

}

type SettingCardProps = {

  label: string
  hint: string
  children: ReactNode

}

function SettingCard({ label, hint, children }: SettingCardProps) {

  return (

    <View className="gap-4 rounded-3xl bg-bg/55 p-4">
      <View>
        <Text className="text-lg font-semibold text-fg">{label}</Text>
        <Text className="text-sm text-fg/80">{hint}</Text>
      </View>

      {children}
    </View>
  )
}

type Segment<T extends string> = {

  value: T
  label: string
  leading?: ReactNode

}

type SegmentedProps<T extends string> = {

  label: string
  segments: Segment<T>[]
  value: T
  onChange: (value: T) => void

}

function Segmented<T extends string>({ label, segments, value, onChange }: SegmentedProps<T>) {

  const { fg, bg } = useAppTheme()
  const [width, setWidth] = useState(0)
  const { selected, select, from, to, progress } = useFluidSelection(segments.map((segment) => segment.value), value, onChange)
  const slot = (width - SEGMENT_PADDING * 2) / segments.length
  const radius = SEGMENT_HEIGHT / 2

  const path = useDerivedValue(() => {

    const rectAt = (index: number): SlotRect => ({ x: SEGMENT_PADDING + index * slot, width: slot })

    return slot > 0 ? getSlidePath(rectAt(from.get()), rectAt(to.get()), progress.get(), radius, SEGMENT_PADDING + radius) : ''

  })

  return (

    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      className="flex-row rounded-full bg-fg/10 p-1"
    >
      {width > 0 && (

        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <FluidIndicator width={width} height={SEGMENT_HEIGHT + SEGMENT_PADDING * 2} color={fg} path={path} />
        </View>

      )}

      {segments.map((segment) => {

        const isSelected = segment.value === selected

        return (

          <View key={segment.value} className="flex-1">
            <PressableScale
              role="radio"
              selected={isSelected}
              accessibilityLabel={segment.label}
              onPress={() => select(segment.value)}
              className="h-10 flex-row items-center justify-center gap-2 px-3"
            >
              {segment.leading}
              <Animated.Text
                numberOfLines={1}
                style={{ fontSize: 14, fontWeight: '600', color: isSelected ? bg : fg, transitionProperty: 'color', transitionDuration: STATE_MS }}
              >
                {segment.label}
              </Animated.Text>
            </PressableScale>
          </View>

        )

      })}
    </View>
  )
}

function PaletteSwatches({ value, onChange }: { value: string, onChange: (paletteId: string) => void }) {

  const t = useStrings()
  const { fg } = useAppTheme()
  const [width, setWidth] = useState(0)
  const rects = useSharedValue<SlotRect[]>([])
  const { selected, select, from, to, progress } = useFluidSelection(palettes.map((palette) => palette.id as string), value, onChange)
  const radius = SWATCH_SIZE / 2 + SWATCH_RING
  const path = useDerivedValue(() => getSlidePath(rects.get()[from.get()], rects.get()[to.get()], progress.get(), radius, radius))

  return (

    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t.onboarding.theme.color}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      className="flex-row justify-between"
    >
      {width > 0 && <FluidIndicator width={width} height={radius * 2} color={fg} path={path} />}

      {palettes.map((palette, index) => {

        const isSelected = palette.id === selected
        const { stops, glow } = palette.dark

        return (

          <View
            key={palette.id}
            onLayout={({ nativeEvent: { layout } }) => {

              const rect = { x: layout.x, width: layout.width }

              rects.modify((current) => {

                'worklet'

                const next = [...current]

                next[index] = rect

                return next

              })

            }}
          >
            <PressableScale
              role="radio"
              selected={isSelected}
              accessibilityLabel={t.palettes[palette.id]}
              hitSlop={4}
              onPress={() => select(palette.id)}
              className="items-center justify-center"
            >
              <View style={{ padding: SWATCH_RING }}>
                <View
                  className="items-center justify-center"
                  style={{

                    width: SWATCH_SIZE,
                    height: SWATCH_SIZE,
                    borderRadius: SWATCH_SIZE / 2,
                    backgroundImage: `linear-gradient(150deg, rgb(${glow}), ${stops[3]} 50%, ${stops[2]})`,

                  }}
                >
                  {isSelected && <Icon name="check" size={18} color={palette.ink.dark} />}
                </View>
              </View>
            </PressableScale>
          </View>

        )

      })}
    </View>
  )
}

export function AppearanceSettings({ account }: { account: Account }) {

  const { settings: t, onboarding, palettes: paletteNames } = useStrings()
  const { palette } = useAppTheme()
  const db = useDatabase()
  const colorScheme = useSettingsStore((state) => state.colorScheme)
  const setColorScheme = useSettingsStore((state) => state.setColorScheme)
  const language = useSettingsStore((state) => state.language)

  function selectPalette(paletteId: string) {

    db.update(accounts).set({ palette: paletteId }).where(eq(accounts.id, account.id)).run()

  }

  return (

    <>
      <SettingCard label={t.color} hint={paletteNames[palette.id]}>
        <PaletteSwatches value={palette.id} onChange={selectPalette} />
      </SettingCard>

      <SettingCard label={t.mode} hint={t.modeHint}>
        <Segmented
          label={t.mode}
          value={colorScheme}
          onChange={setColorScheme}
          segments={modes.map((mode) => ({ value: mode, label: onboarding.theme.modes[mode] }))}
        />
      </SettingCard>

      <AppIconPicker />

      <SettingCard label={t.language} hint={t.languageHint}>
        <Segmented
          label={t.language}
          value={language}
          onChange={selectLanguage}
          segments={languages.map(({ code, name, flag }) => ({

            value: code,
            label: name,
            leading: <Image source={flag} style={{ width: 21, height: 14, borderRadius: 3 }} contentFit="cover" />,

          }))}
        />
      </SettingCard>
    </>
  )
}