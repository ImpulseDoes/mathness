import { EmptyState } from '@/components/emptyState'
import { TabScreen } from '@/components/tabScreen'
import { useStrings } from '@/i18n/useStrings'

export default function SessionsScreen() {

  const { tabs, sessions: t } = useStrings()

  return (

    <TabScreen title={tabs.sessions}>
      <EmptyState icon="timer" title={t.title} description={t.description} />
    </TabScreen>
  )
}