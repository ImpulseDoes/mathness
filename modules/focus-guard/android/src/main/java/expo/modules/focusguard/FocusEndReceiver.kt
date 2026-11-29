package expo.modules.focusguard

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class FocusEndReceiver : BroadcastReceiver() {

  override fun onReceive(context: Context, intent: Intent) {

    if (!FocusSession.isActive(context)) FocusSession.stop(context)

  }
}