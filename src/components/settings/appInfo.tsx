import Constants from 'expo-constants'
import { Linking, StyleSheet, Text, View } from 'react-native'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { appVariant } from '@/lib/variant'
import { useAppTheme } from '@/theme/appTheme'

const REPOSITORY_URL = 'https://github.com/ImpulseDoes/mathness'

const YEAR = new Date().getFullYear()
const VERSION = Constants.expoConfig?.version ?? '0.0.0'
const COMMIT: unknown = Constants.expoConfig?.extra?.commit
const MODE = __DEV__ ? 'dev' : appVariant

export function AppInfo() {

  const t = useStrings().settings
  const { fg } = useAppTheme()
  const build = typeof COMMIT === 'string' ? `${MODE} (${COMMIT})` : MODE

  return (

    <View className="mt-14 items-center">
      <View accessible className="items-center gap-1">
        <Text className="text-sm text-fg/75">{t.tagline}</Text>
        <Text selectable className="mt-3 text-sm text-fg/75" style={styles.numbers}>{`${t.version(VERSION)} | ${build}`}</Text>
        <Text className="text-sm text-fg/75">{t.copyright(YEAR)}</Text>
      </View>

      <PressableScale
        accessibilityLabel={t.github}
        hitSlop={8}
        onPress={() => Linking.openURL(REPOSITORY_URL)}
        className="mt-5 h-12 w-12 items-center justify-center rounded-full bg-fg/10"
      >
        <Icon name="github" size={24} color={fg} />
      </PressableScale>
    </View>
  )
}

const styles = StyleSheet.create({

  numbers: { fontVariant: ['tabular-nums'] },

})