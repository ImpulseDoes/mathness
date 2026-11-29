import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { LayoutAnimationConfig, useDerivedValue, ZoomIn } from 'react-native-reanimated'
import { FluidIndicator } from '@/components/fluidIndicator'
import { Icon } from '@/components/icon'
import type { Pager } from '@/hooks/usePager'
import { getFluidPath } from '@/lib/fluid'
import { appear, disappear, EASE_OUT, STATE_MS } from '@/lib/motion'
import { getFluidSpan } from '@/lib/pager'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'

const GAP = 6
const BADGE_SIZE = 20
const MARKER_HEIGHT = 8
const MARKER_RADIUS = MARKER_HEIGHT / 2

function ProgressMarker({ pager: { count, from, to, progress }, width }: { pager: Pager, width: number }) {

  const { fg } = useAppTheme()
  const step = (width + GAP) / count

  const path = useDerivedValue(() => {

    const { start, end } = getFluidSpan(from.get(), to.get(), progress.get())

    return getFluidPath(start * step + MARKER_RADIUS, end * step + step - GAP - MARKER_RADIUS, MARKER_RADIUS, MARKER_RADIUS, end - start)

  })

  return (

    <Animated.View entering={appear} exiting={disappear} style={styles.marker}>
      <FluidIndicator width={width} height={MARKER_HEIGHT} color={fg} path={path} />
    </Animated.View>
  )
}

type ChallengeProgressProps = {

  results: (boolean | undefined)[]
  label: string
  pager?: Pager

}

export function ChallengeProgress({ results, label, pager }: ChallengeProgressProps) {

  const { fg, bg, isDark } = useAppTheme()
  const [width, setWidth] = useState(0)

  return (

    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={styles.row}
      onLayout={({ nativeEvent: { layout } }) => setWidth(layout.width)}
    >

      {results.map((isCorrect, index) => (

        <View key={index} style={styles.step}>
          <Animated.View
            style={[

              styles.bar,
              {

                backgroundColor: isCorrect === undefined ? fg : getResultColor(isCorrect, isDark),
                opacity: isCorrect === undefined ? 0.2 : 1,
                transitionProperty: ['backgroundColor', 'opacity'],
                transitionDuration: STATE_MS,

              },

            ]}
          />
        </View>

      ))}

      {pager && width > 0 && <ProgressMarker pager={pager} width={width} />}

      <View style={[styles.row, StyleSheet.absoluteFill]}>
        <LayoutAnimationConfig skipEntering>
          {results.map((isCorrect, index) => {

            const color = getResultColor(isCorrect === true, isDark)

            return (

              <View key={index} style={styles.step}>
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

    </View>
  )
}

const styles = StyleSheet.create({

  row: { flexDirection: 'row', gap: GAP },
  step: { flex: 1, height: BADGE_SIZE, alignItems: 'center', justifyContent: 'center' },
  bar: { position: 'absolute', right: 0, left: 0, height: 6, borderRadius: 3 },
  marker: { position: 'absolute', top: (BADGE_SIZE - MARKER_HEIGHT) / 2, left: 0 },
  badge: { width: BADGE_SIZE, height: BADGE_SIZE, borderRadius: BADGE_SIZE / 2, alignItems: 'center', justifyContent: 'center' },

})