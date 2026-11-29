import * as Haptics from 'expo-haptics'
import { Platform, Vibration } from 'react-native'

import { useSettingsStore } from '@/stores/settingsStore'

export function tapHaptic() {

  if (!useSettingsStore.getState().hapticsEnabled) return

  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

}

export function keyHaptic() {

  if (!useSettingsStore.getState().hapticsEnabled) return

  if (Platform.OS === 'android') Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Keyboard_Tap)
  else Haptics.selectionAsync()

}

export function resultHaptic(isCorrect: boolean) {

  if (!useSettingsStore.getState().hapticsEnabled) return

  Haptics.notificationAsync(isCorrect ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error)

}

export function tickHaptic(isMajor: boolean) {

  if (!useSettingsStore.getState().hapticsEnabled) return

  if (Platform.OS === 'android') Vibration.vibrate(isMajor ? 28 : 14)
  else if (isMajor) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  else Haptics.selectionAsync()

}