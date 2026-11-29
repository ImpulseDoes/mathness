import { StyleSheet, View } from 'react-native'
import Animated, { LayoutAnimationConfig, ZoomIn } from 'react-native-reanimated'
import { Icon } from '@/components/icon'
import { EASE_OUT, STATE_MS } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'

const BADGE_SIZE = 20

type ChallengeProgressProps = {

  results: (boolean | undefined)[]
  current?: number
  label: string

}

export function ChallengeProgress({ results, current, label }: ChallengeProgressProps) {

  const { fg, bg, isDark } = useAppTheme()

  return (

    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} className="flex-row gap-1.5">
      <LayoutAnimationConfig skipEntering>
        {results.map((isCorrect, index) => {

          const color = isCorrect === undefined ? fg : getResultColor(isCorrect, isDark)

          return (

            <View key={index} style={styles.step}>

              <Animated.View
                style={[

                  styles.bar,
                  {

                    backgroundColor: color,
                    opacity: isCorrect !== undefined || index === current ? 1 : 0.2,
                    transitionProperty: ['backgroundColor', 'opacity'],
                    transitionDuration: STATE_MS,

                  },

                ]}
              />

              {isCorrect !== undefined && (

                <Animated.View
                  entering={ZoomIn.duration(220).easing(EASE_OUT)}
                  style={[styles.badge, { backgroundColor: isCorrect ? bg : color }]}
                >
                  <Icon name={isCorrect ? 'check' : 'close'} size={isCorrect ? BADGE_SIZE + 2 : 12} color={isCorrect ? color : bg} />
                </Animated.View>

              )}

            </View>

          )

        })}
      </LayoutAnimationConfig>
    </View>
  )
}

const styles = StyleSheet.create({

  step: { flex: 1, height: BADGE_SIZE, alignItems: 'center', justifyContent: 'center' },
  bar: { position: 'absolute', right: 0, left: 0, height: 6, borderRadius: 3 },
  badge: { width: BADGE_SIZE, height: BADGE_SIZE, borderRadius: BADGE_SIZE / 2, alignItems: 'center', justifyContent: 'center' },

})