import { useEffect, useEffectEvent, useState } from 'react'
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { Icon } from '@/components/icon'
import { tapHaptic } from '@/lib/haptics'
import { EASE_OUT } from '@/lib/motion'
import { noteColors } from '@/theme/noteColors'

const PARTICLE_COUNT = 14
const BURST_MS = 720
const JELLY = { damping: 7, stiffness: 320 }
const confettiColors = [noteColors.orange, noteColors.yellow, noteColors.green, noteColors.blue, noteColors.pink, '#ff5a7a']

type ParticleProps = {

  index: number
  reach: number
  progress: SharedValue<number>

}

function Particle({ index, reach, progress }: ParticleProps) {

  const angle = (index / PARTICLE_COUNT) * Math.PI * 2 + Math.sin(index * 12.9898) * 0.35
  const distance = reach * (0.75 + ((Math.sin(index * 78.233) + 1) / 2) * 0.5)
  const isStrip = index % 3 !== 0
  const spin = (index % 2 === 0 ? 1 : -1) * (240 + index * 20)

  const style = useAnimatedStyle(() => {

    const p = progress.get()
    const travel = 1 - (1 - p) ** 3

    return {

      opacity: p === 0 ? 0 : 1 - p ** 2,
      transform: [

        { translateX: Math.cos(angle) * distance * travel },
        { translateY: Math.sin(angle) * distance * travel + reach * 0.45 * p ** 2 },
        { rotate: `${angle * 57.3 + spin * p}deg` },
        { scale: 1 - p * 0.4 },

      ],

    }

  })

  return <Animated.View style={[isStrip ? styles.strip : styles.dot, { backgroundColor: confettiColors[index % confettiColors.length] }, style]} />

}

function Burst({ size, onDone }: { size: number, onDone: () => void }) {

  const progress = useSharedValue(0)
  const wave = useSharedValue(0)

  const finish = useEffectEvent(onDone)

  useEffect(() => {

    function end() {

      finish()

    }

    progress.set(withTiming(1, { duration: BURST_MS, easing: EASE_OUT }, (finished) => {

      if (finished) scheduleOnRN(end)

    }))
    wave.set(withTiming(1, { duration: BURST_MS * 0.6, easing: EASE_OUT }))

  }, [progress, wave])

  const waveStyle = useAnimatedStyle(() => ({

    opacity: wave.get() === 0 ? 0 : 0.45 * (1 - wave.get()),
    transform: [{ scale: 0.4 + wave.get() * 1.3 }],

  }))

  return (

    <View pointerEvents="none" style={[styles.burst, { width: size, height: size }]}>
      <Animated.View style={[styles.wave, { width: size, height: size, borderRadius: size / 2 }, waveStyle]} />
      {Array.from({ length: PARTICLE_COUNT }, (_, index) => <Particle key={index} index={index} reach={size * 1.1} progress={progress} />)}
    </View>
  )
}

type LikeButtonProps = {

  isLiked: boolean
  label: string
  size: number
  iconSize: number
  iconColor: string
  style?: ViewStyle
  onToggle: () => void

}

export function LikeButton({ isLiked, label, size, iconSize, iconColor, style, onToggle }: LikeButtonProps) {

  const [burst, setBurst] = useState(0)
  const [isBursting, setIsBursting] = useState(false)
  const scaleX = useSharedValue(1)
  const scaleY = useSharedValue(1)
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: scaleX.get() }, { scaleY: scaleY.get() }] }))

  function press() {

    tapHaptic()

    if (isLiked) {

      scaleX.set(withSequence(withTiming(0.8, { duration: 90 }), withSpring(1, JELLY)))
      scaleY.set(withSequence(withTiming(0.8, { duration: 90 }), withSpring(1, JELLY)))

    } else {

      setBurst(burst + 1)
      setIsBursting(true)
      scaleX.set(withSequence(withTiming(1.35, { duration: 100 }), withSpring(1, JELLY)))
      scaleY.set(withSequence(withTiming(0.7, { duration: 100 }), withSpring(1, JELLY)))

    }

    onToggle()

  }

  return (

    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isLiked }}
      hitSlop={4}
      onPress={press}
      style={[{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      {isBursting && <Burst key={burst} size={size} onDone={() => setIsBursting(false)} />}
      <Animated.View style={heartStyle}>
        <Icon name={isLiked ? 'heart' : 'heartOutline'} size={iconSize} color={iconColor} />
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({

  burst: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  wave: { position: 'absolute', backgroundColor: '#ff5a7a' },
  strip: { position: 'absolute', width: 8, height: 3.5, borderRadius: 2 },
  dot: { position: 'absolute', width: 5, height: 5, borderRadius: 2.5 },

})