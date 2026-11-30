import { StyleSheet, Text, View } from 'react-native'
import { FadeLayer } from '@/components/fadeLayer'
import { Icon } from '@/components/icon'
import { MathText } from '@/components/math/mathText'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'

type StatementRowProps = {

  index: number
  text: string
  value: boolean | null
  answer: boolean
  isRevealed: boolean
  onChange: (value: boolean) => void

}

type ChoiceProps = {

  label: string
  isTrue: boolean
  isSelected: boolean
  isAnswer: boolean
  isRevealed: boolean
  onPress: () => void

}

function TruthChoice({ label, isTrue, isSelected, isAnswer, isRevealed, onPress }: ChoiceProps) {

  const t = useStrings().taskBank
  const { fg, bg, isDark } = useAppTheme()
  const hasResult = isRevealed && (isAnswer || isSelected)
  const resultColor = getResultColor(isAnswer, isDark)

  return (

    <View className="flex-1" style={{ opacity: isRevealed && !hasResult ? 0.6 : 1 }}>
      <PressableScale
        role="radio"
        selected={isSelected}
        disabled={isRevealed}
        accessibilityLabel={hasResult ? `${label}, ${isAnswer ? t.correct : t.wrong}` : label}
        onPress={onPress}
      >
        <View className="h-14 flex-row items-center justify-center gap-2 overflow-hidden rounded-2xl bg-bg/55 px-4">

          <View className="absolute inset-0 rounded-2xl border border-fg/15" />
          <FadeLayer isVisible={isSelected && !hasResult} className="rounded-2xl bg-fg" />
          <FadeLayer isVisible={hasResult} className="rounded-2xl border" style={{ borderColor: resultColor, backgroundColor: `${resultColor}33` }} />

          <Icon name={hasResult ? (isAnswer ? 'check' : 'close') : isTrue ? 'check' : 'close'} size={20} color={hasResult ? resultColor : isSelected ? bg : fg} />
          <Text className="text-base font-semibold" style={{ color: isSelected && !hasResult ? bg : fg }}>{label}</Text>

        </View>
      </PressableScale>
    </View>
  )
}

export function StatementRow({ index, text, value, answer, isRevealed, onChange }: StatementRowProps) {

  const t = useStrings().taskBank

  return (

    <View className="gap-4 rounded-3xl border border-fg/10 bg-bg/55 p-4">

      <View className="flex-row items-start gap-3">

        <View className="items-center justify-center rounded-full bg-fg/10" style={styles.badge}>
          <Text className="text-sm font-bold text-fg" style={styles.badgeText}>{index + 1}</Text>
        </View>

        <View className="flex-1">
          <MathText text={text} size={17} />
        </View>

      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel={t.statement(index + 1)} className="flex-row gap-3">
        {[true, false].map((option) => (

          <TruthChoice
            key={String(option)}
            label={option ? t.statementTrueLabel : t.statementFalseLabel}
            isTrue={option}
            isSelected={value === option}
            isAnswer={option === answer}
            isRevealed={isRevealed}
            onPress={() => onChange(option)}
          />

        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({

  badge: { width: 26, height: 26, flexShrink: 0 },
  badgeText: { lineHeight: 18, includeFontPadding: false },

})