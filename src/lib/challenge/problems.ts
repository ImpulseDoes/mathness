import type { Strings } from '@/i18n/strings'
import type { TopicId } from '@/theme/topics'
import { coef, frac, MINUS, num, paren, point, poly, sub, sup } from './format'
import type { HintId } from './hints'
import type { Random } from './random'

type Texts = Strings['problems']

export type Difficulty = keyof Strings['challenges']['difficulty']

export type Problem = {

  topic: TopicId
  difficulty?: Difficulty
  source?: string
  hints: HintId[]
  question: string
  formula?: string
  answers: string[]
  correct: number
  solution: string
  path?: string
  isMath?: boolean

}

type Draft = {

  difficulty: Difficulty
  hints: HintId[]
  question: string
  formula?: string
  solution: string
  answer: string
  wrong: string[]
  fallback: (offset: number) => string

}

type Generator = (random: Random, t: Texts) => Draft

function numeric(value: number, wrong: number[], format: (value: number) => string = num) {

  return { answer: format(value), wrong: wrong.map(format), fallback: (offset: number) => format(value + offset) }

}

function nonZero(random: Random, min: number, max: number) {

  const value = random.int(min, max - 1)

  return value >= 0 ? value + 1 : value

}

function squared(base: string) {

  return base.length === 1 ? `${base}²` : `(${base})²`

}

const degrees = (value: number) => `${value}°`

const logarithms: Generator = (random, t) => {

  const base = random.pick([2, 3, 5])
  const power = random.int(2, base === 5 ? 3 : 4)
  const divisor = random.pick([3, 5, 6, 7].filter((value) => value % base !== 0))
  const log = (value: number) => `log${sub(base)} ${value}`

  return {

    difficulty: 'medium',
    hints: ['logarithm', 'logarithmQuotient'],
    question: t.value,
    formula: `${log(divisor * base ** power)} ${MINUS} ${log(divisor)}`,
    solution: `${log(divisor * base ** power)} ${MINUS} ${log(divisor)} = ${log(base ** power)} = ${power}`,
    ...numeric(power, [power + 1, base ** power, power - 1]),

  }

}

const powers: Generator = (random, t) => {

  const base = random.pick([2, 3, 5])
  const first = random.int(2, 6)
  const second = -random.int(1, 4)
  const third = random.int(2, 6)
  const exponent = first + second - third
  const power = (value: number) => `${base}${sup(value)}`

  return {

    difficulty: 'medium',
    hints: ['powerRules', 'negativeExponent'],
    question: t.number,
    formula: `${power(first)} · ${power(second)} : ${power(third)}`,
    solution: `${base}${sup(`${first}+(${num(second)})${MINUS}${third}`)} = ${power(exponent)}`,
    ...numeric(exponent, [first * second - third, first + second + third, first - second - third], power),

  }

}

const percentChange: Generator = (random, t) => {

  const up = random.pick([10, 20, 30, 40, 50])
  const down = random.pick([10, 20, 30, 40, 50])
  const final = ((100 + up) * (100 - down)) / 100
  const describe = (change: number) => (change > 0 ? t.rose(change) : change < 0 ? t.fell(-change) : t.unchanged)

  return {

    difficulty: 'medium',
    hints: ['percentMultiplier'],
    question: t.percentChange(up, down),
    solution: `${100 + up}% · ${100 - down}% = ${final}%`,
    ...numeric(final - 100, [up - down, 100 - final], describe),

  }

}

const rootsSum: Generator = (random, t) => {

  const radicand = random.pick([2, 3, 5, 6, 7])
  const first = random.int(2, 4)
  const second = random.pick([2, 3, 4, 5].filter((value) => value !== first))
  const root = (value: number) => coef(value, `√${radicand}`)
  const formula = `√${first ** 2 * radicand} + √${second ** 2 * radicand}`

  return {

    difficulty: 'medium',
    hints: ['rootFactor'],
    question: t.value,
    formula,
    solution: `${formula} = ${root(first)} + ${root(second)} = ${root(first + second)}`,
    answer: root(first + second),
    wrong: [`√${(first ** 2 + second ** 2) * radicand}`, root(first * second), root(first + second + 1)],
    fallback: (offset) => root(first + second + offset),

  }

}

