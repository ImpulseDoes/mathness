const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')

module.exports = defineConfig([

  expoConfig,

  {

    ignores: ['dist/*', 'drizzle/*'],

  },

  {

    files: ['src/lib/storage.ts', 'src/lib/notifications.ts'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },

  },

])