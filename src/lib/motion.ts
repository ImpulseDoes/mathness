import { FadeInDown } from 'react-native-reanimated'

const STAGGER_MS = 70

export function enterFromBelow(index = 0) {

  return FadeInDown.delay(index * STAGGER_MS).duration(320)

}