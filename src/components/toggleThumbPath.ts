export const THUMB_SIZE = 22
export const HOLE_RADIUS = 7

const RADIUS = THUMB_SIZE / 2
const HOLE_POINTS = 18
const HOLE_CLOSED_AT = 0.9
const WOBBLE = 0.3

function holePoint(index: number, radius: number, wobble: number, phase: number) {

  'worklet'

  const angle = (index / HOLE_POINTS) * Math.PI * 2
  const wave = 0.6 * Math.sin(angle * 3 + phase * 4) + 0.4 * Math.sin(angle * 2 - phase * 5)
  const distance = radius * (1 + wobble * wave)

  return [RADIUS + Math.cos(angle) * distance, RADIUS + Math.sin(angle) * distance]

}

export function toggleThumbPath(progress: number) {

  'worklet'

  const disc = `M 0 ${RADIUS} A ${RADIUS} ${RADIUS} 0 1 1 ${THUMB_SIZE} ${RADIUS} A ${RADIUS} ${RADIUS} 0 1 1 0 ${RADIUS} Z`
  const fill = Math.min(1, progress / HOLE_CLOSED_AT)

  if (fill === 1) return disc

  const radius = HOLE_RADIUS * (1 - fill)
  const wobble = WOBBLE * Math.sin(fill * Math.PI)
  let [x, y] = holePoint(0, radius, wobble, fill)
  const [lastX, lastY] = holePoint(HOLE_POINTS - 1, radius, wobble, fill)
  let hole = `M ${(lastX + x) / 2} ${(lastY + y) / 2}`

  for (let index = 1; index <= HOLE_POINTS; index++) {

    const [nextX, nextY] = holePoint(index, radius, wobble, fill)

    hole += ` Q ${x} ${y} ${(x + nextX) / 2} ${(y + nextY) / 2}`
    x = nextX
    y = nextY

  }

  return `${disc} ${hole} Z`

}