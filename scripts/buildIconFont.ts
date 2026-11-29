import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { avatars } from '../src/theme/avatars'
import iconPaths from './iconPaths.json'

const EM = 2400
const ICON_GRID = 24
const FIRST_CODE = 0xe000
const ROOT = join(__dirname, '..')
const CANVAS_KIT = join(ROOT, 'node_modules/canvaskit-wasm/bin/full')

type Point = [number, number]
type Command = { name: string, points: Point[] }

function parse(svg: string): Command[] {

  return (svg.match(/[A-Z][^A-Z]*/g) ?? []).map((command) => {

    const name = command[0]
    const values = (command.slice(1).match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number)

    if (!'MLQCZ'.includes(name)) throw new Error(`Unsupported path command: ${name}`)

    return { name, points: Array.from({ length: values.length / 2 }, (_, index): Point => [values[index * 2], values[index * 2 + 1]]) }

  })

}

function splitContours(commands: Command[]) {

  const contours: Command[][] = []

  for (const command of commands) {

    if (command.name === 'M') contours.push([])

    contours.at(-1)!.push(command)

  }

  return contours.filter((contour) => contour.length > 2)

}

function getArea(contour: Command[]) {

  const points = contour.flatMap((command) => command.points)

  return points.reduce((sum, [x, y], index) => {

    const [nextX, nextY] = points[(index + 1) % points.length]

    return sum + x * nextY - nextX * y

  }, 0)

}

function reverse(contour: Command[]): Command[] {

  const drawn = contour.filter(({ points }) => points.length > 0)

  const segments = drawn.slice(1).map(({ name, points }, index) => ({

    name,
    points: [...points.slice(0, -1).reverse(), drawn[index].points.at(-1)!],

  }))

  return [{ name: 'M', points: [drawn.at(-1)!.points.at(-1)!] }, ...segments.reverse(), { name: 'Z', points: [] }]

}

function toSvg(commands: Command[]) {

  return commands.map(({ name, points }) => name + points.flat().join(' ')).join('')

}

async function buildFont() {

  const canvasKit = await createRequire(__filename)(join(CANVAS_KIT, 'canvaskit.js'))({ locateFile: (file: string) => join(CANVAS_KIT, file) })

  function orientByDepth(contours: Command[][]) {

    const shapes = contours.map((contour) => canvasKit.Path.MakeFromSVGString(toSvg(contour)))

    return contours.map((contour, index) => {

      const [x, y] = contour[0].points[0]
      const depth = shapes.filter((shape, other) => other !== index && shape.contains(x, y)).length

      return getArea(contour) > 0 === (depth % 2 === 0) ? contour : reverse(contour)

    })

  }

  function toGlyphPath(svg: string, width: number, height: number, isEvenOdd: boolean) {

    const path = canvasKit.Path.MakeFromSVGString(svg)

    if (isEvenOdd) path.setFillType(canvasKit.FillType.EvenOdd)

    const outlines = splitContours(parse((isEvenOdd ? canvasKit.Path.MakeFromOp(path, path, canvasKit.PathOp.Union) : path).toSVGString()))
    const contours = isEvenOdd ? orientByDepth(outlines) : outlines
    const scale = EM / Math.max(width, height)
    const left = (EM - width * scale) / 2
    const top = (EM - height * scale) / 2
    const place = ([x, y]: Point): Point => [Math.round(left + x * scale), Math.round(EM - top - y * scale)]

    return toSvg(contours.flat().map(({ name, points }) => ({ name, points: points.map(place) })))

  }

  const glyphs = [

    ...Object.entries(iconPaths).map(([name, path]) => ({ set: 'icons', name, path: toGlyphPath(path, ICON_GRID, ICON_GRID, true) })),
    ...avatars.map(({ id, shape }) => ({ set: 'symbols', name: id, path: toGlyphPath(shape.path, shape.width, shape.height, false) })),

  ]

  const codes: Record<string, Record<string, number>> = { icons: {}, symbols: {} }

  const elements = glyphs.map(({ set, name, path }, index) => {

    codes[set][name] = FIRST_CODE + index

    return `<glyph glyph-name="${set}-${name}" unicode="&#${FIRST_CODE + index};" horiz-adv-x="${EM}" d="${path}"/>`

  })

  const font = `<?xml version="1.0"?>
<svg xmlns="http://www.w3.org/2000/svg"><defs><font id="icons" horiz-adv-x="${EM}">
<font-face font-family="icons" units-per-em="${EM}" ascent="${EM}" descent="0"/>
<missing-glyph horiz-adv-x="${EM}"/>
${elements.join('\n')}
</font></defs></svg>`

  const folder = mkdtempSync(join(tmpdir(), 'icons-'))
  const source = join(folder, 'icons.svg')

  writeFileSync(source, font)
  const target = join(ROOT, 'assets/fonts/icons.ttf')

  execFileSync('bunx', ['svg2ttf@6.0.3', source, target], { stdio: 'inherit', shell: process.platform === 'win32' })

  const family = `mathnessIcons-${createHash('sha256').update(readFileSync(target)).digest('hex').slice(0, 8)}`

  writeFileSync(join(ROOT, 'src/theme/iconGlyphs.json'), JSON.stringify({ family, ...codes }, null, 2))
  rmSync(folder, { recursive: true })

}

buildFont()