package expo.modules.appicon

import android.content.ComponentName
import android.content.Context
import android.content.pm.ActivityInfo
import android.content.pm.PackageManager
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class AppIconModule : Module() {

  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {

    Name("AppIcon")

    Function("getIcons") {

      aliases().map { iconId(it) }

    }

    Function("getIcon") {

      aliases().firstOrNull { isEnabled(it) }?.let { iconId(it) }

    }

    Function("setIcon") { id: String ->

      val aliases = aliases()
      val target = aliases.firstOrNull { iconId(it) == id } ?: return@Function false

      if (isEnabled(target)) return@Function true

      setEnabled(target, true)
      aliases.filter { it.name != target.name }.forEach { setEnabled(it, false) }

      true

    }

  }

  private fun aliases(): List<ActivityInfo> {

    val flags = PackageManager.GET_ACTIVITIES or PackageManager.MATCH_DISABLED_COMPONENTS

    @Suppress("DEPRECATION")
    val info = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) context.packageManager.getPackageInfo(context.packageName, PackageManager.PackageInfoFlags.of(flags.toLong())) else context.packageManager.getPackageInfo(context.packageName, flags)

    return info.activities.orEmpty().filter { it.targetActivity != null && it.name.substringAfterLast('.').startsWith(PREFIX) }

  }

  private fun iconId(alias: ActivityInfo) = alias.name.substringAfterLast('.').removePrefix(PREFIX).replaceFirstChar { it.lowercaseChar() }

  private fun isEnabled(alias: ActivityInfo) = when (context.packageManager.getComponentEnabledSetting(ComponentName(context.packageName, alias.name))) {

    PackageManager.COMPONENT_ENABLED_STATE_ENABLED -> true
    PackageManager.COMPONENT_ENABLED_STATE_DEFAULT -> alias.enabled
    else -> false

  }

  private fun setEnabled(alias: ActivityInfo, isEnabled: Boolean) {

    val state = if (isEnabled) PackageManager.COMPONENT_ENABLED_STATE_ENABLED else PackageManager.COMPONENT_ENABLED_STATE_DISABLED

    context.packageManager.setComponentEnabledSetting(ComponentName(context.packageName, alias.name), state, PackageManager.DONT_KILL_APP)

  }

  private companion object {

    const val PREFIX = "AppIcon"

  }
}