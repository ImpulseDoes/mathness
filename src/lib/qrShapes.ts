import createQrCode from 'qrcode-generator'
import { fluidShape } from '@/theme/fluidPath'

const FINDER_SIZE = 7
const LOGO_RATIO = 0.3

type QrShapes = {

  size: number
  logoStart: number
  logoSize: number
  modules: string
  finders: string

}

let cached: { content: string, shapes: QrShapes } | null = null

function buildQrShapes(content: string): QrShapes {

  const code = createQrCode(0, 'Q')

  code.addData(content)
  code.make()

  const size = code.getModuleCount()
  const logoSize = Math.round(size * LOGO_RATIO / 2) * 2 + 1
  const logoStart = (size - logoSize) / 2

  const isFinder = (x: number, y: number) => (x < FINDER_SIZE && y < FINDER_SIZE) || (x >= size - FINDER_SIZE && y < FINDER_SIZE) || (x < FINDER_SIZE && y >= size - FINDER_SIZE)
  const isLogo = (x: number, y: number) => x >= logoStart && x < logoStart + logoSize && y >= logoStart && y < logoStart + logoSize

  const trace = (includes: (x: number, y: number) => boolean) => fluidShape(

    Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => code.isDark(y, x) && includes(x, y) ? '#' : '.').join('')),

  ).path

  return {

    size,
    logoStart,
    logoSize,
    modules: trace((x, y) => !isFinder(x, y) && !isLogo(x, y)),
    finders: trace(isFinder),

  }
}

export function getQrShapes(content: string) {

  if (cached?.content !== content) cached = { content, shapes: buildQrShapes(content) }

  return cached.shapes

}