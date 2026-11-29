package expo.modules.focusguard

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.net.Uri
import android.os.Build
import android.provider.Settings

object FocusSession {

  private const val PREFS = "focus_guard"
  private const val CHANNEL_ID = "focus_session"
  private const val NOTIFICATION_ID = 4210
  private const val END_REQUEST = 4211
  private const val OPEN_REQUEST = 4212
  private const val KEY_ENDS_AT = "endsAt"
  private const val KEY_BLOCKED = "blocked"
  private const val KEY_MESSAGE = "blockedMessage"
  private const val KEY_URL = "url"
  private const val KEY_PREVIOUS_FILTER = "previousFilter"

  private fun prefs(context: Context): SharedPreferences = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  private fun notifications(context: Context): NotificationManager = context.getSystemService(NotificationManager::class.java)

  fun start(context: Context, options: FocusStartOptions) {

    val endsAt = options.endsAt.toLong()

    prefs(context).edit()
      .putLong(KEY_ENDS_AT, endsAt)
      .putStringSet(KEY_BLOCKED, if (options.useBlocking) options.blocked.toSet() else emptySet())
      .putString(KEY_MESSAGE, options.blockedMessage)
      .putString(KEY_URL, options.url)
      .apply()

    if (options.useDnd) enableDnd(context) else restoreDnd(context)

    showNotification(context, options, endsAt)
    scheduleEnd(context, endsAt)

  }

  fun stop(context: Context) {

    prefs(context).edit().remove(KEY_ENDS_AT).remove(KEY_BLOCKED).apply()
    restoreDnd(context)
    notifications(context).cancel(NOTIFICATION_ID)
    context.getSystemService(AlarmManager::class.java).cancel(endIntent(context))

  }

  fun isActive(context: Context) = prefs(context).getLong(KEY_ENDS_AT, 0L) > System.currentTimeMillis()

  fun isBlocked(context: Context, packageName: String): Boolean {

    if (!isActive(context)) return false

    return prefs(context).getStringSet(KEY_BLOCKED, emptySet())?.contains(packageName) == true

  }

  fun blockedMessage(context: Context): String? = prefs(context).getString(KEY_MESSAGE, null)

  fun openIntent(context: Context): Intent {

    val url = prefs(context).getString(KEY_URL, null)
    val intent = if (url.isNullOrEmpty()) context.packageManager.getLaunchIntentForPackage(context.packageName) ?: Intent() else Intent(Intent.ACTION_VIEW, Uri.parse(url)).setPackage(context.packageName)

    return intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)

  }

  fun hasDndAccess(context: Context) = notifications(context).isNotificationPolicyAccessGranted

  fun isBlockerEnabled(context: Context): Boolean {

    val expected = ComponentName(context, FocusBlockerService::class.java)
    val enabled = Settings.Secure.getString(context.contentResolver, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES) ?: return false

    return enabled.split(':').any { ComponentName.unflattenFromString(it) == expected }

  }

  private fun enableDnd(context: Context) {

    val manager = notifications(context)

    if (!manager.isNotificationPolicyAccessGranted) return

    val prefs = prefs(context)

    if (!prefs.contains(KEY_PREVIOUS_FILTER)) prefs.edit().putInt(KEY_PREVIOUS_FILTER, manager.currentInterruptionFilter).apply()

    manager.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_PRIORITY)

  }

  private fun restoreDnd(context: Context) {

    val prefs = prefs(context)

    if (!prefs.contains(KEY_PREVIOUS_FILTER)) return

    val previous = prefs.getInt(KEY_PREVIOUS_FILTER, NotificationManager.INTERRUPTION_FILTER_ALL)
    val manager = notifications(context)

    prefs.edit().remove(KEY_PREVIOUS_FILTER).apply()

    if (manager.isNotificationPolicyAccessGranted) manager.setInterruptionFilter(previous)

  }

  private fun showNotification(context: Context, options: FocusStartOptions, endsAt: Long) {

    val manager = notifications(context)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {

      val channel = NotificationChannel(CHANNEL_ID, context.getString(R.string.focus_channel_name), NotificationManager.IMPORTANCE_DEFAULT).apply {

        setSound(null, null)
        enableVibration(false)
        setShowBadge(false)

      }

      manager.createNotificationChannel(channel)

    }

    val open = PendingIntent.getActivity(context, OPEN_REQUEST, openIntent(context), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    @Suppress("DEPRECATION")
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(context, CHANNEL_ID) else Notification.Builder(context)

    builder
      .setSmallIcon(R.drawable.focus_guard_timer)
      .setContentTitle(options.title)
      .setContentText(options.text)
      .setColor(options.color.toLong().toInt())
      .setWhen(endsAt)
      .setShowWhen(true)
      .setUsesChronometer(true)
      .setChronometerCountDown(true)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setCategory(Notification.CATEGORY_PROGRESS)
      .setVisibility(Notification.VISIBILITY_PUBLIC)
      .setContentIntent(open)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) builder.setTimeoutAfter((endsAt - System.currentTimeMillis()).coerceAtLeast(1000L))

    requestPromotion(builder)

    runCatching { manager.notify(NOTIFICATION_ID, builder.build()) }

  }

  private fun requestPromotion(builder: Notification.Builder) {

    if (Build.VERSION.SDK_INT < 36) return

    runCatching {

      Notification.Builder::class.java.getMethod("setRequestPromotedOngoing", Boolean::class.javaPrimitiveType).invoke(builder, true)

    }

  }

  private fun endIntent(context: Context): PendingIntent = PendingIntent.getBroadcast(

    context,
    END_REQUEST,
    Intent(context, FocusEndReceiver::class.java),
    PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,

  )

  private fun scheduleEnd(context: Context, endsAt: Long) {

    context.getSystemService(AlarmManager::class.java).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, endsAt, endIntent(context))

  }
}