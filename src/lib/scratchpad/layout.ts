import { NEW_LINE, type Token } from './editor'

export type Cell = {

  row: number
  column: number

}

const WIDE_SYMBOLS = /^[%∞Δ≈≠]$/
const RAISED_WIDTH = 0.65

export function getTokenWidth({ text, isRaised }: Token) {

  const width = text.length > 1 ? 2 : WIDE_SYMBOLS.test(text) ? 1.5 : 1

  return isRaised ? width * RAISED_WIDTH : width

}

export function layoutTokens(tokens: Token[], columns: number) {

  const cells: Cell[] = []
  let row = 0
  let column = 0

  for (const token of tokens) {

    if (token.text === NEW_LINE) {

      cells.push({ row, column })
      row++
      column = 0

      continue

    }

    const width = getTokenWidth(token)

    if (column + width > columns) {

      row++
      column = 0

    }

    cells.push({ row, column })
    column += width

  }

  if (column >= columns) {

    row++
    column = 0

  }

  cells.push({ row, column })

  return { cells, rowCount: row + 1 }

}

export function findCaret(cells: Cell[], row: number, column: number) {

  const lastRow = cells[cells.length - 1].row
  const targetRow = Math.min(row, lastRow)
  let caret = cells.length - 1

  if (row > lastRow) return caret

  for (let index = 0, nearest = Infinity; index < cells.length; index++) {

    const distance = Math.abs(cells[index].column - column)

    if (cells[index].row !== targetRow || distance >= nearest) continue

    caret = index
    nearest = distance

  }

  return caret
}