import { create } from 'zustand'

type OverlayState = {

  isDismissingAll: boolean
  isTaskOpen: boolean
  isBankOpen: boolean
  isNotificationsOpen: boolean
  isAccountMenuOpen: boolean

}

export const useOverlayStore = create<OverlayState>()(() => ({ isDismissingAll: false, isTaskOpen: false, isBankOpen: false, isNotificationsOpen: false, isAccountMenuOpen: false }))

export function setBankOpen(isOpen: boolean) {

  useOverlayStore.setState({ isBankOpen: isOpen })

}

export function setAccountMenuOpen(isOpen: boolean) {

  useOverlayStore.setState({ isAccountMenuOpen: isOpen })

}