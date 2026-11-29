import { Redirect, useLocalSearchParams } from 'expo-router'
import { SlideScreen } from '@/components/overlay/slideScreen'
import { Scratchpad } from '@/components/scratchpad/scratchpad'
import { useIntroReveal } from '@/hooks/useIntroReveal'
import { useOverlay } from '@/hooks/useOverlay'
import { useStrings } from '@/i18n/useStrings'
import { createDailyChallenge } from '@/lib/challenge/daily'
import { noteKey } from '@/stores/notesStore'
import { useSessionStore } from '@/stores/sessionStore'

export default function ScratchpadScreen() {

  const t = useStrings()
  const { date = '', slot } = useLocalSearchParams<{ date?: string, slot?: string }>()
  const isRevealed = useIntroReveal()
  const accountId = useSessionStore((state) => state.activeAccountId)
  const overlay = useOverlay({ fallback: '/challenges' })
  const problem = createDailyChallenge(date, t.problems)[Number(slot)]

  if (!problem || !date || accountId === null) return <Redirect href="/challenges" />

  return (

    <SlideScreen overlay={overlay}>
      {isRevealed && <Scratchpad noteKey={noteKey(date, accountId, Number(slot))} problem={problem} onClose={overlay.close} />}
    </SlideScreen>
  )
}