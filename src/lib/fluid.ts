const FULL_STRETCH = 0.75
const THINNING = 0.14
const NECK = 0.5

export function getFluidPath(left: number, right: number, radius: number, centerY: number, spanLength: number) {

  'worklet'

  const stretch = Math.min(1, spanLength / FULL_STRETCH)
  const drop = radius * (1 - THINNING * stretch)
  const separation = Math.min(1, (right - left) / (radius * 2))
  const neck = drop * (1 - NECK * stretch * separation ** 2)
  const middle = (left + right) / 2
  const handle = (right - left) / 4
  const top = centerY - drop
  const bottom = centerY + drop

  return [

    `M ${left} ${top}`,
    `C ${left + handle} ${top} ${middle - handle} ${centerY - neck} ${middle} ${centerY - neck}`,
    `C ${middle + handle} ${centerY - neck} ${right - handle} ${top} ${right} ${top}`,
    `A ${drop} ${drop} 0 0 1 ${right} ${bottom}`,
    `C ${right - handle} ${bottom} ${middle + handle} ${centerY + neck} ${middle} ${centerY + neck}`,
    `C ${middle - handle} ${centerY + neck} ${left + handle} ${bottom} ${left} ${bottom}`,
    `A ${drop} ${drop} 0 0 1 ${left} ${top} Z`,

  ].join(' ')

}