import { useEffect, useState } from 'react'
import { AppState } from 'react-native'
import { toDateKey } from '@/lib/calendar'

export function useToday() {

  const [today, setToday] = useState(() => toDateKey(new Date()))

  useEffect(() => {

    const refresh = () => setToday(toDateKey(new Date()))
    const midnight = new Date().setHours(24, 0, 0, 0)
    const timer = setTimeout(refresh, midnight - Date.now() + 1000)

    const subscription = AppState.addEventListener('change', (state) => {

      if (state === 'active') refresh()

    })

    return () => {

      clearTimeout(timer)
      subscription.remove()

    }

  }, [today])

  return today

}