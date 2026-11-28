import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'react-native-reanimated'
import { FLUID_COLOR, STILL_TIME, hexToUnitRgb, type FluidOrbProps } from './shader'

const VERTEX = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const FRAGMENT = `
precision highp float;

uniform vec2 resolution;
uniform float time;
uniform vec3 color;

${FLUID_COLOR}

void main() {
  gl_FragColor = vec4(fluidColor(gl_FragCoord.xy / resolution, time, color), 1.0);
}
`

function createProgram(gl: WebGLRenderingContext) {

  const program = gl.createProgram()

  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {

    const shader = gl.createShader(type)!

    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)

  }

  gl.linkProgram(program)
  gl.useProgram(program)

  return program

}

export function FluidOrb({ size, color, animated = false }: FluidOrbProps) {

  const canvas = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()
  const isMoving = animated && !reducedMotion

  useEffect(() => {

    const gl = canvas.current?.getContext('webgl', { preserveDrawingBuffer: true })

    if (!gl) return

    const program = createProgram(gl)
    const buffer = gl.createBuffer()
    const time = gl.getUniformLocation(program, 'time')
    const position = gl.getAttribLocation(program, 'position')
    const { width, height } = gl.canvas
    const startedAt = performance.now()
    let frame = 0

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    gl.viewport(0, 0, width, height)
    gl.uniform2f(gl.getUniformLocation(program, 'resolution'), width, height)
    gl.uniform3fv(gl.getUniformLocation(program, 'color'), hexToUnitRgb(color))

    function render(now: number) {

      gl!.uniform1f(time, STILL_TIME + (now - startedAt) / 1000)
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)

      if (isMoving) frame = requestAnimationFrame(render)

    }

    render(startedAt)

    return () => {

      cancelAnimationFrame(frame)
      gl.deleteProgram(program)
      gl.deleteBuffer(buffer)

    }

  }, [size, color, isMoving])

  return <canvas ref={canvas} width={size * 2} height={size * 2} style={{ width: size, height: size, borderRadius: '50%' }} />

}