const squareExpansion: Generator = (random, t) => {

  const a = random.int(1, 4)
  const b = random.int(1, 7)
  const sign = random.sign()
  const term = coef(a, 'x')
  const answer = poly([a * a, 2 * a * b * sign, b * b])

  return {

    difficulty: 'easy',
    hints: ['squareFormulas'],
    question: t.expression,
    formula: `(${poly([a, sign * b])})²`,
    solution: `${squared(term)} ${sign < 0 ? MINUS : '+'} 2 · ${term} · ${b} + ${b}² = ${answer}`,
    answer,
    wrong: [poly([a * a, 0, b * b]), poly([a * a, 0, -b * b]), poly([a * a, a * b * sign, b * b])],
    fallback: (offset) => poly([a * a, 2 * a * b * sign + offset, b * b]),

  }

}

const substitution: Generator = (random, t) => {

  const p = random.int(1, 3)
  const q = random.pick([2, 3, 5, 6, 7])
  const sign = random.sign()
  const formula = poly([1, -2 * p, 0])

  return {

    difficulty: 'hard',
    hints: ['squareFormulas', 'rootSquare'],
    question: t.valueAt(`${p} ${sign > 0 ? '+' : MINUS} √${q}`),
    formula,
    solution: `${formula} = (${poly([1, -p])})² ${MINUS} ${p * p} = ${q} ${MINUS} ${p * p} = ${num(q - p * p)}`,
    ...numeric(q - p * p, [q + p * p, q - 2 * p * p, p * p - q]),

  }

}

const quadratic: Generator = (random, t) => {

  const first = nonZero(random, -6, 6)
  let second = nonZero(random, -6, 6)

  while (second === first || second === -first) second = nonZero(random, -6, 6)

  const roots = (a: number, b: number) => `{${num(Math.min(a, b))}, ${num(Math.max(a, b))}}`
  const formula = poly([1, -(first + second), first * second])

  return {

    difficulty: 'medium',
    hints: ['discriminant', 'vieta'],
    question: t.equationRoots,
    formula: `${formula} = 0`,
    solution: `${formula} = (${poly([1, -first])})(${poly([1, -second])})`,
    answer: roots(first, second),
    wrong: [roots(-first, -second), roots(first, -second), roots(-first, second)],
    fallback: (offset) => roots(first + offset, second + offset),

  }

}

type Inequality = '<' | '≤' | '>' | '≥'

const flipped: Record<Inequality, Inequality> = { '<': '>', '≤': '≥', '>': '<', '≥': '≤' }
const toggled: Record<Inequality, Inequality> = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' }

const linearInequality: Generator = (random, t) => {

  const a = random.pick([-4, -3, -2, 2, 3, 4])
  const root = nonZero(random, -5, 5)
  const b = nonZero(random, -9, 9)
  const sign = random.pick<Inequality>(['<', '≤', '>', '≥'])
  const solved = a < 0 ? flipped[sign] : sign

  const interval = (relation: Inequality, value: number) => {

    if (relation === '>') return `(${num(value)}, +∞)`
    if (relation === '≥') return `[${num(value)}, +∞)`
    if (relation === '<') return `(${MINUS}∞, ${num(value)})`

    return `(${MINUS}∞, ${num(value)}]`

  }

  return {

    difficulty: 'medium',
    hints: ['inequalitySign', 'intervals'],
    question: t.inequality,
    formula: `${poly([a, b])} ${sign} ${num(a * root + b)}`,
    solution: `${poly([a, 0])} ${sign} ${num(a * root)}   | : ${paren(a)}\nx ${solved} ${num(root)}`,
    answer: interval(solved, root),
    wrong: [interval(flipped[solved], root), interval(solved, -root), interval(toggled[solved], root)],
    fallback: (offset) => interval(solved, root + offset),

  }

}

