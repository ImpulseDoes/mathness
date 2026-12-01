const { withGradleProperties } = require('expo/config-plugins')

const PROPERTIES = {

  'kotlin.compiler.execution.strategy': 'in-process',

}

module.exports = function withGradleMemory(config) {

  return withGradleProperties(config, (mod) => {

    for (const [key, value] of Object.entries(PROPERTIES)) {

      mod.modResults = mod.modResults.filter((item) => item.type !== 'property' || item.key !== key)
      mod.modResults.push({ type: 'property', key, value })

    }

    return mod

  })
}