package expo.modules.focusguard

import android.accessibilityservice.AccessibilityService
import android.os.SystemClock
import android.view.accessibility.AccessibilityEvent
import android.widget.Toast

class FocusBlockerService : AccessibilityService() {

  private var lastBlockAt = 0L

  override fun onAccessibilityEvent(event: AccessibilityEvent?) {

    if (event?.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return

    val opened = event.packageName?.toString() ?: return

    if (opened == packageName || !FocusSession.isBlocked(this, opened)) return

    val now = SystemClock.elapsedRealtime()

    if (now - lastBlockAt < BLOCK_COOLDOWN_MS) return

    lastBlockAt = now
    performGlobalAction(GLOBAL_ACTION_HOME)

    runCatching { startActivity(FocusSession.openIntent(this)) }

    FocusSession.blockedMessage(this)?.let { Toast.makeText(this, it, Toast.LENGTH_SHORT).show() }

  }

  override fun onInterrupt() {}

  private companion object {

    const val BLOCK_COOLDOWN_MS = 700L

  }
}