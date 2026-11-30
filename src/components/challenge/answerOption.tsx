import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { FadeLayer } from '@/components/fadeLayer'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { STATE_MS } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

type AnswerOptionProps = {

  index: number
  text: string
  content?: ReactNode
  isSelected: boolean
  isRevealed: boolean
  isCorrect: boolean
  onSelect: () => void

}

export function AnswerOption({ index, text, content, isSelected, isRevealed, isCorrect, onSelect }: AnswerOptionProps) {

  const t = useStrings().challenges
  const { bg, isDark } = useAppTheme()
  const hasResult = isRevealed && (isCorrect || isSelected)
  const isDimmed = isRevealed && !hasResult
  const resultColor = getResultColor(isCorrect, isDark)
  const label = `${LETTERS[index]}, ${text}`

  return (

    <PressableScale
      role="radio"
      disabled={isRevealed}
      selected={isSelected}
      accessibilityLabel={hasResult ? `${label}, ${isCorrect ? t.correctAnswer : t.wrongAnswer}` : label}
      onPress={onSelect}
    >
      <Animated.View style={{ opacity: isDimmed ? 0.6 : 1, transitionProperty: 'opacity', transitionDuration: STATE_MS }}>
        <View className="min-h-16 flex-row items-center gap-4 rounded-3xl bg-bg/55 px-4 py-3">

          <View className="absolute inset-0 rounded-3xl border border-fg/10" />
          <FadeLayer isVisible={isSelected && !hasResult} className="rounded-3xl border border-fg bg-fg/10" />
          <FadeLayer isVisible={hasResult} className="rounded-3xl border" style={{ borderColor: resultColor, backgroundColor: `${resultColor}33` }} />

          <View className="h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-fg/10">

            <Text className="text-base font-bold text-fg">{LETTERS[index]}</Text>

            <FadeLayer isVisible={isSelected} className="items-center justify-center bg-fg">
              <Text className="text-base font-bold text-bg">{LETTERS[index]}</Text>
            </FadeLayer>

            <FadeLayer isVisible={hasResult} className="items-center justify-center" style={{ backgroundColor: resultColor }}>
              <Icon name={isCorrect ? 'check' : 'close'} size={20} color={bg} />
            </FadeLayer>

          </View>

          {content ? <View className="flex-1">{content}</View> : <Text className="flex-1 text-lg font-semibold text-fg">{text}</Text>}

        </View>
      </Animated.View>
    </PressableScale>
  )
}