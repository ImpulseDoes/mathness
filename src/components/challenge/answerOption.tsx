import { Text, View } from 'react-native'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'

const LETTERS = ['A', 'B', 'C', 'D']

type AnswerOptionProps = {

  index: number
  text: string
  isSelected: boolean
  isRevealed: boolean
  isCorrect: boolean
  onSelect: () => void

}

export function AnswerOption({ index, text, isSelected, isRevealed, isCorrect, onSelect }: AnswerOptionProps) {

  const t = useStrings().challenges
  const { bg, isDark } = useAppTheme()
  const hasResult = isRevealed && (isCorrect || isSelected)
  const resultColor = getResultColor(isCorrect, isDark)
  const label = `${LETTERS[index]}, ${text}`

  return (

    <PressableScale
      disabled={isRevealed}
      selected={isSelected}
      accessibilityLabel={hasResult ? `${label}, ${isCorrect ? t.correctAnswer : t.wrongAnswer}` : label}
      onPress={onSelect}
    >
      <View
        className={`min-h-16 flex-row items-center gap-4 rounded-3xl border px-4 py-3 ${isSelected ? 'border-fg bg-fg/20' : 'border-fg/10 bg-fg/10'}`}
        style={hasResult ? { borderColor: resultColor, backgroundColor: `${resultColor}33` } : { opacity: isRevealed ? 0.6 : 1 }}
      >

        <View
          className={`h-9 w-9 items-center justify-center rounded-full ${isSelected ? 'bg-fg' : 'bg-fg/10'}`}
          style={hasResult && { backgroundColor: resultColor }}
        >
          {hasResult
            ? <Icon name={isCorrect ? 'check' : 'close'} size={20} color={bg} />
            : <Text className={`text-base font-bold ${isSelected ? 'text-bg' : 'text-fg'}`}>{LETTERS[index]}</Text>}
        </View>

        <Text className="flex-1 text-lg font-semibold text-fg">{text}</Text>

      </View>
    </PressableScale>
  )
}