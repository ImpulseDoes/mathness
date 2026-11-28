import { isRunningInExpoGo } from 'expo'

export const devBuildFeaturesEnabled = !isRunningInExpoGo()