export type FluidShape = {

  path: string
  width: number
  height: number

}

type Point = [number, number]

const CORNER_RADIUS = 1.25
const FILLED = '#'

function traceOutlines(rows: string[]) {

  const isFilled = (x: number, y: number) => rows[y]?.[x] === FILLED
  const edges = new Map<string, Point[]>()

  const addEdge = (from: Point, to: Point) => edges.set(from.join(), [...(edges.get(from.join()) ?? []), to])

  rows.forEach((row, y) => {

    for (let x = 0; x < row.length; x++) {

      if (!isFilled(x, y)) continue

      if (!isFilled(x, y - 1)) addEdge([x, y], [x + 1, y])
      if (!isFilled(x + 1, y)) addEdge([x + 1, y], [x + 1, y + 1])
      if (!isFilled(x, y + 1)) addEdge([x + 1, y + 1], [x, y + 1])
      if (!isFilled(x - 1, y)) addEdge([x, y + 1], [x, y])

    }

  })

  const outlines: Point[][] = []

  while (edges.size > 0) {

    const [startKey] = edges.keys()
    const start = startKey.split(',').map(Number) as Point
    const outline: Point[] = []
    let current = start
    let heading: Point = [0, 0]

    do {

      const key = current.join()
      const [x, y] = current
      const options = edges.get(key)!

      // Where two blocks touch only diagonally, turning outwards joins them with a fluid neck.
      const turnsOutwards = options.findIndex(([nextX, nextY]) => heading[0] * (nextY - y) - heading[1] * (nextX - x) < 0)
      const [next] = options.splice(Math.max(0, turnsOutwards), 1)
      const nextHeading: Point = [next[0] - x, next[1] - y]

      if (options.length === 0) edges.delete(key)
      if (nextHeading.join() !== heading.join()) outline.push(current)

      current = next
      heading = nextHeading

    } while (current.join() !== start.join())

    outlines.push(outline)

  }

  return outlines

}

function roundOutline(outline: Point[]) {

  const distance = (a: Point, b: Point) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])

  const towards = (from: Point, to: Point, amount: number) => {

    const ratio = amount / distance(from, to)

    return `${from[0] + (to[0] - from[0]) * ratio} ${from[1] + (to[1] - from[1]) * ratio}`

  }

  const corners = outline.map((corner, index) => {

    const previous = outline.at(index - 1)!
    const next = outline[(index + 1) % outline.length]
    const radius = Math.min(CORNER_RADIUS, distance(corner, previous) / 2, distance(corner, next) / 2)
    const isConvex = (corner[0] - previous[0]) * (next[1] - corner[1]) - (corner[1] - previous[1]) * (next[0] - corner[0]) > 0

    return `L ${towards(corner, previous, radius)} A ${radius} ${radius} 0 0 ${isConvex ? 1 : 0} ${towards(corner, next, radius)}`

  })

  return `M${corners.join(' ').slice(1)} Z`

}

export function fluidShape(rows: string[]): FluidShape {

  return {

    path: traceOutlines(rows).map(roundOutline).join(' '),
    width: Math.max(...rows.map((row) => row.length)),
    height: rows.length,

  }

}