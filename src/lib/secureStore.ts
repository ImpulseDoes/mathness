import * as SecureStore from 'expo-secure-store'

const ACCESS_TOKEN = 'auth.accessToken'
const REFRESH_TOKEN = 'auth.refreshToken'

export const tokens = {

  getAccessToken: () => SecureStore.getItemAsync(ACCESS_TOKEN),
  getRefreshToken: () => SecureStore.getItemAsync(REFRESH_TOKEN),

  async set({ accessToken, refreshToken }: { accessToken: string; refreshToken?: string }) {

    await SecureStore.setItemAsync(ACCESS_TOKEN, accessToken)

    if (refreshToken) await SecureStore.setItemAsync(REFRESH_TOKEN, refreshToken)

  },

  async clear() {

    await Promise.all([

      SecureStore.deleteItemAsync(ACCESS_TOKEN),
      SecureStore.deleteItemAsync(REFRESH_TOKEN),

    ])

  },

}