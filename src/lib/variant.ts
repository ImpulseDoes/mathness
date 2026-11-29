import Constants from 'expo-constants'

export type AppVariant = 'development' | 'nightly' | 'release'

const declared: unknown = Constants.expoConfig?.extra?.variant

export const appVariant: AppVariant = declared === 'nightly' || declared === 'release' ? declared : 'development'