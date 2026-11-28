import { useSettingsStore } from '@/stores/settingsStore'
import { strings } from './strings'

export function useStrings() {

  return strings[useSettingsStore((state) => state.language)]

}

export function getStrings() {

  return strings[useSettingsStore.getState().language]

}