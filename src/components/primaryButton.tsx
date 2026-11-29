import { ActivityIndicator, StyleSheet, View } from 'react-native'
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated'
import { appear, disappear, STATE_MS } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { FadeLayer } from './fadeLayer'
import { PressableScale } from './pressableScale'

type PrimaryButtonProps = {

  label: string
  disabled?: boolean
  isLoading?: boolean
  onPressIn?: () => void
  onPress: () => void

}

export function PrimaryButton({ label, disabled = false, isLoading = false, onPressIn, onPress }: PrimaryButtonProps) {

  const { fgMuted, bg } = useAppTheme()
  const isActive = !disabled || isLoading

  return (

    <PressableScale disabled={disabled || isLoading} accessibilityLabel={label} onPressIn={onPressIn} onPress={onPress}>
      <View className="h-16 overflow-hidden rounded-3xl bg-fg/20">

        <FadeLayer isVisible={isActive} className="bg-fg" />

        <LayoutAnimationConfig skipEntering>
          <Animated.View key={label} entering={appear} exiting={disappear} style={styles.content}>

            {isLoading && <ActivityIndicator color={bg} />}

            <Animated.Text
              style={[styles.label, { color: isActive ? bg : fgMuted, transitionProperty: 'color', transitionDuration: STATE_MS }]}
            >
              {label}
            </Animated.Text>

          </Animated.View>
        </LayoutAnimationConfig>

      </View>
    </PressableScale>
  )
}

const styles = StyleSheet.create({

  content: { ...StyleSheet.absoluteFill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  label: { fontSize: 18, fontWeight: '600' },

})