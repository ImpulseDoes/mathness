import { Text } from 'react-native'

export const ICON_FONT = 'mathnessIcons'

type FontIconProps = {

  code: number
  size: number
  color: string

}

export function FontIcon({ code, size, color }: FontIconProps) {

  return (

    <Text
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no"
      allowFontScaling={false}
      style={{

        width: size,
        height: size,
        color,
        fontFamily: ICON_FONT,
        fontSize: size,
        lineHeight: size,
        textAlign: 'center',
        includeFontPadding: false,

      }}
    >
      {String.fromCodePoint(code)}
    </Text>
  )
}