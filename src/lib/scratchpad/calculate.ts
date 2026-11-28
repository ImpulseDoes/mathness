import type { Token } from './editor'

const PRECISION = 10_000
const MAX_VALUE = 1e12
const PLAIN_NUMBER = /^−?[\d.]*$/

function toExpression(tokens: Token[]) {

  let expression = ''

  tokens.forEach(({ text, isRaised }, index) => {

    if (isRaised && !tokens[index - 1]?.isRaised) expression += '^('

    expression += text.replace(',', '.')

    if (isRaised && !tokens[index + 1]?.isRaised) expression += ')'

  })

  return expression

}

function evaluate(expression: string) {

  let position = 0

  const accept = (...symbols: string[]) => {

    const symbol = symbols.find((candidate) => expression[position] === candidate)

    if (symbol) position++

    return symbol

  }

  function parseSum(): number {

    let value = parseProduct()

    for (let operator = accept('+', '−'); operator; operator = accept('+', '−')) {

      const next = parseProduct()

      value = operator === '+' ? value + next : value - next

    }

    return value

  }

  function parseProduct(): number {

    let value = parseSigned()

    for (; ;) {

      const operator = accept('·', ':', '/')

      if (!operator && !/[\d.(√π]/.test(expression[position] ?? '')) return value

      const next = operator ? parseSigned() : parsePower()

      value = operator === ':' || operator === '/' ? value / next : value * next

    }

  }

  function parseSigned(): number {

    return accept('−') ? -parseSigned() : parsePower()

  }

  function parsePower(): number {

    let value = parseAtom()

    while (accept('^')) value **= parseGroup()
    while (accept('%')) value /= 100

    return value

  }

  function parseGroup(): number {

    if (!accept('(')) return NaN

    const value = parseSum()

    return accept(')') ? value : NaN

  }

  function parseAtom(): number {

    if (accept('√')) return Math.sqrt(parseAtom())
    if (accept('π')) return Math.PI
    if (expression[position] === '(') return parseGroup()

    const [digits] = /^(\d+\.?\d*|\.\d+)/.exec(expression.slice(position)) ?? []

    if (!digits) return NaN

    position += digits.length

    return Number(digits)

  }

  const value = parseSum()

  return position === expression.length ? value : NaN

}

export function calculateLine(tokens: Token[], decimal: string) {

  const hasEqualsSign = tokens.at(-1)?.text === '='
  const expression = toExpression(hasEqualsSign ? tokens.slice(0, -1) : tokens)

  if (PLAIN_NUMBER.test(expression)) return null

  const value = evaluate(expression)
  const rounded = Math.round(value * PRECISION) / PRECISION

  if (!Number.isFinite(value) || Math.abs(value) >= MAX_VALUE || (rounded === 0 && Math.abs(value) > Number.EPSILON)) return null

  const sign = Math.abs(value - rounded) <= Math.abs(value) * Number.EPSILON * 8 ? '=' : '≈'
  const digits = [...String(Math.abs(rounded)).replace('.', decimal)]

  return {

    label: `${sign} ${rounded < 0 ? '−' : ''}${digits.join('')}`,
    tokens: [...(hasEqualsSign ? [] : [sign]), ...(rounded < 0 ? ['−'] : []), ...digits],

  }
}