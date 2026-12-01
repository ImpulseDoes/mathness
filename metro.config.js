const { getDefaultConfig } = require('expo/metro-config')
const { withNativeWind } = require('nativewind/metro')

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname)

config.resolver.sourceExts.push('sql')
config.resolver.assetExts.push('wasm')

if (process.env.EAS_BUILD) config.maxWorkers = 2

config.server.enhanceMiddleware = (middleware) => (req, res, next) => {

  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless')
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')

  middleware(req, res, next)

}

module.exports = withNativeWind(config, { input: './src/global.css' })