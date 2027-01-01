package com.focusguard.app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.provider.Settings
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.math.abs

/**
 * Keeps Focus Guard alive in the background during active focus sessions,
 * shows a floating timer popup overlay when Display over other apps is granted,
 * and auto-stops when the session timer ends.
 */
class FocusTimerService : Service() {

    companion object {
        const val CHANNEL_ID = "focus_guard_timer"
        const val NOTIF_ID = 1001
        const val ACTION_START = "com.focusguard.app.START_FOCUS"
        const val ACTION_STOP = "com.focusguard.app.STOP_FOCUS"
    }

    private val handler = Handler(Looper.getMainLooper())
    private var currentSubject = "Study"
    private var sessionStartMs = 0L
    private var tickerRunning = false
    private var tickCount = 0

    private var windowManager: WindowManager? = null
    private var overlayView: View? = null
    private var overlayTimerText: TextView? = null
    private var overlayParams: WindowManager.LayoutParams? = null

    private val tickRunnable = object : Runnable {
        override fun run() {
            val store = GuardConfigStore(this@FocusTimerService)
            val endMs = store.focusEndEpochMs
            if (!store.isFocusActive) {
                stopAll()
                return
            }

            val now = System.currentTimeMillis()
            val displayClock: String
            val notifText: String

            if (endMs > 0L) {
                val remMs = endMs - now
                if (remMs <= 0L) {
                    store.isFocusActive = false
                    stopAll()
                    return
                }
                val totalSecs = ((remMs + 999L) / 1000L).toInt()
                val mins = totalSecs / 60
                val secs = totalSecs % 60
                displayClock = String.format("%02d:%02d", mins, secs)
                val remMins = ((remMs + 59_999L) / 60_000L).toInt()
                notifText = "$remMins min left · Apps & Reels guarded"
            } else {
                val elapsedSecs = ((now - sessionStartMs).coerceAtLeast(0L) / 1000L).toInt()
                val mins = elapsedSecs / 60
                val secs = elapsedSecs % 60
                displayClock = String.format("%02d:%02d", mins, secs)
                notifText = "Stopwatch $displayClock · Apps & Reels guarded"
            }

            overlayTimerText?.text = displayClock
            if (overlayView == null && Settings.canDrawOverlays(this@FocusTimerService)) {
                showFloatingTimer(displayClock)
            }

            if (tickCount % 15 == 0) {
                val nm = getSystemService(NotificationManager::class.java)
                nm.notify(NOTIF_ID, buildNotification(notifText))
            }
            tickCount++
            handler.postDelayed(this, 1000L)
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            GuardConfigStore(this).isFocusActive = false
            stopAll()
            return START_NOT_STICKY
        }

        currentSubject = intent?.getStringExtra("subject") ?: "Study"
        if (sessionStartMs == 0L) sessionStartMs = System.currentTimeMillis()
        createChannel()
        startForeground(NOTIF_ID, buildNotification("Distracting apps, Reels & Shorts are guarded."))

        if (Settings.canDrawOverlays(this) && overlayView == null) {
            showFloatingTimer("--:--")
        }

        if (!tickerRunning) {
            tickerRunning = true
            tickCount = 0
            handler.post(tickRunnable)
        }
        return START_NOT_STICKY
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        GuardConfigStore(this).isFocusActive = false
        stopAll()
        super.onTaskRemoved(rootIntent)
    }

    override fun onDestroy() {
        handler.removeCallbacks(tickRunnable)
        tickerRunning = false
        removeFloatingTimer()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun stopAll() {
        handler.removeCallbacks(tickRunnable)
        tickerRunning = false
        removeFloatingTimer()
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    private fun showFloatingTimer(initialClock: String) {
        if (!Settings.canDrawOverlays(this) || overlayView != null) return
        try {
            val wm = getSystemService(WINDOW_SERVICE) as WindowManager
            windowManager = wm

            val density = resources.displayMetrics.density
            val padH = (14 * density).toInt()
            val padV = (8 * density).toInt()

            val pillBg = GradientDrawable().apply {
                setColor(Color.parseColor("#E60D140E"))
                cornerRadius = 999f * density
                setStroke((1.5f * density).toInt(), Color.parseColor("#7CE063"))
            }

            val container = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                background = pillBg
                setPadding(padH, padV, padH, padV)
                elevation = 10f * density
            }

            val dot = TextView(this).apply {
                text = "🛡️ "
                textSize = 13f
            }

            val timerTv = TextView(this).apply {
                text = initialClock
                textSize = 14f
                setTextColor(Color.parseColor("#7CE063"))
                typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
            }
            overlayTimerText = timerTv

            val subjTv = TextView(this).apply {
                text = " · $currentSubject"
                textSize = 12f
                setTextColor(Color.parseColor("#DCE6DC"))
                maxLines = 1
            }

            container.addView(dot)
            container.addView(timerTv)
            container.addView(subjTv)

            val params = WindowManager.LayoutParams(
                WindowManager.LayoutParams.WRAP_CONTENT,
                WindowManager.LayoutParams.WRAP_CONTENT,
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                PixelFormat.TRANSLUCENT
            ).apply {
                gravity = Gravity.TOP or Gravity.END
                x = (16 * density).toInt()
                y = (48 * density).toInt()
            }
            overlayParams = params

            var startX = 0
            var startY = 0
            var touchX = 0f
            var touchY = 0f
            var moved = false

            container.setOnTouchListener { _, event ->
                when (event.action) {
                    MotionEvent.ACTION_DOWN -> {
                        startX = params.x
                        startY = params.y
                        touchX = event.rawX
                        touchY = event.rawY
                        moved = false
                        true
                    }
                    MotionEvent.ACTION_MOVE -> {
                        val dx = (touchX - event.rawX).toInt()
                        val dy = (event.rawY - touchY).toInt()
                        if (abs(dx) > 8 || abs(dy) > 8) moved = true
                        params.x = startX + dx
                        params.y = startY + dy
                        wm.updateViewLayout(container, params)
                        true
                    }
                    MotionEvent.ACTION_UP -> {
                        if (!moved) {
                            startActivity(
                                Intent(this@FocusTimerService, MainActivity::class.java).apply {
                                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
                                }
                            )
                        }
                        true
                    }
                    else -> false
                }
            }

            wm.addView(container, params)
            overlayView = container
        } catch (_: Exception) {
        }
    }

    private fun removeFloatingTimer() {
        val v = overlayView ?: return
        try {
            windowManager?.removeView(v)
        } catch (_: Exception) {
        }
        overlayView = null
        overlayTimerText = null
    }

    private fun buildNotification(text: String): Notification {
        val openIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE
        )

        val builder = Notification.Builder(this, CHANNEL_ID)
            .setContentTitle("Focus Guard Active · $currentSubject")
            .setContentText(text)
            .setSmallIcon(android.R.drawable.ic_lock_idle_lock)
            .setContentIntent(openIntent)
            .setOngoing(true)

        val store = GuardConfigStore(this)
        if (!store.strictMode) {
            val stopIntent = PendingIntent.getService(
                this,
                1,
                Intent(this, FocusTimerService::class.java).apply { action = ACTION_STOP },
                PendingIntent.FLAG_IMMUTABLE
            )
            builder.addAction(
                Notification.Action.Builder(null, "Stop Focus", stopIntent).build()
            )
        }
        return builder.build()
    }

    private fun createChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val ch = NotificationChannel(
                CHANNEL_ID,
                "Focus Timer",
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(ch)
        }
    }
}
