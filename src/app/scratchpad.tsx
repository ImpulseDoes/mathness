import { Redirect, useLocalSearchParams } from 'expo-router'
import { SlideScreen } from '@/components/overlay/slideScreen'
import { Scratchpad } from '@/components/scratchpad/scratchpad'
import { useChallenge } from '@/hooks/useChallenge'
import { useIntroReveal } from '@/hooks/useIntroReveal'
import { useOverlay } from '@/hooks/useOverlay'
import { noteKey } from '@/stores/notesStore'
import { useSessionStore } from '@/stores/sessionStore'

export default function ScratchpadScreen() {

  const { date = '', slot } = useLocalSearchParams<{ date?: string, slot?: string }>()
  const isRevealed = useIntroReveal()
  const accountId = useSessionStore((state) => state.activeAccountId)
  const overlay = useOverlay({ fallback: '/challenges' })
  const { problems, isLoading } = useChallenge(date)
  const problem = problems[Number(slot)]

  if (isLoading) return null
  if (!problem || !date || accountId === null) return <Redirect href="/challenges" />

  return (

    <SlideScreen overlay={overlay}>
      {isRevealed && <Scratchpad noteKey={noteKey(date, accountId, Number(slot))} problem={problem} onClose={overlay.close} />}
    </SlideScreen>
  )
}