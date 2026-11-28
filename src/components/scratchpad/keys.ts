import type { IconName } from '@/components/icon'
import type { Strings } from '@/i18n/strings'

export type KeyPage = 'numbers' | 'symbols'

export const POWER_KEY = 'power'
export const BACKSPACE_KEY = 'backspace'
export const ENTER_KEY = 'enter'
export const PAGE_KEY = 'page'

export const keyIcons: Record<string, IconName | undefined> = {

  [BACKSPACE_KEY]: 'backspace',
  [ENTER_KEY]: 'enter',

}

export function getKeyRows(page: KeyPage, t: Strings) {

  return page === 'numbers'
    ? [

      ['x', 'y', '(', ')', POWER_KEY, BACKSPACE_KEY],
      ['7', '8', '9', ':', '/', '√'],
      ['4', '5', '6', '·', 'π', '%'],
      ['1', '2', '3', '−', '<', '>'],
      [PAGE_KEY, '0', t.scratchpad.decimal, '+', '=', ENTER_KEY],

    ]
    : [

      ['a', 'b', 'c', 'n', POWER_KEY, BACKSPACE_KEY],
      ['α', 'β', 'γ', 'Δ', '°', '∞'],
      ['≤', '≥', '≠', '≈', '{', '}'],
      ['sin', 'cos', t.problems.tan, 'log', '|', ';'],
      [PAGE_KEY, 'p', 'q', 'r', 'h', ENTER_KEY],

    ]

}