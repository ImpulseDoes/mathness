const SUPERSCRIPTS: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '−': '⁻', '(': '⁽', ')': '⁾' }
const SUBSCRIPTS: Record<string, string> = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', n: 'ₙ' }

export const MINUS = '−'

export function num(value: number) {

  return value < 0 ? `${MINUS}${-value}` : String(value)

}

export function paren(value: number) {

  return value < 0 ? `(${num(value)})` : num(value)

}

export function sup(text: string | number) {

  return [...(typeof text === 'number' ? num(text) : text)].map((char) => SUPERSCRIPTS[char] ?? char).join('')

}

export function sub(text: string | number) {

  return [...String(text)].map((char) => SUBSCRIPTS[char] ?? char).join('')

}

function gcd(a: number, b: number): number {

  return b === 0 ? Math.abs(a) : gcd(b, a % b)

}

export function frac(numerator: number, denominator: number) {

  const divisor = gcd(numerator, denominator) || 1
  const sign = numerator * denominator < 0 ? MINUS : ''
  const top = Math.abs(numerator / divisor)
  const bottom = Math.abs(denominator / divisor)

  return bottom === 1 ? `${sign}${top}` : `${sign}${top}/${bottom}`

}

export function poly(coefficients: number[], variable = 'x') {

  const degree = coefficients.length - 1
  const terms = coefficients.flatMap((coefficient, index) => {

    if (coefficient === 0) return []

    const power = degree - index
    const size = Math.abs(coefficient)
    const base = power === 0 ? '' : power === 1 ? variable : `${variable}${sup(power)}`
    const body = size === 1 && base ? base : `${size}${base}`

    return [{ isNegative: coefficient < 0, body }]

  })

  if (terms.length === 0) return '0'

  return terms
    .map(({ isNegative, body }, index) => (index === 0 ? `${isNegative ? MINUS : ''}${body}` : `${isNegative ? MINUS : '+'} ${body}`))
    .join(' ')

}

export function coef(value: number, symbol: string) {

  if (value === 1) return symbol
  if (value === -1) return `${MINUS}${symbol}`

  return `${num(value)}${symbol}`

}

export function point(x: number, y: number) {

  return `(${num(x)}, ${num(y)})`

}