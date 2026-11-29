import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { palettes } from '../src/theme/palettes'

const ROOT = join(__dirname, '..')
const CANVAS_KIT = join(ROOT, 'node_modules/canvaskit-wasm/bin/full')
const OUT = join(ROOT, 'assets/appIcons')
const SOURCE = 1024
const ADAPTIVE = 432
const LEGACY = 192
const GRAIN_KEPT = 0.6
const BLUR_RADIUS = 6

type Rgb = [number, number, number]

function hexToRgb(hex: string): Rgb {

  const value = parseInt(hex.slice(1), 16)

  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]

}

function sampleRamp(ramp: Rgb[], t: number): Rgb {

  const position = Math.min(0.9999, Math.max(0, t)) * (ramp.length - 1)
  const index = Math.floor(position)
  const local = position - index
  const [a, b] = [ramp[index], ramp[index + 1]]

  return [0, 1, 2].map((channel) => a[channel] + (b[channel] - a[channel]) * local) as Rgb

}

function seeded(seed: number) {

  let state = seed

  return () => {

    state = (state + 0x6d2b79f5) | 0

    let value = Math.imul(state ^ (state >>> 15), 1 | state)

    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296

  }

}

async function buildIcons() {

  const canvasKit = await createRequire(__filename)(join(CANVAS_KIT, 'canvaskit.js'))({ locateFile: (file: string) => join(CANVAS_KIT, file) })
  const info = { width: SOURCE, height: SOURCE, colorType: canvasKit.ColorType.RGBA_8888, alphaType: canvasKit.AlphaType.Unpremul, colorSpace: canvasKit.ColorSpace.SRGB }
  const load = (file: string) => canvasKit.MakeImageFromEncoded(readFileSync(join(ROOT, file)))
  const background = load('assets/images/android-icon-background.png')
  const foreground = load('assets/images/android-icon-foreground.png').makeCopyWithDefaultMipmaps()
  const pixels: Uint8Array = background.readPixels(0, 0, info)
  const luminance = new Float32Array(SOURCE * SOURCE)

  for (let index = 0; index < luminance.length; index++) {

    luminance[index] = 0.2126 * pixels[index * 4] + 0.7152 * pixels[index * 4 + 1] + 0.0722 * pixels[index * 4 + 2]

  }

  const sorted = Float32Array.from(luminance).sort()
  const low = sorted[Math.floor(sorted.length * 0.005)]
  const high = sorted[Math.floor(sorted.length * 0.995)]

  function blurPass(source: Float32Array, isHorizontal: boolean) {

    const output = new Float32Array(source.length)
    const span = BLUR_RADIUS * 2 + 1

    for (let line = 0; line < SOURCE; line++) {

      for (let channel = 0; channel < 3; channel++) {

        let sum = 0

        const at = (position: number) => {

          const clamped = Math.min(SOURCE - 1, Math.max(0, position))

          return ((isHorizontal ? line * SOURCE + clamped : clamped * SOURCE + line) * 4) + channel

        }

        for (let offset = -BLUR_RADIUS; offset <= BLUR_RADIUS; offset++) sum += source[at(offset)]

        for (let position = 0; position < SOURCE; position++) {

          output[at(position)] = sum / span
          sum += source[at(position + BLUR_RADIUS + 1)] - source[at(position - BLUR_RADIUS)]

        }

      }

    }

    return output

  }

  function soften(source: Uint8Array) {

    const values = Float32Array.from(source)
    const blurred = blurPass(blurPass(values, true), false)
    const output = new Uint8Array(source.length)

    for (let index = 0; index < source.length; index += 4) {

      for (let channel = 0; channel < 3; channel++) {

        const base = blurred[index + channel]

        output[index + channel] = Math.round(base + (values[index + channel] - base) * GRAIN_KEPT)

      }

      output[index + 3] = 255

    }

    return canvasKit.MakeImage(info, output, SOURCE * 4)

  }

  function recolor(ramp: Rgb[]) {

    const output = new Uint8Array(pixels.length)

    for (let index = 0; index < luminance.length; index++) {

      const [r, g, b] = sampleRamp(ramp, (luminance[index] - low) / (high - low))

      output.set([r, g, b, 255], index * 4)

    }

    return soften(output)

  }

  function render(size: number, draw: (canvas: any) => void) {

    const surface = canvasKit.MakeSurface(size, size)

    draw(surface.getCanvas())

    const bytes = surface.makeImageSnapshot().encodeToBytes()

    surface.delete()

    return bytes

  }

  function drawScaled(canvas: any, image: any, size: number) {

    canvas.drawImageRectOptions(image, canvasKit.XYWHRect(0, 0, SOURCE, SOURCE), canvasKit.XYWHRect(0, 0, size, size), canvasKit.FilterMode.Linear, canvasKit.MipmapMode.Linear, null)

  }

  function drawNightly() {

    const random = seeded(11)
    const paint = new canvasKit.Paint()
    const color = (hex: string, alpha = 1) => canvasKit.Color(...hexToRgb(hex), alpha)

    paint.setAntiAlias(true)

    function fillGradient(canvas: any, path: any, top: number, bottom: number, colors: string[]) {

      paint.setShader(canvasKit.Shader.MakeLinearGradient([0, top], [0, bottom], colors.map((hex) => color(hex)), null, canvasKit.TileMode.Clamp))
      canvas.drawPath(path, paint)
      paint.setShader(null)

    }

    function cloud(circles: [number, number, number][], base: number, shift = 0) {

      const path = new canvasKit.PathBuilder()

      for (const [x, y, radius] of circles) path.addCircle(x, y + shift, radius)

      path.addRect(canvasKit.XYWHRect(-20, base + shift, SOURCE + 40, SOURCE))

      return path.detach()

    }

    function sparkle(canvas: any, x: number, y: number, size: number, alpha: number) {

      const path = new canvasKit.PathBuilder()
      const pinch = size * 0.18

      path.moveTo(x, y - size)
      path.quadTo(x + pinch, y - pinch, x + size, y)
      path.quadTo(x + pinch, y + pinch, x, y + size)
      path.quadTo(x - pinch, y + pinch, x - size, y)
      path.quadTo(x - pinch, y - pinch, x, y - size)
      paint.setColor(canvasKit.Color(255, 255, 255, alpha))
      canvas.drawPath(path.detach(), paint)

    }

    const back: [number, number, number][] = [[80, 830, 130], [280, 780, 140], [500, 815, 125], [720, 765, 150], [960, 800, 150]]
    const front: [number, number, number][] = [[-10, 930, 160], [210, 910, 130], [430, 945, 140], [660, 905, 150], [920, 925, 170]]

    return canvasKit.MakeImageFromEncoded(render(SOURCE, (canvas) => {

      const sky = new canvasKit.PathBuilder().addRect(canvasKit.XYWHRect(0, 0, SOURCE, SOURCE)).detach()
      fillGradient(canvas, sky, 0, SOURCE, ['#0f1034', '#1f1d5c', '#35307f'])

      paint.setShader(canvasKit.Shader.MakeRadialGradient([700, 720], 520, [color('#8f82ff', 0.32), color('#8f82ff', 0)], null, canvasKit.TileMode.Clamp))
      canvas.drawPath(sky, paint)
      paint.setShader(null)

      for (let index = 0; index < 26; index++) {

        paint.setColor(canvasKit.Color(255, 255, 255, 0.25 + random() * 0.45))
        canvas.drawCircle(150 + random() * 724, 160 + random() * 480, 1.6 + random() * 2.2, paint)

      }

      sparkle(canvas, 300, 250, 24, 0.95)
      sparkle(canvas, 770, 230, 17, 0.85)
      sparkle(canvas, 820, 470, 11, 0.7)
      sparkle(canvas, 215, 520, 10, 0.6)

      fillGradient(canvas, cloud(back, 840), 620, 980, ['#9a8cf8', '#6d5dd2'])
      fillGradient(canvas, cloud(back, 840, 12), 630, 980, ['#6a5bcc', '#4d3fa8'])
      fillGradient(canvas, cloud(front, 940), 760, SOURCE, ['#5e4fc0', '#433596'])
      fillGradient(canvas, cloud(front, 940, 12), 770, SOURCE, ['#43369a', '#2c226f'])

    }))

  }

  const variants = [

    ...palettes.map((palette) => ({

      id: palette.id,
      image: palette.id === 'ocean' ? soften(pixels) : recolor([...palette.dark.stops.slice(1).map(hexToRgb), palette.dark.glow.split(',').map(Number) as Rgb]),

    })),
    { id: 'nightly', image: drawNightly() },

  ]

  for (const { id, image } of variants) {

    const folder = join(OUT, id)
    const mipmapped = image.makeCopyWithDefaultMipmaps()

    mkdirSync(folder, { recursive: true })
    writeFileSync(join(folder, 'background.png'), render(ADAPTIVE, (canvas) => drawScaled(canvas, mipmapped, ADAPTIVE)))

    writeFileSync(join(folder, 'legacy.png'), render(LEGACY, (canvas) => {

      drawScaled(canvas, mipmapped, LEGACY)
      drawScaled(canvas, foreground, LEGACY)

    }))

    if (id === 'nightly') {

      writeFileSync(join(folder, 'icon.png'), render(SOURCE, (canvas) => {

        canvas.drawImage(image, 0, 0, null)
        canvas.drawImage(foreground, 0, 0, null)

      }))

    }

  }

}

buildIcons()