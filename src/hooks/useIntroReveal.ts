import { useEffect } from 'react'
import { useIntroStore } from '@/stores/introStore'
import { useAppTheme } from '@/theme/appTheme'

export function useIntroReveal() {

  const { palette } = useAppTheme()
  const release = useIntroStore((state) => state.release)
  const isRevealed = useIntroStore((state) => state.phase === 'revealed' || state.phase === 'done')

  useEffect(() => {

    release([palette.dark.stops[2], palette.dark.stops[3]])

  }, [release, palette])

  return isRevealed

}