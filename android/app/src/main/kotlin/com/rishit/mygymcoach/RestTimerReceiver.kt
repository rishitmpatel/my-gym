package com.rishit.mygymcoach

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

class RestTimerReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        val exerciseName = intent.getStringExtra(EXTRA_EXERCISE_NAME).orEmpty()
        val token = intent.getLongExtra(EXTRA_TOKEN, 0L)
        showNotification(context, exerciseName, token)
    }

    companion object {
        const val CHANNEL_ID = "mygym_rest_timer"
        const val NOTIFICATION_ID = 4201
        const val EXTRA_EXERCISE_NAME = "exercise_name"
        const val EXTRA_TOKEN = "timer_token"
        private const val PREFS_NAME = "mygym_timer_prefs"
        const val KEY_ACTIVE_TOKEN = "active_token"
        private const val KEY_LAST_NOTIFIED_TOKEN = "last_notified_token"

        fun ensureChannel(context: Context) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                if (nm.getNotificationChannel(CHANNEL_ID) == null) {
                    val ch = NotificationChannel(
                        CHANNEL_ID,
                        "Workout Rest Timer",
                        NotificationManager.IMPORTANCE_HIGH
                    ).apply {
                        description = "Notifies you when your rest timer finishes so you can use other apps between sets."
                        enableVibration(true)
                    }
                    nm.createNotificationChannel(ch)
                }
            }
        }

        fun setActiveToken(context: Context, token: Long) {
            context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putLong(KEY_ACTIVE_TOKEN, token)
                .apply()
        }

        fun showNotification(context: Context, exerciseName: String, token: Long) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val activeToken = prefs.getLong(KEY_ACTIVE_TOKEN, 0L)
            val lastNotified = prefs.getLong(KEY_LAST_NOTIFIED_TOKEN, 0L)

            if (token != 0L && (activeToken != token || lastNotified == token)) {
                return
            }
            if (token != 0L) {
                prefs.edit().putLong(KEY_LAST_NOTIFIED_TOKEN, token).apply()
            }

            ensureChannel(context)

            val tapIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingTap = PendingIntent.getActivity(
                context,
                NOTIFICATION_ID,
                tapIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            val body = if (exerciseName.isNotBlank()) {
                "Time for your next set — $exerciseName"
            } else {
                "Time for your next set!"
            }

            val notification = NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle("Rest Complete!")
                .setContentText(body)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setDefaults(NotificationCompat.DEFAULT_ALL)
                .setAutoCancel(true)
                .setContentIntent(pendingTap)
                .build()

            try {
                NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, notification)
            } catch (_: SecurityException) {
            }
        }
    }
}
