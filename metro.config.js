const { getDefaultConfig } = require('expo/metro-config')
const { withNativeWind } = require('nativewind/metro')

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname)

config.resolver.sourceExts.push('sql')

// expo-sqlite on web loads SQLite as .wasm
config.resolver.assetExts.push('wasm')

module.exports = withNativeWind(config, { input: './src/global.css' })