function linearXY(a: number, b: number) {

  return `${poly([a, 0])} ${b < 0 ? MINUS : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y`

}

function substituted(a: number, x: number, b: number, y: number) {

  const first = a === 1 ? paren(x) : a === -1 ? `${MINUS}${paren(x)}` : `${num(a)} · ${paren(x)}`
  const second = Math.abs(b) === 1 ? paren(y) : `${Math.abs(b)} · ${paren(y)}`

  return `${first} ${b < 0 ? MINUS : '+'} ${second}`

}

const linearSystem: Generator = (random, t) => {

  const x = nonZero(random, -5, 5)
  const y = nonZero(random, -5, 5)
  const coefficients = () => Array.from({ length: 4 }, () => nonZero(random, -3, 3))
  let [a1, b1, a2, b2] = coefficients()

  while (a1 * b2 === a2 * b1) [a1, b1, a2, b2] = coefficients()

  const c1 = a1 * x + b1 * y
  const c2 = a2 * x + b2 * y
  const pair = (first: number, second: number) => `x = ${num(first)}, y = ${num(second)}`

  return {

    difficulty: 'hard',
    hints: ['elimination', 'substitutionMethod'],
    question: t.system,
    formula: `${linearXY(a1, b1)} = ${num(c1)}\n${linearXY(a2, b2)} = ${num(c2)}`,
    solution: `${t.check}\n${substituted(a1, x, b1, y)} = ${num(c1)}\n${substituted(a2, x, b2, y)} = ${num(c2)}`,
    answer: pair(x, y),
    wrong: [pair(y, x), pair(-x, y), pair(x, -y), pair(-x, -y)],
    fallback: (offset) => pair(x + offset, y - offset),

  }

}

const parabolaVertex: Generator = (random, t) => {

  const a = random.pick([-3, -2, -1, 1, 2, 3])
  const p = nonZero(random, -4, 4)
  let q = nonZero(random, -6, 6)

  while (q === p) q = nonZero(random, -6, 6)

  const b = -2 * a * p

  return {

    difficulty: 'medium',
    hints: ['vertex'],
    question: t.vertex,
    formula: `y = ${poly([a, b, a * p * p + q])}`,
    solution: `p = ${num(-b)} : ${paren(2 * a)} = ${num(p)}\nq = f(${num(p)}) = ${num(q)}`,
    answer: point(p, q),
    wrong: [point(-p, q), point(p, -q), point(q, p)],
    fallback: (offset) => point(p + offset, q),

  }

}

const lineThroughPoints: Generator = (random, t) => {

  const a = nonZero(random, -3, 3)
  const b = random.int(-5, 5)
  const x1 = random.int(-3, 2)
  const x2 = x1 + random.int(1, 3)
  const [y1, y2] = [a * x1 + b, a * x2 + b]
  const line = (slope: number, intercept: number) => `f(x) = ${poly([slope, intercept])}`

  return {

    difficulty: 'medium',
    hints: ['linearFunction', 'slopeFromPoints'],
    question: t.lineThrough(point(x1, y1), point(x2, y2)),
    solution: `a = (${num(y2)} ${MINUS} ${paren(y1)}) : (${num(x2)} ${MINUS} ${paren(x1)}) = ${num(a)}\nb = ${num(y1)} ${MINUS} ${paren(a)} · ${paren(x1)} = ${num(b)}`,
    answer: line(a, b),
    wrong: [line(-a, b), line(a, -b), line(b === 0 ? a + 1 : b, a)],
    fallback: (offset) => line(a, b + offset),

  }

}

