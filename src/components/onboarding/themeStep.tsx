import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { Easing, FadeIn, LinearTransition } from 'react-native-reanimated'
import { FadeLayer } from '@/components/fadeLayer'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { tapHaptic } from '@/lib/haptics'
import { disappear } from '@/lib/motion'
import { useSettingsStore, type ColorSchemePreference } from '@/stores/settingsStore'
import { useThemePreviewStore } from '@/stores/themePreviewStore'
import { getScheme, useAppTheme, type Scheme } from '@/theme/appTheme'
import { palettes } from '@/theme/palettes'
import { StepTitle } from './steps'

const STRIP_HEIGHT = 128
const modes: ColorSchemePreference[] = ['system', 'light', 'dark']
const stripTransition = LinearTransition.duration(240).easing(Easing.bezier(0.77, 0, 0.175, 1))

export function PaletteStrips({ onSelect }: { onSelect: (paletteId: string) => void }) {

  const t = useStrings()
  const { palette: selected, fg } = useAppTheme()

  return (

    <View accessibilityRole="radiogroup" accessibilityLabel={t.onboarding.theme.color} className="flex-row gap-2" style={{ height: STRIP_HEIGHT }}>
      {palettes.map((palette) => {

        const isSelected = palette.id === selected.id
        const { stops, glow } = palette.dark

        return (

          <Animated.View
            key={palette.id}
            layout={stripTransition}
            style={{

              flex: isSelected ? 3 : 1,
              borderRadius: 22,
              borderWidth: 2,
              borderColor: isSelected ? fg : 'transparent',
              overflow: 'hidden',
              backgroundImage: `linear-gradient(170deg, rgb(${glow}), ${stops[3]} 45%, ${stops[2]})`,

            }}
          >
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={t.palettes[palette.id]}
              accessibilityState={{ checked: isSelected }}
              hitSlop={4}
              className="flex-1 justify-between p-3"
              onPress={() => {

                tapHaptic()
                onSelect(palette.id)

              }}
            >
              {isSelected && (

                <Animated.View entering={FadeIn.delay(100).duration(140)} exiting={disappear} style={styles.stripLabel}>
                  <View style={styles.stripCheck}>
                    <Icon name="check" size={22} color={palette.ink.dark} />
                  </View>
                  <Text numberOfLines={1} className="text-base font-semibold" style={{ color: palette.ink.dark }}>
                    {t.palettes[palette.id]}
                  </Text>
                </Animated.View>

              )}
            </Pressable>
          </Animated.View>
        )
      })}
    </View>
  )
}

function AppPreview({ scheme }: { scheme: Scheme }) {

  const { palette } = useAppTheme()
  const { stops } = palette[scheme]
  const colors = getScheme(palette, scheme)
  const fg = `rgb(${colors.fg.join(', ')})`
  const bg = `rgb(${colors.bg.join(', ')})`

  return (

    <View style={[styles.preview, { backgroundImage: `linear-gradient(165deg, ${stops[0]}, ${stops[1]} 30%, ${stops[2]} 72%, ${stops[3]})` }]}>

      <View style={styles.previewHeader}>
        <View style={[styles.bar, { width: '40%', backgroundColor: fg }]} />
        <View style={[styles.previewOrb, { backgroundImage: `linear-gradient(white 15%, ${palette.accent} 75%)` }]} />
      </View>

      <View style={styles.previewText}>
        <View style={[styles.bar, styles.boldBar, { width: '85%', backgroundColor: fg }]} />
        <View style={[styles.bar, styles.boldBar, { width: '60%', backgroundColor: fg, opacity: 0.5 }]} />
        <View style={[styles.bar, styles.boldBar, { width: '72%', backgroundColor: fg, opacity: 0.5 }]} />
      </View>

      <View style={[styles.previewButton, { backgroundColor: fg }]}>
        <View style={[styles.bar, { width: '35%', backgroundColor: bg }]} />
      </View>

    </View>
  )
}

export function ModePicker() {

  const t = useStrings().onboarding.theme
  const { fg } = useAppTheme()
  const colorScheme = useSettingsStore((state) => state.colorScheme)
  const setColorScheme = useSettingsStore((state) => state.setColorScheme)

  return (

    <View accessibilityRole="radiogroup" accessibilityLabel={t.mode} className="flex-row gap-3">
      {modes.map((mode) => {

        const isSelected = mode === colorScheme

        return (

          <View key={mode} className="flex-1">
            <PressableScale role="radio" selected={isSelected} accessibilityLabel={t.modes[mode]} onPress={() => setColorScheme(mode)} className="items-center gap-2.5">

              <View style={styles.frame}>

                <FadeLayer isVisible={isSelected} style={{ borderWidth: 2, borderRadius: 24, borderColor: fg }} />

                <View style={styles.screen}>

                  <AppPreview scheme={mode === 'dark' ? 'dark' : 'light'} />

                  {mode === 'system' && (

                    <View style={styles.rightHalf}>
                      <View style={styles.rightHalfContent}>
                        <AppPreview scheme="dark" />
                      </View>
                    </View>

                  )}

                </View>
              </View>

              <View className="overflow-hidden rounded-full bg-bg/55 px-3 py-1">

                <Text numberOfLines={1} className="text-sm font-semibold text-fg">{t.modes[mode]}</Text>

                <FadeLayer isVisible={isSelected} className="items-center justify-center bg-fg">
                  <Text numberOfLines={1} className="text-sm font-semibold text-bg">{t.modes[mode]}</Text>
                </FadeLayer>

              </View>

            </PressableScale>
          </View>
        )
      })}
    </View>
  )
}

export function ThemeStep() {

  const t = useStrings().onboarding.theme
  const setPaletteId = useThemePreviewStore((state) => state.setPaletteId)

  return (

    <View className="gap-7">

      <StepTitle lead={t.lead}>{t.title}</StepTitle>

      <View className="gap-3">
        <Text className="text-sm font-semibold text-fg">{t.color}</Text>
        <PaletteStrips onSelect={setPaletteId} />
      </View>

      <View className="gap-3">
        <Text className="text-sm font-semibold text-fg">{t.mode}</Text>
        <ModePicker />
      </View>

    </View>
  )
}

const styles = StyleSheet.create({

  stripLabel: { flex: 1, justifyContent: 'space-between' },
  stripCheck: { alignSelf: 'flex-end' },
  frame: { width: '100%', aspectRatio: 0.62, padding: 5 },
  screen: { flex: 1, borderRadius: 18, overflow: 'hidden' },
  rightHalf: { position: 'absolute', top: 0, bottom: 0, right: 0, width: '50%', overflow: 'hidden' },
  rightHalfContent: { position: 'absolute', top: 0, bottom: 0, right: 0, width: '200%' },
  preview: { flex: 1, padding: 10 },
  previewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  previewOrb: { width: 16, height: 16, borderRadius: 8 },
  previewText: { flex: 1, justifyContent: 'center', gap: 5 },
  previewButton: { height: 20, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  bar: { height: 4, borderRadius: 2 },
  boldBar: { height: 7, borderRadius: 4 },

})