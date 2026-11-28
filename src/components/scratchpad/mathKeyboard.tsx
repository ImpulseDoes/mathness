import { Text, View } from 'react-native'
import { Icon } from '@/components/icon'
import { useStrings } from '@/i18n/useStrings'
import { useAppTheme } from '@/theme/appTheme'
import { KEY_GAP, KeyButton } from './keyButton'
import { BACKSPACE_KEY, ENTER_KEY, getKeyRows, keyIcons, PAGE_KEY, POWER_KEY, type KeyPage } from './keys'

type MathKeyboardProps = {

  page: KeyPage
  isPower: boolean
  onKey: (key: string) => void

}

export function MathKeyboard({ page, isPower, onKey }: MathKeyboardProps) {

  const t = useStrings()
  const { fg, bg } = useAppTheme()

  const labels: Record<string, string | undefined> = {

    [POWER_KEY]: t.scratchpad.power,
    [BACKSPACE_KEY]: t.scratchpad.backspace,
    [ENTER_KEY]: t.scratchpad.enter,
    [PAGE_KEY]: page === 'numbers' ? t.scratchpad.symbols : t.scratchpad.numbers,

  }

  const captions: Record<string, string | undefined> = {

    [POWER_KEY]: 'xⁿ',
    [PAGE_KEY]: page === 'numbers' ? 'abc' : '123',

  }

  return (

    <View style={{ gap: KEY_GAP }}>
      {getKeyRows(page, t).map((keys, row) => (

        <View key={row} className="flex-row" style={{ gap: KEY_GAP }}>
          {keys.map((key, column) => {

            const icon = keyIcons[key]
            const isDigit = /^\d$/.test(key)
            const isSolid = key === ENTER_KEY || (key === POWER_KEY && isPower)

            return (

              <KeyButton
                key={column}
                id={key}
                label={labels[key] ?? key}
                tone={isSolid ? 'solid' : isDigit ? 'strong' : 'soft'}
                selected={key === POWER_KEY ? isPower : undefined}
                repeats={key === BACKSPACE_KEY}
                onPress={onKey}
              >
                {icon
                  ? <Icon name={icon} size={24} color={isSolid ? bg : fg} />
                  : (

                    <Text
                      allowFontScaling={false}
                      className={`${isDigit ? 'text-2xl font-semibold' : 'text-xl font-medium'} ${isSolid ? 'text-bg' : 'text-fg'}`}
                    >
                      {captions[key] ?? key}
                    </Text>

                  )}
              </KeyButton>

            )

          })}
        </View>

      ))}
    </View>
  )
}