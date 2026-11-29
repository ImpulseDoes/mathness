import { Image } from 'expo-image'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { appIcon, appIconImages } from '@/lib/appIcon'

const ICON_SIZE = 60

export function AppIconPicker() {

  const { settings: t, palettes } = useStrings()
  const [icons] = useState(() => (appIcon?.getIcons() ?? []).filter((id) => id in appIconImages))
  const [current, setCurrent] = useState(() => appIcon?.getIcon() ?? null)

  if (!appIcon || icons.length < 2) return null

  function select(id: string) {

    if (id === current || !appIcon?.setIcon(id)) return

    setCurrent(id)

  }

  function getLabel(id: string) {

    return id in palettes ? palettes[id as keyof typeof palettes] : t.iconNightly

  }

  return (

    <View className="gap-4 rounded-3xl bg-bg/55 p-4">
      <View>
        <Text className="text-lg font-semibold text-fg">{t.appIcon}</Text>
        <Text className="text-sm text-fg/80">{t.appIconHint}</Text>
      </View>

      <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-3">
        {icons.map((id) => {

          const isSelected = id === current

          return (

            <PressableScale
              key={id}
              role="radio"
              selected={isSelected}
              accessibilityLabel={getLabel(id)}
              onPress={() => select(id)}
              className={`rounded-[22px] border-2 p-1 ${isSelected ? 'border-fg' : 'border-transparent'}`}
            >
              <Image source={appIconImages[id]} style={{ width: ICON_SIZE, height: ICON_SIZE, borderRadius: 18 }} />
            </PressableScale>

          )

        })}
      </View>
    </View>
  )
}