const arithmeticSequence: Generator = (random, t) => {

  const first = random.int(-5, 9)
  const difference = nonZero(random, -4, 6)
  const i = random.int(2, 4)
  const j = i + random.int(2, 4)
  const n = j + random.int(2, 6)
  const term = (index: number) => first + (index - 1) * difference
  const label = (index: number) => `a${sub(index)}`

  return {

    difficulty: 'hard',
    hints: ['arithmeticTerm', 'arithmeticDifference'],
    question: t.arithmetic(label(n)),
    formula: `${label(i)} = ${num(term(i))}, ${label(j)} = ${num(term(j))}`,
    solution: [

      `r = (${num(term(j))} ${MINUS} ${paren(term(i))}) : ${j - i} = ${num(difference)}`,
      `a₁ = ${num(term(i))} ${MINUS} ${i - 1} · ${paren(difference)} = ${num(first)}`,
      `${label(n)} = ${num(first)} + ${n - 1} · ${paren(difference)} = ${num(term(n))}`,

    ].join('\n'),
    ...numeric(term(n), [term(n) + difference, term(n) - difference, n * difference]),

  }

}

const geometricSequence: Generator = (random, t) => {

  const first = random.int(1, 5)
  const ratio = random.pick([-3, -2, 2, 3])
  const n = random.int(4, ratio ** 2 === 9 ? 5 : 6)
  const term = first * ratio ** (n - 1)

  return {

    difficulty: 'easy',
    hints: ['geometricTerm', 'powerSign'],
    question: t.geometric(`a${sub(n)}`),
    formula: `a₁ = ${first}, q = ${num(ratio)}`,
    solution: `a${sub(n)} = a₁ · q${sup(n - 1)} = ${first} · ${paren(ratio)}${sup(n - 1)} = ${num(term)}`,
    ...numeric(term, [term * ratio, first + (n - 1) * ratio, -term]),

  }

}

const trigRatio: Generator = (random, t) => {

  const triple = random.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]])
  const [a, b] = random.sign() > 0 ? [triple[0], triple[1]] : [triple[1], triple[0]]
  const c = triple[2]
  const asksCosine = random.next() < 0.5
  const cosine = `cos α = √(1 ${MINUS} ${a * a}/${c * c}) = ${b}/${c}`

  return asksCosine
    ? {

      difficulty: 'medium',
      hints: ['pythagoreanIdentity'],
      question: t.trigRatio('cos α'),
      formula: `sin α = ${a}/${c}`,
      solution: cosine,
      answer: `${b}/${c}`,
      wrong: [`${a}/${b}`, `${b}/${a}`, `${c}/${b}`],
      fallback: (offset) => `${b + offset}/${c}`,

    }
    : {

      difficulty: 'hard',
      hints: ['pythagoreanIdentity', 'tangent'],
      question: t.trigRatio(`${t.tan} α`),
      formula: `sin α = ${a}/${c}`,
      solution: `${cosine}\n${t.tan} α = sin α : cos α = ${a}/${b}`,
      answer: `${a}/${b}`,
      wrong: [`${b}/${a}`, `${b}/${c}`, `${a}/${c}`],
      fallback: (offset) => `${a + offset}/${b}`,

    }

}

const trigValue: Generator = (random, t) => {

  const tan = t.tan
  const entry = random.pick([

    { formula: 'sin 30° + cos 60°', answer: '1', wrong: ['1/2', '√3', '(1 + √3)/2'], solution: '1/2 + 1/2 = 1' },
    { formula: `${tan} 60° · ${tan} 30°`, answer: '1', wrong: ['√3', '3', '1/3'], solution: '√3 · √3/3 = 3/3 = 1' },
    { formula: 'sin 45° · cos 45°', answer: '1/2', wrong: ['1', '√2/2', '√2'], solution: '√2/2 · √2/2 = 2/4 = 1/2' },
    { formula: `2 sin 60° ${MINUS} ${tan} 60°`, answer: '0', wrong: ['√3', `${MINUS}√3`, '1'], solution: `2 · √3/2 ${MINUS} √3 = 0` },
    { formula: `cos²30° ${MINUS} sin²30°`, answer: '1/2', wrong: ['1', '0', '√3/2'], solution: `3/4 ${MINUS} 1/4 = 1/2` },
    { formula: 'sin²60° + cos²30°', answer: '3/2', wrong: ['1', '3/4', '√3'], solution: '3/4 + 3/4 = 3/2' },

  ])

  return { difficulty: 'easy', hints: ['trigValues'], question: t.value, ...entry, fallback: (offset) => String(offset + 2) }

}

