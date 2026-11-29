import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { LinearTransition } from 'react-native-reanimated'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { appIcon, appIconImages } from '@/lib/appIcon'
import { appear, disappear, EASE_OUT } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'

const ICON_SIZE = 64
const RESIZE = LinearTransition.duration(260).easing(EASE_OUT)

export function AppIconPicker() {

  const { settings: t, palettes } = useStrings()
  const { fg } = useAppTheme()
  const [icons] = useState(() => (appIcon?.getIcons() ?? []).filter((id) => id in appIconImages))
  const [current, setCurrent] = useState(() => appIcon?.getIcon() ?? icons[0] ?? null)
  const [isExpanded, setExpanded] = useState(false)

  if (!appIcon || icons.length < 2) return null

  const shown = isExpanded ? icons : icons.filter((id) => id === current)

  function select(id: string) {

    if (id === current || !appIcon?.setIcon(id)) return

    setCurrent(id)

  }

  function getLabel(id: string) {

    return id in palettes ? palettes[id as keyof typeof palettes] : t.iconNightly

  }

  return (

    <Animated.View layout={RESIZE} style={styles.card}>
      <View className="overflow-hidden rounded-3xl bg-bg/55 p-4">
        <Text className="text-lg font-semibold text-fg">{t.appIcon}</Text>
        <Text className="text-sm text-fg/80">{t.appIconHint}</Text>

        <View accessibilityRole="radiogroup" className="mt-4 flex-row flex-wrap justify-center gap-y-4">
          {shown.map((id) => {

            const isSelected = id === current

            return (

              <Animated.View key={id} entering={appear} exiting={disappear} layout={RESIZE} style={styles.cell}>
                <PressableScale
                  role="radio"
                  selected={isSelected}
                  accessibilityLabel={getLabel(id)}
                  onPress={() => select(id)}
                  className="items-center gap-1.5"
                >
                  <View className={`rounded-[24px] border-2 p-1 ${isSelected ? 'border-fg' : 'border-transparent'}`}>
                    <Image source={appIconImages[id]} style={{ width: ICON_SIZE, height: ICON_SIZE, borderRadius: 18 }} />
                  </View>

                  <Text className={`text-sm ${isSelected ? 'font-semibold text-fg' : 'text-fg/75'}`}>{getLabel(id)}</Text>
                </PressableScale>
              </Animated.View>

            )

          })}
        </View>

        <Animated.View layout={RESIZE} style={styles.toggle}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: isExpanded }}
            onPress={() => setExpanded((value) => !value)}
            hitSlop={8}
            className="flex-row items-center gap-1 rounded-full px-3 py-1.5 active:bg-fg/10"
          >
            <Text className="text-sm font-semibold text-fg/80">{isExpanded ? t.showLess : t.showMore}</Text>
            <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={16} color={fg} />
          </Pressable>
        </Animated.View>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({

  card: { overflow: 'hidden', borderRadius: 24 },
  cell: { width: '33.333%', alignItems: 'center' },
  toggle: { marginTop: 12, alignItems: 'center' },

})