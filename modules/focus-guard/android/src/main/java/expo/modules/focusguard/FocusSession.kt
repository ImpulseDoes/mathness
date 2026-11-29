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
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build
import android.provider.Settings
import kotlin.math.ceil

object FocusSession {

  const val NOTIFICATION_ID = 4210

  private const val PREFS = "focus_guard"
  private const val CHANNEL_ID = "focus_live"
  private const val END_REQUEST = 4211
  private const val OPEN_REQUEST = 4212
  private const val KEY_ENDS_AT = "endsAt"
  private const val KEY_TOTAL = "totalMs"
  private const val KEY_TITLE = "title"
  private const val KEY_TEXT = "text"
  private const val KEY_COLOR = "color"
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
      .putLong(KEY_TOTAL, options.totalMs.toLong())
      .putString(KEY_TITLE, options.title)
      .putString(KEY_TEXT, options.text)
      .putInt(KEY_COLOR, options.color.toLong().toInt())
      .putStringSet(KEY_BLOCKED, if (options.useBlocking) options.blocked.toSet() else emptySet())
      .putString(KEY_MESSAGE, options.blockedMessage)
      .putString(KEY_URL, options.url)
      .commit()

    if (options.useDnd) enableDnd(context) else restoreDnd(context)

    scheduleEnd(context, endsAt)
    runCatching { FocusTimerService.start(context) }.onFailure { notify(context) }

  }

  fun stop(context: Context) {

    prefs(context).edit().remove(KEY_ENDS_AT).remove(KEY_BLOCKED).commit()
    restoreDnd(context)
    context.stopService(Intent(context, FocusTimerService::class.java))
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

  fun notify(context: Context) {

    if (!isActive(context)) return

    runCatching { notifications(context).notify(NOTIFICATION_ID, buildNotification(context)) }

  }

  fun buildNotification(context: Context): Notification {

    ensureChannel(context)

    val prefs = prefs(context)
    val endsAt = prefs.getLong(KEY_ENDS_AT, 0L)
    val totalMs = prefs.getLong(KEY_TOTAL, 0L).coerceAtLeast(1000L)
    val leftMs = (endsAt - System.currentTimeMillis()).coerceIn(0L, totalMs)
    val totalSeconds = ceil(totalMs / 1000.0).toInt()
    val leftSeconds = ceil(leftMs / 1000.0).toInt()
    val color = prefs.getInt(KEY_COLOR, 0)
    val open = PendingIntent.getActivity(context, OPEN_REQUEST, openIntent(context), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    @Suppress("DEPRECATION")
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(context, CHANNEL_ID) else Notification.Builder(context)

    builder
      .setSmallIcon(R.drawable.focus_guard_timer)
      .setContentTitle(formatClock(leftSeconds))
      .setContentText(listOfNotNull(prefs.getString(KEY_TITLE, null), prefs.getString(KEY_TEXT, null)).filter { it.isNotBlank() }.joinToString(" · "))
      .setColor(color)
      .setShowWhen(false)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setCategory(Notification.CATEGORY_PROGRESS)
      .setVisibility(Notification.VISIBILITY_PUBLIC)
      .setContentIntent(open)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.BAKLAVA) {

      val style = Notification.ProgressStyle()
        .setStyledByProgress(true)
        .setProgressSegments(listOf(Notification.ProgressStyle.Segment(totalSeconds).setColor(color)))
        .setProgress(totalSeconds - leftSeconds)
        .setProgressTrackerIcon(Icon.createWithResource(context, R.drawable.focus_guard_tracker))

      builder
        .setStyle(style)
        .setShortCriticalText(formatShort(leftSeconds))
        .setRequestPromotedOngoing(true)

    } else {

      builder.setProgress(totalSeconds, totalSeconds - leftSeconds, false)

    }

    return builder.build()

  }

  private fun formatClock(seconds: Int) = "%02d:%02d".format(seconds / 60, seconds % 60)

  private fun formatShort(seconds: Int) = if (seconds >= 60) "${ceil(seconds / 60.0).toInt()} min" else "${seconds}s"

  private fun ensureChannel(context: Context) {

    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return

    val channel = NotificationChannel(CHANNEL_ID, context.getString(R.string.focus_channel_name), NotificationManager.IMPORTANCE_DEFAULT).apply {

      setSound(null, null)
      enableVibration(false)
      setShowBadge(false)

    }

    notifications(context).createNotificationChannel(channel)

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