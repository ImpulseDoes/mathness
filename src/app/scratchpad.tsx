import { Redirect, router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { GrainyGradient } from '@/components/grainyGradient'
import { Scratchpad } from '@/components/scratchpad/scratchpad'
import { useIntroReveal } from '@/hooks/useIntroReveal'
import { useStrings } from '@/i18n/useStrings'
import { createDailyChallenge } from '@/lib/challenge/daily'
import { noteKey } from '@/stores/notesStore'
import { useSessionStore } from '@/stores/sessionStore'

function close() {

  if (router.canGoBack()) router.back()
  else router.replace('/challenges')

}

export default function ScratchpadScreen() {

  const t = useStrings()
  const { date = '', slot } = useLocalSearchParams<{ date?: string, slot?: string }>()
  const isRevealed = useIntroReveal()
  const accountId = useSessionStore((state) => state.activeAccountId)
  const problem = createDailyChallenge(date, t.problems)[Number(slot)]

  if (!problem || !date || accountId === null) return <Redirect href="/challenges" />

  return (

    <View className="flex-1 bg-bg">
      <GrainyGradient />
      {isRevealed && <Scratchpad noteKey={noteKey(date, accountId, Number(slot))} problem={problem} onClose={close} />}
    </View>
  )
}