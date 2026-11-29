import { create } from 'zustand'

type OverlayState = {

  isDismissingAll: boolean
  isTaskOpen: boolean
  isNotificationsOpen: boolean
  isAccountMenuOpen: boolean

}

export const useOverlayStore = create<OverlayState>()(() => ({ isDismissingAll: false, isTaskOpen: false, isNotificationsOpen: false, isAccountMenuOpen: false }))

export function setAccountMenuOpen(isOpen: boolean) {

  useOverlayStore.setState({ isAccountMenuOpen: isOpen })

}