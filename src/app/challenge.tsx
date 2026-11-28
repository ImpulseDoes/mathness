import { Redirect, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { ChallengeSession } from '@/components/challenge/challengeSession'
import { GrainyGradient } from '@/components/grainyGradient'
import { useActiveAccount } from '@/hooks/useActiveAccount'
import { useIntroReveal } from '@/hooks/useIntroReveal'
import { useToday } from '@/hooks/useToday'
import { CHALLENGE_SIZE } from '@/lib/challenge/daily'

export default function ChallengeScreen() {

  const { slot } = useLocalSearchParams<{ slot?: string }>()
  const { account, isLoading } = useActiveAccount()
  const isRevealed = useIntroReveal()
  const today = useToday()
  const slotIndex = Number(slot)
  const initialSlot = Number.isInteger(slotIndex) && slotIndex >= 0 && slotIndex < CHALLENGE_SIZE ? slotIndex : 0

  if (!account && !isLoading) return <Redirect href="/" />

  return (

    <View className="flex-1 bg-bg">
      <GrainyGradient />
      {account && isRevealed && (

        <ChallengeSession key={`${account.id}/${today}`} accountId={account.id} date={today} initialSlot={initialSlot} />

      )}
    </View>
  )
}