import * as Haptics from 'expo-haptics'

import { useSettingsStore } from '@/stores/settingsStore'

export function tapHaptic() {

  if (!useSettingsStore.getState().hapticsEnabled) return

  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

}