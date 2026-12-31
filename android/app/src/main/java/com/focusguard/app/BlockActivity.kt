package com.focusguard.app

import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

/**
 * Native full-screen OLED block shield displayed over blocked apps, Reels, Shorts, or websites.
 */
class BlockActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val titleText = intent.getStringExtra("title") ?: "Distraction Guarded"
        val reasonText = intent.getStringExtra("reason") ?: "Stay locked in on your focus session."
        val resistCount = intent.getIntExtra("count", 1)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#050705"))
            setPadding(64, 96, 64, 96)
        }

        val shield = TextView(this).apply {
            text = "🛡️"
            textSize = 64f
            gravity = Gravity.CENTER
        }

        val title = TextView(this).apply {
            text = titleText
            textSize = 26f
            setTextColor(Color.parseColor("#F7FCF6"))
            typeface = Typeface.DEFAULT_BOLD
            gravity = Gravity.CENTER
            setPadding(0, 32, 0, 12)
        }

        val sub = TextView(this).apply {
            text = "$reasonText\n\nDistractions resisted today: $resistCount"
            textSize = 15f
            setTextColor(Color.parseColor("#93A094"))
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, 48)
        }

        val backBtn = Button(this).apply {
            text = "Back to Focus Guard"
            setTextColor(Color.parseColor("#090D09"))
            setBackgroundColor(Color.parseColor("#7CE063"))
            typeface = Typeface.DEFAULT_BOLD
            setPadding(48, 32, 48, 32)
            setOnClickListener {
                startActivity(Intent(this@BlockActivity, MainActivity::class.java).apply {
                    addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
                })
                finish()
            }
        }

        root.addView(shield)
        root.addView(title)
        root.addView(sub)
        root.addView(backBtn)
        setContentView(root)
    }
}
