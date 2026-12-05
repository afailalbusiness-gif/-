package com.studio.a672026

import com.studio.a672026.R
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat

class BackgroundExecutionService : Service() {
    private var wakeLock: PowerManager.WakeLock? = null

    companion object {
        private const val CH_ID = "apk_studio_persist_bg"
        private const val NOTIF_ID = 7701

        fun start(ctx: Context, title: String?, text: String?) {
            val i = Intent(ctx, BackgroundExecutionService::class.java).apply {
                putExtra("title", title); putExtra("text", text)
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) ctx.startForegroundService(i) else ctx.startService(i)
        }
        fun stop(ctx: Context) {
            ctx.stopService(Intent(ctx, BackgroundExecutionService::class.java))
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        ensureChannel()
        try {
            if (wakeLock?.isHeld != true) {
                val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "com.studio.a672026:PersistentBgLock").apply {
                    setReferenceCounted(false); acquire()
                }
            }
        } catch (_: Exception) {}
        val title = intent?.getStringExtra("title")?.takeIf { it.isNotBlank() } ?: "APK Studio Pro Running"
        val text = intent?.getStringExtra("text")?.takeIf { it.isNotBlank() } ?: "Active timers & audio keep running"
        val notif = buildNotif(title, text)
        if (Build.VERSION.SDK_INT >= 34) startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
        else startForeground(NOTIF_ID, notif)
        return START_STICKY
    }

    override fun onDestroy() {
        try { if (wakeLock?.isHeld == true) wakeLock?.release() } catch (_: Exception) {}
        super.onDestroy()
    }

    private fun ensureChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            if (nm.getNotificationChannel(CH_ID) == null) nm.createNotificationChannel(NotificationChannel(CH_ID, "Background Service", NotificationManager.IMPORTANCE_LOW))
        }
    }

    private fun buildNotif(title: String, text: String): Notification {
        val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
        val pi = if (launchIntent != null) PendingIntent.getActivity(this, 0, launchIntent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE) else null
        val smallIcon = applicationInfo.icon.takeIf { it != 0 } ?: R.mipmap.ic_launcher
        return NotificationCompat.Builder(this, CH_ID)
            .setSmallIcon(smallIcon).setContentTitle(title).setContentText(text).setOngoing(true)
            .apply { if (pi != null) setContentIntent(pi) }.build()
    }
}
