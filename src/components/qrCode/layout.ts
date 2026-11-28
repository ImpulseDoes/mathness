import { getQrShapes } from '@/lib/qrShapes'
import { getAvatar } from '@/theme/avatars'

const LOGO_MARGIN = 1

export type QrCodeProps = {

  content: string
  size: number
  colors: [string, string]

}

export function getQrLayout(content: string, size: number) {

  const { size: moduleCount, logoStart, logoSize, modules, finders } = getQrShapes(content)
  const { path, width, height } = getAvatar('pi').shape
  const logoScale = (logoSize - LOGO_MARGIN * 2) / Math.max(width, height)

  return {

    scale: size / moduleCount,
    modules,
    finders,

    logo: {

      path,
      scale: logoScale,
      x: logoStart + (logoSize - width * logoScale) / 2,
      y: logoStart + (logoSize - height * logoScale) / 2,

    },
  }
}