const inscribedAngle: Generator = (random, t) => {

  const central = 2 * random.int(15, 85)

  return {

    difficulty: 'easy',
    hints: ['inscribedAngle'],
    question: t.inscribed(central),
    solution: `${central}° : 2 = ${central / 2}°`,
    ...numeric(central / 2, [central, 180 - central / 2, 180 - central], degrees),

  }

}

const isoscelesTriangle: Generator = (random, t) => {

  const apex = 2 * random.int(10, 70)
  const base = (180 - apex) / 2

  return {

    difficulty: 'easy',
    hints: ['triangleAngles', 'isoscelesAngles'],
    question: t.isosceles(apex),
    solution: `(180° ${MINUS} ${apex}°) : 2 = ${base}°`,
    ...numeric(base, [180 - apex, apex / 2, base + 10], degrees),

  }

}

const pythagoras: Generator = (random, t) => {

  const [a, b, c] = random.pick([[3, 4, 5], [6, 8, 10], [9, 12, 15], [5, 12, 13], [8, 15, 17], [7, 24, 25]])

  if (random.next() < 0.5) {

    return {

      difficulty: 'easy',
      hints: ['pythagoras'],
      question: t.hypotenuse(a, b),
      solution: `c² = ${a}² + ${b}² = ${a * a + b * b}\nc = ${c}`,
      ...numeric(c, [a + b, c + 2, c - 2]),

    }

  }

  return {

    difficulty: 'easy',
    hints: ['pythagoras'],
    question: t.leg(c, a),
    solution: `b² = ${c}² ${MINUS} ${a}² = ${b * b}\nb = ${b}`,
    ...numeric(b, [c - a, b + 2, c + a]),

  }

}

const midpoint: Generator = (random, t) => {

  const [x1, y1] = [random.int(-8, 8), random.int(-8, 8)]
  const [x2, y2] = [x1 + 2 * nonZero(random, -5, 5), y1 + 2 * nonZero(random, -5, 5)]
  const [x, y] = [(x1 + x2) / 2, (y1 + y2) / 2]

  return {

    difficulty: 'easy',
    hints: ['midpoint'],
    question: t.midpoint,
    formula: `A = ${point(x1, y1)}, B = ${point(x2, y2)}`,
    solution: `S = ((${num(x1)} + ${paren(x2)}) : 2, (${num(y1)} + ${paren(y2)}) : 2) = ${point(x, y)}`,
    answer: point(x, y),
    wrong: [point((x2 - x1) / 2, (y2 - y1) / 2), point(x1 + x2, y1 + y2), point(y, x)],
    fallback: (offset) => point(x + offset, y),

  }

}

const segmentLength: Generator = (random, t) => {

  const [a, b, c] = random.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]])
  const [dx, dy] = random.sign() > 0 ? [a * random.sign(), b * random.sign()] : [b * random.sign(), a * random.sign()]
  const [x1, y1] = [random.int(-6, 6), random.int(-6, 6)]
  const [x2, y2] = [x1 + dx, y1 + dy]

  return {

    difficulty: 'medium',
    hints: ['distance', 'pythagoras'],
    question: t.distance,
    formula: `A = ${point(x1, y1)}, B = ${point(x2, y2)}`,
    solution: `|AB| = √(${paren(dx)}² + ${paren(dy)}²) = √${c * c} = ${c}`,
    ...numeric(c, [a + b, c * c, c + 1]),

  }

}

