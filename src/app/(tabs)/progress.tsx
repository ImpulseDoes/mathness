import { TabScreen } from '@/components/tabScreen'
import { useStrings } from '@/i18n/useStrings'

export default function ProgressScreen() {

  const t = useStrings()

  return <TabScreen title={t.tabs.progress} />

}