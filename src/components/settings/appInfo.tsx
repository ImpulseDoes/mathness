import Constants from 'expo-constants'
import { StyleSheet, Text, View } from 'react-native'
import { useStrings } from '@/i18n/useStrings'
import { appVariant } from '@/lib/variant'

const YEAR = new Date().getFullYear()
const VERSION = Constants.expoConfig?.version ?? '0.0.0'
const COMMIT: unknown = Constants.expoConfig?.extra?.commit
const MODE = __DEV__ ? 'dev' : appVariant

export function AppInfo() {

  const t = useStrings().settings
  const build = typeof COMMIT === 'string' ? `${MODE} (${COMMIT})` : MODE

  return (

    <View accessible className="mt-14 items-center gap-1">
      <Text className="text-sm text-fg/75">{t.tagline}</Text>
      <Text selectable className="mt-3 text-sm text-fg/75" style={styles.numbers}>{`${t.version(VERSION)} | ${build}`}</Text>
      <Text className="text-sm text-fg/75">{t.copyright(YEAR)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({

  numbers: { fontVariant: ['tabular-nums'] },

})