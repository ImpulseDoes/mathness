import { requireOptionalNativeModule } from 'expo'
import { AppState, Platform } from 'react-native'
import { useEffect, useState } from 'react'

export const DISTRACTING_APPS = [

  'com.instagram.android',
  'com.instagram.barcelona',
  'com.zhiliaoapp.musically',
  'com.ss.android.ugc.trill',
  'com.facebook.katana',
  'com.facebook.lite',
  'com.twitter.android',
  'com.snapchat.android',
  'com.reddit.frontpage',
  'com.google.android.youtube',
  'com.pinterest',
  'tv.twitch.android.app',
  'com.netflix.mediaclient',
  'com.bereal.ft',
  'com.tinder',
  'com.king.candycrushsaga',

]

export type FocusGuardOptions = {

  endsAt: number
  totalMs: number
  title: string
  text: string
  color: number
  url: string
  blockedMessage: string
  blocked: string[]
  useDnd: boolean
  useBlocking: boolean

}

export type FocusGuardStatus = {

  hasDndAccess: boolean
  isBlockerEnabled: boolean

}

type FocusGuardModule = {

  start: (options: FocusGuardOptions) => void
  stop: () => void
  getStatus: () => FocusGuardStatus
  openDndSettings: () => void
  openBlockerSettings: () => void

}

export const focusGuard = Platform.OS === 'android' ? requireOptionalNativeModule<FocusGuardModule>('FocusGuard') : null

export function useFocusGuardStatus() {

  const [status, setStatus] = useState(() => focusGuard?.getStatus() ?? null)

  useEffect(() => {

    if (!focusGuard) return

    const subscription = AppState.addEventListener('change', (state) => {

      if (state === 'active') setStatus(focusGuard.getStatus())

    })

    return () => subscription.remove()

  }, [])

  return status

}