import { create } from 'zustand'

type OverlayState = {

  isDismissingAll: boolean
  isTaskOpen: boolean
  isNotificationsOpen: boolean

}

export const useOverlayStore = create<OverlayState>()(() => ({ isDismissingAll: false, isTaskOpen: false, isNotificationsOpen: false }))