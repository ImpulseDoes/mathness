export type MathNode =
  | { kind: 'text', value: string, style: 'italic' | 'upright' | 'operator' | 'relation' | 'tight' }
  | { kind: 'space', em: number }
  | { kind: 'frac', num: MathNode[], den: MathNode[], isStack?: boolean }
  | { kind: 'sqrt', body: MathNode[], index: MathNode[] | null }
  | { kind: 'scripts', base: MathNode[], sup: MathNode[] | null, sub: MathNode[] | null }
  | { kind: 'delim', open: string, close: string, body: MathNode[] }
  | { kind: 'cases', rows: MathNode[][][] }
  | { kind: 'vector', body: MathNode[] }

const SYMBOLS: Record<string, string> = {

  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ', omega: 'ω',
  Delta: 'Δ', Gamma: 'Γ', Omega: 'Ω', Sigma: 'Σ', Pi: 'Π', Phi: 'Φ',
  infty: '∞', colon: ':', angle: '∡', circ: '°', degree: '°', ldots: '…', dots: '…', cdots: '⋯', emptyset: '∅', varnothing: '∅', partial: '∂',
  '{': '{', '}': '}', '%': '%', '#': '#', '&': '&', '_': '_', '|': '‖',

}

const RELATIONS: Record<string, string> = {

  geq: '≥', ge: '≥', leq: '≤', le: '≤', neq: '≠', ne: '≠', approx: '≈', equiv: '≡', in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆',
  Rightarrow: '⇒', Leftrightarrow: '⇔', rightarrow: '→', to: '→', iff: '⇔', implies: '⇒', parallel: '∥', perp: '⊥', sim: '∼',

}

const OPERATORS: Record<string, string> = {

  cdot: '·', times: '×', div: ':', pm: '±', mp: '∓', cup: '∪', cap: '∩', setminus: '∖',

}

const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'tg', 'ctg', 'cot', 'log', 'ln', 'lim', 'max', 'min', 'exp'])

const SPACES: Record<string, number> = { ',': 0.17, ':': 0.22, ';': 0.28, ' ': 0.28, quad: 1, qquad: 2, '!': 0 }

const RELATION_CHARS: Record<string, string> = { '=': '=', '<': '<', '>': '>' }
const OPERATOR_CHARS: Record<string, string> = { '+': '+', '-': '−', '*': '·' }

const MATHCAL: Record<string, string> = { O: '𝒪', A: '𝒜', B: 'ℬ', C: '𝒞', L: 'ℒ', P: '𝒫', S: '𝒮' }
const MATHBB: Record<string, string> = { N: 'ℕ', Z: 'ℤ', Q: 'ℚ', R: 'ℝ', C: 'ℂ' }

class Parser {

  private index = 0

  constructor(private readonly source: string) {}

  private peek() {

    return this.source[this.index]

  }

  private skipSpaces() {

    while (this.peek() === ' ' || this.peek() === '\n' || this.peek() === '\t') this.index++

  }

  private readCommand() {

    this.index++

    const start = this.index

    if (/[a-zA-Z]/.test(this.peek() ?? '')) {

      while (/[a-zA-Z]/.test(this.peek() ?? '')) this.index++

      return this.source.slice(start, this.index)

    }

    this.index++

    return this.source.slice(start, this.index)

  }

  private readRawGroup() {

    this.skipSpaces()

    if (this.peek() !== '{') return this.source[this.index++] ?? ''

    let depth = 0
    const start = this.index + 1

    for (; this.index < this.source.length; this.index++) {

      const char = this.peek()

      if (char === '\\') this.index++
      else if (char === '{') depth++
      else if (char === '}' && --depth === 0) break

    }

    return this.source.slice(start, this.index++)

  }

  private readArgument(): MathNode[] {

    this.skipSpaces()

    if (this.peek() === '{') {

      this.index++

      return this.parseList('}')

    }

    const atom = this.parseAtom()

    return atom ? [atom] : []

  }

  private readDelimiter() {

    this.skipSpaces()

    if (this.peek() === '\\') {

      const command = this.readCommand()

      if (command === '{' || command === 'lbrace') return '{'
      if (command === '}' || command === 'rbrace') return '}'
      if (command === 'langle') return '⟨'
      if (command === 'rangle') return '⟩'
      if (command === '|') return '‖'

      return ''

    }

    const char = this.source[this.index++] ?? ''

    return char === '.' ? '' : char

  }

  private parseCases(): MathNode {

    const rows: MathNode[][][] = [[[]]]

    while (this.index < this.source.length) {

      if (this.source.startsWith('\\end', this.index)) {

        this.index += 4
        this.readRawGroup()
        break

      }

      if (this.source.startsWith('\\\\', this.index)) {

        this.index += 2
        rows.push([[]])
        continue

      }

      if (this.peek() === '&') {

        this.index++
        rows[rows.length - 1].push([])
        continue

      }

      const atom = this.parseAtom()
      const row = rows[rows.length - 1]

      if (atom) row[row.length - 1].push(atom)

    }

    return { kind: 'cases', rows: rows.filter((row) => row.some((cell) => cell.length > 0)) }

  }

