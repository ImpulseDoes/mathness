import { Canvas, Circle, Shader, Skia, useClock } from '@shopify/react-native-skia'
import { useDerivedValue, useReducedMotion } from 'react-native-reanimated'
import { FLUID_COLOR, STILL_TIME, hexToUnitRgb, type FluidOrbProps } from './shader'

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

function orbUniforms(size: number, color: string, time: number) {

  return { resolution: [size, size], color: hexToUnitRgb(color), time }

}

function AnimatedShader({ size, color }: FluidOrbProps) {

  const clock = useClock()
  const still = orbUniforms(size, color, STILL_TIME)
  const uniforms = useDerivedValue(() => ({ ...still, time: STILL_TIME + clock.get() / 1000 }))

  return <Shader source={source} uniforms={uniforms} />

}

export function FluidOrb({ size, color, animated = false }: FluidOrbProps) {

  const reducedMotion = useReducedMotion()

  return (

    <Canvas style={{ width: size, height: size }}>
      <Circle cx={size / 2} cy={size / 2} r={size / 2}>
        {animated && !reducedMotion ? <AnimatedShader size={size} color={color} /> : <Shader source={source} uniforms={orbUniforms(size, color, STILL_TIME)} />}
      </Circle>
    </Canvas>
  )
}