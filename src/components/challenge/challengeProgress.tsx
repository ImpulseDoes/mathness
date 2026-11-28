import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'

type ChallengeProgressProps = {

  results: (boolean | undefined)[]
  current?: number
  label: string

}

export function ChallengeProgress({ results, current, label }: ChallengeProgressProps) {

  const { fg, isDark } = useAppTheme()

  return (

    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} className="flex-row gap-1.5">
      {results.map((isCorrect, index) => (

        <Animated.View
          key={index}
          style={{

            flex: 1,
            height: 6,
            borderRadius: 3,
            backgroundColor: isCorrect === undefined ? fg : getResultColor(isCorrect, isDark),
            opacity: isCorrect !== undefined || index === current ? 1 : 0.2,
            transitionProperty: ['backgroundColor', 'opacity'],
            transitionDuration: 200,

          }}
        />

      ))}
    </View>
  )
}