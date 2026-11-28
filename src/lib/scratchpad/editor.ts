export type Token = {

  id: number
  text: string
  isRaised: boolean
  order: number

}

export type Editor = {

  tokens: Token[]
  caret: number
  isRaised: boolean
  nextId: number

}

export const NEW_LINE = '\n'
export const emptyEditor: Editor = { tokens: [], caret: 0, isRaised: false, nextId: 0 }

const MAX_TOKENS = 600
const POWER_ENDINGS = [NEW_LINE, '=', '≈', '<', '>', '≤', '≥', '≠']

export function insertTokens(editor: Editor, texts: string[]): Editor {

  if (editor.tokens.length + texts.length > MAX_TOKENS) return editor

  const isRaised = editor.isRaised && !texts.some((text) => POWER_ENDINGS.includes(text))
  const inserted = texts.map((text, order) => ({ id: editor.nextId + order, text, isRaised, order }))

  return {

    tokens: [...editor.tokens.slice(0, editor.caret), ...inserted, ...editor.tokens.slice(editor.caret)],
    caret: editor.caret + inserted.length,
    isRaised,
    nextId: editor.nextId + inserted.length,

  }

}

export function deleteToken(editor: Editor): Editor {

  if (editor.caret === 0) return editor

  const caret = editor.caret - 1

  return { ...editor, tokens: editor.tokens.filter((_, index) => index !== caret), caret, isRaised: editor.tokens[caret].isRaised }

}

export function clearTokens(editor: Editor): Editor {

  return editor.tokens.length === 0 ? editor : { ...emptyEditor, nextId: editor.nextId }

}

export function placeCaret(editor: Editor, caret: number): Editor {

  return { ...editor, caret, isRaised: editor.tokens[caret - 1]?.isRaised ?? false }

}

export function moveCaret(editor: Editor, direction: 1 | -1): Editor {

  if (direction === 1 && editor.isRaised && !editor.tokens[editor.caret]?.isRaised) return { ...editor, isRaised: false }

  const caret = editor.caret + direction

  return caret < 0 || caret > editor.tokens.length ? editor : placeCaret(editor, caret)

}

export function togglePower(editor: Editor): Editor {

  return { ...editor, isRaised: !editor.isRaised }

}

export function getLine({ tokens, caret }: Editor) {

  const start = tokens.findLastIndex((token, index) => index < caret && token.text === NEW_LINE) + 1
  const end = tokens.findIndex((token, index) => index >= caret && token.text === NEW_LINE)

  return { tokens: tokens.slice(start, end === -1 ? undefined : end), end: end === -1 ? tokens.length : end }

}

export function getText({ tokens }: Editor) {

  return tokens.map(({ text, isRaised }, index) => (isRaised && !tokens[index - 1]?.isRaised ? `^${text}` : text)).join('')

}