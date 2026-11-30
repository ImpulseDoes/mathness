import { parseMath, splitBreakable, type MathNode } from './parse'

export type InlineItem =
  | { kind: 'word', text: string }
  | { kind: 'gap' }
  | { kind: 'math', nodes: MathNode[] }

export type Block =
  | { kind: 'paragraph', items: InlineItem[] }
  | { kind: 'display', nodes: MathNode[] }
  | { kind: 'table', rows: InlineItem[][][] }

function pushText(items: InlineItem[], text: string) {

  const parts = text.split(/(\s+)/)

  for (const part of parts) {

    if (part === '') continue

    if (/^\s+$/.test(part)) {

      const previous = items[items.length - 1]

      if (previous?.kind === 'word') items[items.length - 1] = { kind: 'word', text: `${previous.text} ` }
      else if (previous) items.push({ kind: 'gap' })

      continue

    }

    items.push({ kind: 'word', text: part })

  }
}

export function parseInline(text: string) {

  const items: InlineItem[] = []
  const parts = text.split(/(\$[^$]+\$)/)

  for (const part of parts) {

    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {

      for (const chunk of splitBreakable(parseMath(part.slice(1, -1)))) items.push({ kind: 'math', nodes: chunk })

    } else {

      pushText(items, part)

    }
  }

  return items

}

function parseTable(lines: string[]): Block {

  const rows = lines
    .filter((line) => !/^\|?\s*:?-{2,}/.test(line.trim()))
    .map((line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => parseInline(cell.trim())))

  return { kind: 'table', rows }

}

export function parseRichText(source: string): Block[] {

  const blocks: Block[] = []
  const parts = source.split(/(\$\$[\s\S]+?\$\$)/)

  for (const part of parts) {

    if (part.startsWith('$$') && part.endsWith('$$')) {

      blocks.push({ kind: 'display', nodes: parseMath(part.slice(2, -2).trim()) })
      continue

    }

    for (const paragraph of part.split(/\n\s*\n/)) {

      const lines = paragraph.split('\n').filter((line) => line.trim() !== '')

      if (lines.length === 0) continue

      if (lines.every((line) => line.trim().startsWith('|'))) {

        blocks.push(parseTable(lines))
        continue

      }

      const items = parseInline(lines.join(' ').trim())

      if (items.length > 0) blocks.push({ kind: 'paragraph', items })

    }
  }

  return blocks
}