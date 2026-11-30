function parse(version: string) {

  return version.trim().replace(/^v/, '').split('-')[0].split('.').map((part) => Number.parseInt(part, 10) || 0)

}

function compare(a: string, b: string) {

  const left = parse(a)
  const right = parse(b)

  for (let index = 0; index < 3; index++) {

    const difference = (left[index] ?? 0) - (right[index] ?? 0)

    if (difference !== 0) return Math.sign(difference)

  }

  return 0

}

function satisfiesOne(version: string, range: string) {

  const match = range.trim().match(/^(>=|<=|>|<|=|\^|~)?\s*(.+)$/)

  if (!match) return false

  const [, operator = '=', target] = match
  const order = compare(version, target)
  const [major, minor] = parse(target)
  const [ownMajor, ownMinor] = parse(version)

  switch (operator) {

    case '>=': return order >= 0
    case '<=': return order <= 0
    case '>': return order > 0
    case '<': return order < 0
    case '^': return order >= 0 && ownMajor === major
    case '~': return order >= 0 && ownMajor === major && ownMinor === minor
    default: return order === 0

  }
}

export function satisfies(version: string, ranges: string[]) {

  if (ranges.length === 0) return true

  return ranges.some((range) => range.split(/\s+(?=[<>=^~])/).every((part) => satisfiesOne(version, part)))

}