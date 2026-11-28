import createQrCode from 'qrcode-generator'
import { fluidShape } from '@/theme/fluidPath'

const FINDER_SIZE = 7
const LOGO_SIZE = 9

export function getQrShapes(content: string) {

  const code = createQrCode(0, 'H')

  code.addData(content)
  code.make()

  const size = code.getModuleCount()
  const logoStart = (size - LOGO_SIZE) / 2

  const isFinder = (x: number, y: number) => (x < FINDER_SIZE && y < FINDER_SIZE) || (x >= size - FINDER_SIZE && y < FINDER_SIZE) || (x < FINDER_SIZE && y >= size - FINDER_SIZE)
  const isLogo = (x: number, y: number) => x >= logoStart && x < logoStart + LOGO_SIZE && y >= logoStart && y < logoStart + LOGO_SIZE

  const trace = (includes: (x: number, y: number) => boolean) => fluidShape(

    Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => code.isDark(y, x) && includes(x, y) ? '#' : '.').join('')),

  ).path

  return {

    size,
    logoStart,
    logoSize: LOGO_SIZE,
    modules: trace((x, y) => !isFinder(x, y) && !isLogo(x, y)),
    finders: trace(isFinder),

  }
}