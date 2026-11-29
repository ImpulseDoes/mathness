import { EmptyState } from '@/components/emptyState'
import { TabScreen } from '@/components/tabScreen'
import { useStrings } from '@/i18n/useStrings'

export default function NotesScreen() {

  const { tabs, notes: t } = useStrings()

  return (

    <TabScreen title={tabs.notes}>
      <EmptyState icon="note" title={t.title} description={t.description} />
    </TabScreen>
  )
}