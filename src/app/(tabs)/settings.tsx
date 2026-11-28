import { TabScreen } from '@/components/tabScreen'
import { useStrings } from '@/i18n/useStrings'

export default function SettingsScreen() {

  const t = useStrings()

  return <TabScreen title={t.tabs.settings} />

}