import type { ConfigContext, ExpoConfig } from 'expo/config'

type ChildProcess = { execSync: (command: string, options: { stdio: string[] }) => { toString: () => string } }

const PALETTE_ICONS = ['ocean', 'aurora', 'violet', 'rose', 'sunset', 'graphite']
const isDev = (process.env.APP_VARIANT ?? 'development') === 'development'

function getCommit() {

  const fromEnv = process.env.EAS_BUILD_GIT_COMMIT_HASH ?? process.env.GITHUB_SHA

  if (fromEnv) return fromEnv.slice(0, 7)

  try {

    const { execSync }: ChildProcess = require('node:child_process')

    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()

  } catch {

    return null

  }

}

function getIcons() {

  const ids = isDev ? ['nightly', ...PALETTE_ICONS] : PALETTE_ICONS

  return ids.map((id) => ({ id, folder: `assets/appIcons/${id}` }))

}

export default ({ config }: ConfigContext) => ({

  ...config,
  name: isDev ? 'mathness dev' : config.name,
  scheme: isDev ? 'mathness-dev' : config.scheme,
  icon: isDev ? './assets/appIcons/nightly/icon.png' : config.icon,

  ios: {

    ...config.ios,
    bundleIdentifier: isDev ? 'pl.idoes.math.dev' : config.ios?.bundleIdentifier,

  },

  android: {

    ...config.android,
    package: isDev ? 'pl.idoes.math.dev' : config.android?.package,
    adaptiveIcon: { ...config.android?.adaptiveIcon, ...(isDev && { backgroundColor: '#05031a', backgroundImage: './assets/appIcons/nightly/background.png' }) },

  },

  plugins: [...(config.plugins ?? []), ['./plugins/withAppIcons', { icons: getIcons(), defaultId: isDev ? 'nightly' : 'ocean' }]],
  extra: { ...config.extra, commit: getCommit(), variant: isDev ? 'development' : 'release' },

}) as ExpoConfig