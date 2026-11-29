import type { ConfigContext, ExpoConfig } from 'expo/config'

type ChildProcess = { execSync: (command: string, options: { stdio: string[] }) => { toString: () => string } }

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

export default ({ config }: ConfigContext) => ({ ...config, extra: { ...config.extra, commit: getCommit() } }) as ExpoConfig