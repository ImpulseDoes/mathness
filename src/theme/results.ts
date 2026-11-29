const colors = {

  dark: { correct: '#4ade80', wrong: '#fca5a5' },
  light: { correct: '#166534', wrong: '#b91c1c' },

}

export function getResultColor(isCorrect: boolean, isDark: boolean) {

  return (isDark ? colors.dark : colors.light)[isCorrect ? 'correct' : 'wrong']

}

export function getErrorColor(isDark: boolean) {

  return getResultColor(false, isDark)

}