package expo.modules.appicon

import android.app.Activity
import android.content.Context
import android.os.Build
import android.os.Bundle
import android.view.Display
import expo.modules.core.interfaces.Package
import expo.modules.core.interfaces.ReactActivityLifecycleListener

class HighRefreshRatePackage : Package {

  override fun createReactActivityLifecycleListeners(activityContext: Context?): List<ReactActivityLifecycleListener> = listOf(

    object : ReactActivityLifecycleListener {

      override fun onCreate(activity: Activity, savedInstanceState: Bundle?) {

        preferFastestMode(activity)

      }

      override fun onResume(activity: Activity) {

        preferFastestMode(activity)

      }

    },

  )

  private fun preferFastestMode(activity: Activity) {

    @Suppress("DEPRECATION")
    val display: Display = (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) activity.display else activity.windowManager.defaultDisplay) ?: return
    val current = display.mode
    val fastest = display.supportedModes
      .filter { it.physicalWidth == current.physicalWidth && it.physicalHeight == current.physicalHeight }
      .maxByOrNull { it.refreshRate } ?: return
    val attributes = activity.window.attributes

    if (attributes.preferredDisplayModeId == fastest.modeId) return

    attributes.preferredDisplayModeId = fastest.modeId
    activity.window.attributes = attributes

  }
}