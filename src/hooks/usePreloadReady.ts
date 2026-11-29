import { useDeferredValue } from 'react'
import { useIntroStore } from '@/stores/introStore'

export function usePreloadReady() {

  const isIntroDone = useIntroStore((state) => state.phase === 'done')

  return useDeferredValue(isIntroDone, false)

}