  private parseCommand(): MathNode | null {

    const command = this.readCommand()

    if (command in SPACES) return { kind: 'space', em: SPACES[command] }
    if (command in SYMBOLS) return { kind: 'text', value: SYMBOLS[command], style: 'upright' }
    if (command in RELATIONS) return { kind: 'text', value: RELATIONS[command], style: 'relation' }
    if (command in OPERATORS) return { kind: 'text', value: OPERATORS[command], style: 'operator' }
    if (FUNCTIONS.has(command)) return { kind: 'text', value: `${command} `, style: 'upright' }

    switch (command) {

      case 'frac': case 'dfrac': case 'tfrac': {

        const num = this.readArgument()

        return { kind: 'frac', num, den: this.readArgument() }

      }

      case 'binom': {

        const num = this.readArgument()

        return { kind: 'delim', open: '(', close: ')', body: [{ kind: 'frac', num, den: this.readArgument(), isStack: true }] }

      }

      case 'sqrt': {

        this.skipSpaces()

        let index: MathNode[] | null = null

        if (this.peek() === '[') {

          this.index++
          index = this.parseList(']')

        }

        return { kind: 'sqrt', index, body: this.readArgument() }

      }

      case 'left': {

        const open = this.readDelimiter()
        const body = this.parseList('\\right')

        return { kind: 'delim', open, close: this.readDelimiter(), body }

      }

      case 'begin': {

        const environment = this.readRawGroup()

        if (environment === 'cases') return this.parseCases()

        return { kind: 'delim', open: '', close: '', body: this.parseList('\\end') }

      }

      case 'text': case 'textrm': case 'mathrm': case 'operatorname': case 'textbf': case 'mathbf':

        return { kind: 'text', value: `${this.readRawGroup()}${command === 'operatorname' ? ' ' : ''}`, style: 'upright' }

      case 'mathcal': {

        const letter = this.readRawGroup()

        return { kind: 'text', value: MATHCAL[letter] ?? letter, style: 'upright' }

      }

      case 'mathbb': {

        const letter = this.readRawGroup()

        return { kind: 'text', value: MATHBB[letter] ?? letter, style: 'upright' }

      }

      case 'overrightarrow': case 'vec': case 'overline':

        return { kind: 'vector', body: this.readArgument() }

      case 'right': case 'end':

        return null

      default:

        return { kind: 'text', value: command, style: 'upright' }

    }
  }

  private parseAtom(): MathNode | null {

    const char = this.peek()

    if (char === undefined) return null

    if (char === ' ' || char === '\n' || char === '\t') {

      this.index++

      return null

    }

    if (char === '\\') return this.parseCommand()

    if (char === '{') {

      this.index++

      const group = this.parseList('}')

      if (group.length === 1 && group[0].kind === 'text' && group[0].value === ',') return { kind: 'text', value: ',', style: 'tight' }

      return group.length === 1 ? group[0] : { kind: 'delim', open: '', close: '', body: group }

    }

    if (/[0-9.]/.test(char)) {

      const start = this.index

      while (/[0-9.]/.test(this.peek() ?? '')) this.index++

      return { kind: 'text', value: this.source.slice(start, this.index), style: 'upright' }

    }

    this.index++

    if (/[a-zA-Z]/.test(char)) return { kind: 'text', value: char, style: 'italic' }
    if (char in RELATION_CHARS) return { kind: 'text', value: RELATION_CHARS[char], style: 'relation' }
    if (char in OPERATOR_CHARS) return { kind: 'text', value: OPERATOR_CHARS[char], style: 'operator' }
    if (char === '\'') return { kind: 'text', value: '′', style: 'upright' }

    return { kind: 'text', value: char, style: 'upright' }

  }

  parseList(until: string | null = null): MathNode[] {

    const nodes: MathNode[] = []

    while (this.index < this.source.length) {

      if (until && this.source.startsWith(until, this.index)) {

        this.index += until === '\\right' || until === '\\end' ? 0 : until.length

        if (until === '\\right') this.index += 6
        if (until === '\\end') {

          this.index += 4
          this.readRawGroup()

        }

        return nodes

      }

      const char = this.peek()

      if (char === '}' || char === '&') {

        this.index++
        continue

      }

      if (char === '^' || char === '_') {

        this.index++

        const argument = this.readArgument()
        const previous = nodes.pop()
        const base = previous ? [previous] : []

        if (char === '^' && argument.length === 1 && argument[0].kind === 'text' && argument[0].value === '°') {

          nodes.push(...base, argument[0])
          continue

        }

        if (previous?.kind === 'scripts' && ((char === '^' && !previous.sup) || (char === '_' && !previous.sub))) {

          nodes.push({ ...previous, [char === '^' ? 'sup' : 'sub']: argument })
          continue

        }

        nodes.push({ kind: 'scripts', base, sup: char === '^' ? argument : null, sub: char === '_' ? argument : null })
        continue

      }

      const atom = this.parseAtom()

      if (atom) nodes.push(atom)

    }

    return nodes

  }
}

export function parseMath(source: string) {

  return new Parser(source).parseList()

}

export function splitBreakable(nodes: MathNode[]) {

  const chunks: MathNode[][] = [[]]

  nodes.forEach((node, index) => {

    chunks[chunks.length - 1].push(node)

    const isBreak = node.kind === 'text' && (node.style === 'relation' || (node.value === ',' && nodes[index + 1]?.kind !== 'text'))

    if (isBreak && index < nodes.length - 1) chunks.push([])

  })

  return chunks.filter((chunk) => chunk.length > 0)

}