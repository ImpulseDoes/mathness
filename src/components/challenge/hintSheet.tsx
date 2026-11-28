import { Text, View } from 'react-native'
import { Sheet, SHEET_PADDING, SHEET_RADIUS } from '@/components/sheet/sheet'
import { useStrings } from '@/i18n/useStrings'
import { hintTopics, type HintId } from '@/lib/challenge/hints'
import { TopicBadge } from './topicBadge'

function HintCard({ hint }: { hint: HintId }) {

  const t = useStrings()
  const { title, formula, note } = t.hints[hint]
  const topic = hintTopics[hint]

  return (

    <View className="gap-4 bg-bg/40 p-4" style={{ borderRadius: SHEET_RADIUS - SHEET_PADDING }}>

      <View className="flex-row items-center gap-3">

        <TopicBadge topic={topic} size={40} />

        <View className="flex-1">
          <Text accessibilityRole="header" className="text-[17px] font-bold leading-6 text-fg">{title}</Text>
          <Text className="text-sm text-fg/80">{t.topics[topic]}</Text>
        </View>

      </View>

      {formula && (

        <View className="rounded-2xl bg-fg/10 px-4 py-3">
          <Text className="text-center text-xl font-semibold leading-9 text-fg">{formula}</Text>
        </View>

      )}

      {note && <Text className="text-base leading-6 text-fg/80">{note}</Text>}

    </View>
  )
}

type HintSheetProps = {

  hints: HintId[]
  onClose: () => void

}

export function HintSheet({ hints, onClose }: HintSheetProps) {

  const t = useStrings().challenges

  return (

    <Sheet label={t.hints} onClose={onClose}>
      <View style={{ gap: SHEET_PADDING }}>
        {hints.map((hint) => <HintCard key={hint} hint={hint} />)}
      </View>
    </Sheet>
  )
}