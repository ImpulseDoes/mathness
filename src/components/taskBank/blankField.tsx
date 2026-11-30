import { Text, TextInput, View } from 'react-native'
import { MathText } from '@/components/math/mathText'
import { useStrings } from '@/i18n/useStrings'
import { toPlainText } from '@/lib/latex/plainText'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'

type BlankFieldProps = {

  text: string
  value: string
  accepted: string
  isCorrect: boolean
  isRevealed: boolean
  isLast: boolean
  onChange: (value: string) => void
  onSubmit: () => void

}

export function BlankField({ text, value, accepted, isCorrect, isRevealed, isLast, onChange, onSubmit }: BlankFieldProps) {

  const t = useStrings().taskBank
  const { fgMuted, isDark } = useAppTheme()
  const resultColor = getResultColor(isCorrect, isDark)
  const label = text.trim() || t.answerLabel

  return (

    <View className="gap-3">

      <MathText text={label} size={17} />

      <TextInput
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        editable={!isRevealed}
        placeholder={t.answerPlaceholder}
        placeholderTextColor={fgMuted}
        accessibilityLabel={toPlainText(label)}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        keyboardAppearance={isDark ? 'dark' : 'light'}
        returnKeyType={isLast ? 'done' : 'next'}
        submitBehavior={isLast ? 'blurAndSubmit' : 'submit'}
        className="rounded-3xl border border-fg/15 bg-bg/55 px-5 py-4 text-lg text-fg"
        style={isRevealed ? { borderColor: resultColor, borderWidth: 1.5 } : undefined}
      />

      {isRevealed && !isCorrect && (

        <Text className="text-base font-semibold" style={{ color: getResultColor(true, isDark) }}>{t.acceptedAnswer(accepted)}</Text>

      )}

    </View>
  )
}