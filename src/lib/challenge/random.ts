export type Random = {

  next: () => number
  int: (min: number, max: number) => number
  pick: <T>(items: readonly T[]) => T
  sign: () => 1 | -1
  shuffle: <T>(items: readonly T[]) => T[]

}

function hash(text: string) {

  let value = 2166136261

  for (let index = 0; index < text.length; index++) value = Math.imul(value ^ text.charCodeAt(index), 16777619)

  return value >>> 0

}

export function createRandom(seed: string): Random {

  let state = hash(seed)

  function next() {

    state = (state + 0x6d2b79f5) >>> 0

    let value = state

    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296

  }

  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1))

  return {

    next,
    int,
    pick: (items) => items[int(0, items.length - 1)],
    sign: () => (next() < 0.5 ? 1 : -1),

    shuffle: (items) => {

      const result = [...items]

      for (let index = result.length - 1; index > 0; index--) {

        const other = int(0, index)
        const item = result[index]

        result[index] = result[other]
        result[other] = item

      }

      return result

    },
  }
}