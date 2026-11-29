import type { ConfigContext, ExpoConfig } from 'expo/config'

type ChildProcess = { execSync: (command: string, options: { stdio: string[] }) => { toString: () => string } }
type Variant = 'development' | 'nightly' | 'release'

const PALETTE_ICONS = ['ocean', 'aurora', 'violet', 'rose', 'sunset', 'graphite']

const VARIANTS = {

  development: { name: 'Mathness (Client)', id: 'pl.idoes.math.devclient', scheme: 'mathness-client' },
  nightly: { name: 'Mathness (Nightly)', id: 'pl.idoes.math.dev', scheme: 'mathness-nightly' },

}

const variant: Variant = ['nightly', 'release'].includes(process.env.APP_VARIANT ?? '') ? (process.env.APP_VARIANT as Variant) : 'development'
const isUnstable = variant !== 'release'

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

  const ids = isUnstable ? ['nightly', ...PALETTE_ICONS] : PALETTE_ICONS

  return ids.map((id) => ({ id, folder: `assets/appIcons/${id}` }))

}

export default ({ config }: ConfigContext) => {

  const unstable = variant === 'release' ? null : VARIANTS[variant]

  return {

    ...config,
    name: unstable?.name ?? config.name,
    scheme: unstable?.scheme ?? config.scheme,
    icon: unstable ? './assets/appIcons/nightly/icon.png' : config.icon,

    ios: {

      ...config.ios,
      bundleIdentifier: unstable?.id ?? config.ios?.bundleIdentifier,

    },

    android: {

      ...config.android,
      package: unstable?.id ?? config.android?.package,
      adaptiveIcon: { ...config.android?.adaptiveIcon, ...(unstable && { backgroundColor: '#0f1034', backgroundImage: './assets/appIcons/nightly/background.png' }) },

    },

    plugins: [...(config.plugins ?? []), ['./plugins/withAppIcons', { icons: getIcons(), defaultId: isUnstable ? 'nightly' : 'ocean' }]],
    extra: { ...config.extra, commit: getCommit(), variant },

  } as ExpoConfig

}