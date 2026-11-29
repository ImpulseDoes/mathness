package expo.modules.focusguard

import android.content.Context
import android.content.Intent
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class FocusStartOptions : Record {

  @Field val endsAt: Double = 0.0
  @Field val totalMs: Double = 0.0
  @Field val title: String = ""
  @Field val text: String = ""
  @Field val color: Double = 0.0
  @Field val url: String = ""
  @Field val blockedMessage: String = ""
  @Field val blocked: List<String> = emptyList()
  @Field val useDnd: Boolean = false
  @Field val useBlocking: Boolean = false

}

class FocusGuardModule : Module() {

  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {

    Name("FocusGuard")

    Function("start") { options: FocusStartOptions ->

      FocusSession.start(context, options)

    }

    Function("stop") {

      FocusSession.stop(context)

    }

    Function("getStatus") {

      mapOf("hasDndAccess" to FocusSession.hasDndAccess(context), "isBlockerEnabled" to FocusSession.isBlockerEnabled(context))

    }

    Function("openDndSettings") {

      openSettings(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS)

    }

    Function("openBlockerSettings") {

      openSettings(Settings.ACTION_ACCESSIBILITY_SETTINGS)

    }

  }

  private fun openSettings(action: String) {

    context.startActivity(Intent(action).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))

  }
}