const slope: Generator = (random, t) => {

  const a = random.pick([-4, -3, -2, 2, 3, 4])
  const b = random.int(-6, 6)
  const isPerpendicular = random.next() < 0.6

  return {

    difficulty: isPerpendicular ? 'medium' : 'easy',
    hints: [isPerpendicular ? 'perpendicularLines' : 'parallelLines', 'linearFunction'],
    question: isPerpendicular ? t.perpendicular : t.parallel,
    formula: `y = ${poly([a, b])}`,
    solution: isPerpendicular ? `${num(a)} · a = ${MINUS}1  ⇒  a = ${frac(-1, a)}` : `a = ${num(a)}`,
    answer: isPerpendicular ? frac(-1, a) : num(a),
    wrong: isPerpendicular ? [num(a), num(-a), frac(1, a)] : [num(-a), frac(-1, a), frac(1, a)],
    fallback: (offset) => num(a + offset * 5),

  }

}

const cubeDiagonal: Generator = (random, t) => {

  const edge = random.int(2, 9)
  const isSpace = random.next() < 0.5
  const [root, other] = isSpace ? ['√3', '√2'] : ['√2', '√3']

  return {

    difficulty: isSpace ? 'medium' : 'easy',
    hints: [isSpace ? 'cubeDiagonal' : 'squareDiagonal', 'pythagoras'],
    question: isSpace ? t.cubeDiagonal(edge) : t.faceDiagonal(edge),
    solution: `d = a${root} = ${coef(edge, root)}`,
    answer: coef(edge, root),
    wrong: [coef(edge, other), num((isSpace ? 3 : 2) * edge), coef(edge * edge, root)],
    fallback: (offset) => coef(edge + offset, root),

  }

}

const solidVolume: Generator = (random, t) => {

  const radius = random.int(2, 6)

  if (random.next() < 0.5) {

    const height = random.int(2, 9)
    const volume = radius * radius * height

    return {

      difficulty: 'easy',
      hints: ['cylinderVolume', 'circleArea'],
      question: t.cylinder(radius, height),
      solution: `V = πr²h = π · ${radius * radius} · ${height} = ${volume}π`,
      ...numeric(volume, [2 * radius * height, radius * height, 2 * volume], (value) => coef(value, 'π')),

    }

  }

  const height = 3 * random.int(1, 3)
  const volume = (radius * radius * height) / 3

  return {

    difficulty: 'medium',
    hints: ['coneVolume', 'circleArea'],
    question: t.cone(radius, height),
    solution: `V = ⅓πr²h = ⅓ · π · ${radius * radius} · ${height} = ${volume}π`,
    ...numeric(volume, [3 * volume, radius * height, 2 * volume], (value) => coef(value, 'π')),

  }

}

const threeDigitNumbers: Generator = (random, t) => {

  const size = random.int(4, 9)
  const repeats = random.next() < 0.5
  const distinct = size * (size - 1) * (size - 2)
  const digits = `{${Array.from({ length: size }, (_, index) => index + 1).join(', ')}}`

  return {

    difficulty: repeats ? 'easy' : 'medium',
    hints: repeats ? ['productRule'] : ['productRule', 'noRepeats'],
    question: t.digits(digits, repeats),
    solution: repeats ? `${size} · ${size} · ${size} = ${size ** 3}` : `${size} · ${size - 1} · ${size - 2} = ${distinct}`,
    ...numeric(repeats ? size ** 3 : distinct, repeats ? [distinct, 3 * size, size * size] : [size ** 3, distinct / 6, 3 * size]),

  }

}

