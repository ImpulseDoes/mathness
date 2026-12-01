import { parseMath, type MathNode } from './parse'

function wrap(text: string) {

  return text.length > 1 ? `(${text})` : text

}

function nodesToText(nodes: MathNode[]): string {

  return nodes.map((node) => {

    switch (node.kind) {

      case 'text': return node.style === 'relation' || node.style === 'operator' ? ` ${node.value} ` : node.value
      case 'space': return ' '
      case 'frac': return node.isStack ? `${nodesToText(node.num)} nad ${nodesToText(node.den)}` : `${wrap(nodesToText(node.num))}/${wrap(nodesToText(node.den))}`
      case 'sqrt': return `√${wrap(nodesToText(node.body))}`
      case 'scripts': return `${nodesToText(node.base)}${node.sub ? `_${wrap(nodesToText(node.sub))}` : ''}${node.sup ? `^${wrap(nodesToText(node.sup))}` : ''}`
      case 'delim': return `${node.open}${nodesToText(node.body)}${node.close}`
      case 'cases': return node.rows.map((row) => row.map(nodesToText).join(' ')).join('; ')
      case 'vector': return `wektor ${nodesToText(node.body)}`

    }

  }).join('').replace(/\s+/g, ' ').trim()

}

export function mathToPlainText(source: string) {

  return nodesToText(parseMath(source))

}

export function toPlainText(text: string) {

  return text
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, math: string) => ` ${mathToPlainText(math)} `)
    .replace(/\$([^$]+)\$/g, (_, math: string) => mathToPlainText(math))
    .replace(/\|/g, ' ')
    .replace(/-{3,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

}