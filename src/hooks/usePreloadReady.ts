import { useDeferredValue } from 'react'

export function usePreloadReady() {

  return useDeferredValue(true, false)

}