const handshakes: Generator = (random, t) => {

  const people = random.int(5, 14)
  const count = (people * (people - 1)) / 2

  return {

    difficulty: 'medium',
    hints: ['pairs'],
    question: t.handshakes(people),
    solution: `${people} · ${people - 1} : 2 = ${count}`,
    ...numeric(count, [people * (people - 1), people * people, (people * (people + 1)) / 2]),

  }

}

const diceSum: Generator = (random, t) => {

  const sum = random.int(2, 12)
  const count = 6 - Math.abs(sum - 7)
  const probability = frac(count, 36)

  return {

    difficulty: 'medium',
    hints: ['probability', 'productRule'],
    question: t.dice(sum),
    solution: `|Ω| = 36, |A| = ${count}\nP(A) = ${count}/36${probability === `${count}/36` ? '' : ` = ${probability}`}`,
    answer: probability,
    wrong: [frac(count, 6), '1/11', frac(count + 1, 36)],
    fallback: (offset) => frac(count + 1 + Math.abs(offset), 36),

  }

}

const urn: Generator = (random, t) => {

  const [white, black, red] = [random.int(2, 8), random.int(1, 8), random.int(1, 6)]
  const total = white + black + red
  const probability = frac(white, total)

  return {

    difficulty: 'easy',
    hints: ['probability'],
    question: t.urn(white, black, red),
    solution: `P(A) = ${white}/${total}${probability === `${white}/${total}` ? '' : ` = ${probability}`}`,
    answer: probability,
    wrong: [frac(black + red, total), '1/3', frac(1, white)],
    fallback: (offset) => frac(white, total + Math.abs(offset)),

  }

}

const statistics: Generator = (random, t) => {

  const size = random.pick([5, 7])
  const values = Array.from({ length: size }, () => random.int(1, 12))

  while (values.reduce((sum, value) => sum + value, 0) % size !== 0) values[size - 1]++

  const total = values.reduce((sum, value) => sum + value, 0)
  const mean = total / size
  const sorted = [...values].sort((a, b) => a - b)
  const median = sorted[(size - 1) / 2]
  const asksMean = random.next() < 0.5
  const middle = values[(size - 1) / 2]

  return {

    difficulty: 'easy',
    hints: [asksMean ? 'mean' : 'median'],
    question: asksMean ? t.mean : t.median,
    formula: values.join(', '),
    solution: asksMean ? `(${values.join(' + ')}) : ${size} = ${total} : ${size} = ${mean}` : `${t.sorted(sorted.join(', '))}\n${t.medianIs(median)}`,
    ...numeric(asksMean ? mean : median, asksMean ? [median, total, mean + 1] : [mean, middle, median + 1]),

  }

}

export const generators: Record<TopicId, Generator[]> = {

  numbers: [logarithms, powers, percentChange, rootsSum],
  algebra: [squareExpansion, substitution],
  equations: [quadratic, linearInequality],
  systems: [linearSystem],
  functions: [parabolaVertex, lineThroughPoints],
  sequences: [arithmeticSequence, geometricSequence],
  trigonometry: [trigRatio, trigValue],
  planimetry: [inscribedAngle, isoscelesTriangle, pythagoras],
  analytic: [midpoint, segmentLength, slope],
  stereometry: [cubeDiagonal, solidVolume],
  combinatorics: [threeDigitNumbers, handshakes],
  probability: [diceSum, urn, statistics],

}

export function createProblem(topic: TopicId, random: Random, t: Texts): Problem {

  const { answer, wrong, fallback, ...draft } = random.pick(generators[topic])(random, t)
  const options = [answer]

  for (const option of wrong) if (options.length < 4 && !options.includes(option)) options.push(option)

  for (let step = 1; options.length < 4 && step < 40; step++) {

    const option = fallback(Math.ceil(step / 2) * (step % 2 === 1 ? 1 : -1))

    if (!options.includes(option)) options.push(option)

  }

  const answers = random.shuffle(options)

  return { topic, ...draft, answers, correct: answers.indexOf(answer) }

}