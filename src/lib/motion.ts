import { Easing, FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated'

const STAGGER_MS = 50

export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1)
export const STATE_MS = 180
export const OPEN_SCREEN = { duration: 320, easing: Easing.bezier(0.4, 0, 0.2, 1) }
export const CLOSE_SCREEN = { duration: 280, easing: Easing.bezier(0.4, 0, 0.2, 1) }
export const CLOSE_DRAGGED_SCREEN = { duration: 320, easing: EASE_OUT }
export const CONTENT_IN = { duration: 280, easing: EASE_OUT }
export const CONTENT_OUT_MS = 120

export const appear = FadeIn.duration(STATE_MS)
export const disappear = FadeOut.duration(110)

export function enterFromBelow(index = 0) {

  return FadeInDown.delay(index * STAGGER_MS).duration(260).easing(EASE_OUT)

}