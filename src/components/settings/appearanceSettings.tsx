import { eq } from 'drizzle-orm'
import { Image } from 'expo-image'
import { useRef, useState, type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated'
import { FluidIndicator } from '@/components/fluidIndicator'
import { Icon } from '@/components/icon'
import { languages, selectLanguage } from '@/components/onboarding/languageStep'
import { PressableScale } from '@/components/pressableScale'
import { accounts, type Account } from '@/db/schema'
import { useDatabase } from '@/db/useDatabase'
import { SLIDE_MS, useFluidSlide } from '@/hooks/useFluidSlide'
import { useStrings } from '@/i18n/useStrings'
import { getCoverage, getSlidePath, type SlideSpan, type SlotRect } from '@/lib/fluid'
import { useSettingsStore, type ColorSchemePreference } from '@/stores/settingsStore'
import { useAppTheme } from '@/theme/appTheme'
import { palettes } from '@/theme/palettes'
import { AppIconPicker } from './appIconPicker'

const SEGMENT_HEIGHT = 40
const SEGMENT_PADDING = 4
const SWATCH_SIZE = 40
const SWATCH_RING = 4
const modes: ColorSchemePreference[] = ['system', 'light', 'dark']

function useFluidSelection<T>(options: T[], value: T, onCommit: (value: T) => void) {

  const { rects, span, measureSlot, slideTo } = useFluidSlide(Math.max(0, options.indexOf(value)))
  const [selected, setSelected] = useState(value)
  const commit = useRef<ReturnType<typeof setTimeout> | null>(null)

  function select(next: T) {

    if (next === selected) return

    slideTo(options.indexOf(next))
    setSelected(next)

    if (commit.current) clearTimeout(commit.current)

    commit.current = setTimeout(() => onCommit(next), SLIDE_MS)

  }

  return { selected, select, rects, span, measureSlot }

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

type SegmentLabelProps = {

  label: string
  index: number
  rects: SharedValue<SlotRect[]>
  span: SharedValue<SlideSpan | null>

}

function SegmentLabel({ label, index, rects, span }: SegmentLabelProps) {

  const { fg, bg } = useAppTheme()
  const coveredStyle = useAnimatedStyle(() => ({ opacity: getCoverage(span.get(), rects.get()[index]) }))

  return (

    <View style={styles.segmentLabel}>
      <Text numberOfLines={1} style={[styles.segmentText, { color: fg }]}>{label}</Text>
      <Animated.Text numberOfLines={1} style={[styles.segmentText, styles.covered, { color: bg }, coveredStyle]}>{label}</Animated.Text>
    </View>
  )
}

function Segmented<T extends string>({ label, segments, value, onChange }: SegmentedProps<T>) {

  const { fg } = useAppTheme()
  const [width, setWidth] = useState(0)
  const { selected, select, rects, span, measureSlot } = useFluidSelection(segments.map((segment) => segment.value), value, onChange)
  const radius = SEGMENT_HEIGHT / 2
  const path = useDerivedValue(() => getSlidePath(span.get(), radius, SEGMENT_PADDING + radius))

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

      {segments.map((segment, index) => (

        <View key={segment.value} className="flex-1" onLayout={({ nativeEvent }) => measureSlot(index, nativeEvent.layout)}>
          <PressableScale
            role="radio"
            selected={segment.value === selected}
            accessibilityLabel={segment.label}
            onPress={() => select(segment.value)}
            className="h-10 flex-row items-center justify-center gap-2 px-3"
          >
            {segment.leading}
            <SegmentLabel label={segment.label} index={index} rects={rects} span={span} />
          </PressableScale>
        </View>

      ))}
    </View>
  )
}

function PaletteSwatches({ value, onChange }: { value: string, onChange: (paletteId: string) => void }) {

  const t = useStrings()
  const { fg } = useAppTheme()
  const [width, setWidth] = useState(0)
  const { selected, select, span, measureSlot } = useFluidSelection(palettes.map((palette) => palette.id as string), value, onChange)
  const radius = SWATCH_SIZE / 2 + SWATCH_RING
  const path = useDerivedValue(() => getSlidePath(span.get(), radius, radius))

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
            onLayout={({ nativeEvent }) => measureSlot(index, nativeEvent.layout)}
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

const styles = StyleSheet.create({

  segmentLabel: { flexShrink: 1 },
  segmentText: { fontSize: 14, fontWeight: '600' },
  covered: { position: 'absolute', top: 0, right: 0, left: 0 },

})