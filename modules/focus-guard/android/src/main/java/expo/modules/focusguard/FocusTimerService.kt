package expo.modules.focusguard

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper

class FocusTimerService : Service() {

  private val handler = Handler(Looper.getMainLooper())

  private val tick = object : Runnable {

    override fun run() {

      if (!FocusSession.isActive(this@FocusTimerService)) {

        finish()

        return

      }

      FocusSession.notify(this@FocusTimerService)
      handler.postDelayed(this, TICK_MS)

    }

  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {

    if (!FocusSession.isActive(this)) {

      finish()

      return START_NOT_STICKY

    }

    val notification = FocusSession.buildNotification(this)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) startForeground(FocusSession.NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    else startForeground(FocusSession.NOTIFICATION_ID, notification)

    handler.removeCallbacks(tick)
    handler.postDelayed(tick, TICK_MS)

    return START_NOT_STICKY

  }

  override fun onDestroy() {

    handler.removeCallbacks(tick)
    super.onDestroy()

  }

  override fun onBind(intent: Intent?): IBinder? = null

  private fun finish() {

    handler.removeCallbacks(tick)
    stopForeground(STOP_FOREGROUND_REMOVE)
    stopSelf()

  }

  companion object {

    private const val TICK_MS = 1000L

    fun start(context: Context) {

      val intent = Intent(context, FocusTimerService::class.java)

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) context.startForegroundService(intent) else context.startService(intent)

    }

  }
}