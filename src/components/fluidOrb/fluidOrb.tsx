import { Image, View } from 'react-native'
import Animated, { useReducedMotion } from 'react-native-reanimated'
import { appear, disappear } from '@/lib/motion'
import type { Orb } from '@/theme/orbs'
import { AnimatedOrb } from './animatedOrb'

type FluidOrbProps = {

  orb: Orb
  size: number
  animated?: boolean

}

export function FluidOrb({ orb, size, animated = false }: FluidOrbProps) {

  const isMotionReduced = useReducedMotion()

  return (

    <View style={{ width: size, height: size }}>

      <Image source={orb.image} fadeDuration={0} style={{ position: 'absolute', width: size, height: size }} />

      {animated && !isMotionReduced && (

        <Animated.View entering={appear} exiting={disappear}>
          <AnimatedOrb size={size} color={orb.color} />
        </Animated.View>

      )}

    </View>
  )
}