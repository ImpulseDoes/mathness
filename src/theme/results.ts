const colors = {

  dark: { correct: '#4ade80', wrong: '#f87171' },
  light: { correct: '#15803d', wrong: '#b91c1c' },

}

export function getResultColor(isCorrect: boolean, isDark: boolean) {

  return (isDark ? colors.dark : colors.light)[isCorrect ? 'correct' : 'wrong']

}