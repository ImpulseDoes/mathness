const { copyFileSync, mkdirSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')
const { AndroidConfig, withAndroidManifest, withDangerousMod } = require('expo/config-plugins')

const LAUNCHER = 'android.intent.category.LAUNCHER'

function aliasName(id) {

  return `.AppIcon${id[0].toUpperCase()}${id.slice(1)}`

}

function isLauncherFilter(filter) {

  return (filter.category ?? []).some((category) => category.$['android:name'] === LAUNCHER)

}

function withIconResources(config, { icons }) {

  return withDangerousMod(config, ['android', async (mod) => {

    const res = join(mod.modRequest.platformProjectRoot, 'app/src/main/res')
    const anydpi = join(res, 'mipmap-anydpi-v26')
    const xxxhdpi = join(res, 'mipmap-xxxhdpi')

    mkdirSync(anydpi, { recursive: true })
    mkdirSync(xxxhdpi, { recursive: true })

    for (const { id, folder } of icons) {

      const source = join(mod.modRequest.projectRoot, folder)

      copyFileSync(join(source, 'background.png'), join(xxxhdpi, `ic_launcher_${id}_background.png`))
      copyFileSync(join(source, 'legacy.png'), join(xxxhdpi, `ic_launcher_${id}.png`))

      writeFileSync(join(anydpi, `ic_launcher_${id}.xml`), [

        '<?xml version="1.0" encoding="utf-8"?>',
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">',
        `  <background android:drawable="@mipmap/ic_launcher_${id}_background" />`,
        '  <foreground android:drawable="@mipmap/ic_launcher_foreground" />',
        '  <monochrome android:drawable="@mipmap/ic_launcher_monochrome" />',
        '</adaptive-icon>',
        '',

      ].join('\n'))

    }

    return mod

  }])

}

function withIconAliases(config, { icons, defaultId }) {

  return withAndroidManifest(config, (mod) => {

    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults)
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(mod.modResults)
    const launcherFilter = (activity['intent-filter'] ?? []).find(isLauncherFilter)

    activity['intent-filter'] = (activity['intent-filter'] ?? []).filter((filter) => !isLauncherFilter(filter))

    const filter = launcherFilter ?? {

      action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
      category: [{ $: { 'android:name': LAUNCHER } }],

    }

    application['activity-alias'] = icons.map(({ id }) => ({

      $: {

        'android:name': aliasName(id),
        'android:targetActivity': activity.$['android:name'],
        'android:enabled': String(id === defaultId),
        'android:exported': 'true',
        'android:icon': `@mipmap/ic_launcher_${id}`,
        'android:roundIcon': `@mipmap/ic_launcher_${id}`,

      },
      'intent-filter': [filter],

    }))

    return mod

  })

}

module.exports = function withAppIcons(config, options) {

  return withIconAliases(withIconResources(config, options), options)

}