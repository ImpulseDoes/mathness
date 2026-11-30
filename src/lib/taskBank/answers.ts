export function normalizeAnswer(value: string) {

  return value
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/</g, '[')
    .replace(/>/g, ']')
    .replace(/;/g, ',')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/^[a-zα-ω]=(?=.)/, '')

}

export function isAcceptedAnswer(value: string, accepted: string[]) {

  const normalized = normalizeAnswer(value)

  return normalized.length > 0 && accepted.some((answer) => normalizeAnswer(answer) === normalized)

}