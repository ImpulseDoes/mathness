import { Canvas, Circle, Shader, Skia } from '@shopify/react-native-skia'
import { useIsFocused } from 'expo-router'
import { useEffect } from 'react'
import { useDerivedValue, useFrameCallback, useSharedValue } from 'react-native-reanimated'
import { isPagerMoving } from '@/lib/screenMotion'
import { useOverlayStore } from '@/stores/overlayStore'
import { FLUID_COLOR, STILL_TIME, hexToUnitRgb, type AnimatedOrbProps } from './shader'

const FRAME_MS = 32
const MAX_STEP_MS = 100
const RESET_DELAY_MS = 600

const source = Skia.RuntimeEffect.Make(`
uniform float2 resolution;
uniform float time;
uniform float3 color;

${FLUID_COLOR}

half4 main(float2 position) {
  vec2 uv = position / resolution;
  return half4(half3(fluidColor(vec2(uv.x, 1.0 - uv.y), time, color)), 1.0);
}
`)!

export function AnimatedOrb({ size, color }: AnimatedOrbProps) {

  const isCovered = useOverlayStore((state) => state.isTaskOpen || state.isBankOpen)
  const isPlaying = useIsFocused() && !isCovered
  const rgb = hexToUnitRgb(color)
  const time = useSharedValue(STILL_TIME)
  const pending = useSharedValue(0)
  const uniforms = useDerivedValue(() => ({ resolution: [size, size], color: rgb, time: time.get() }))

  const frames = useFrameCallback(({ timeSincePreviousFrame }) => {

    if (isPagerMoving.get()) return

    const elapsed = pending.get() + Math.min(timeSincePreviousFrame ?? 0, MAX_STEP_MS)

    if (elapsed < FRAME_MS) {

      pending.set(elapsed)

      return

    }

    pending.set(0)
    time.set(time.get() + elapsed / 1000)

  }, false)

  useEffect(() => {

    frames.setActive(isPlaying)

    if (isPlaying) return

    const timer = setTimeout(() => time.set(STILL_TIME), RESET_DELAY_MS)

    return () => clearTimeout(timer)

  }, [isPlaying, frames, time])

  return (

    <Canvas style={{ width: size, height: size }}>
      <Circle cx={size / 2} cy={size / 2} r={size / 2}>
        <Shader source={source} uniforms={uniforms} />
      </Circle>
    </Canvas>
  )
}