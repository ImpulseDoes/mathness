import { useAppTheme } from '@/theme/appTheme'
import { getSheetColors, SHEET_GRADIENT_LENGTH } from './sheetColors'

export function SheetBackground() {

  const { palette, isDark } = useAppTheme()
  const [top, bottom] = getSheetColors(palette, isDark)

  return (

    <div
      style={{

        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        backgroundImage: `linear-gradient(${top}, ${bottom} ${SHEET_GRADIENT_LENGTH * 100}%)`,

      }}
    />
  )
}