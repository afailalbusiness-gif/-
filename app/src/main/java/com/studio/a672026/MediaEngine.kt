package com.studio.a672026

import com.studio.a672026.R
import android.content.Context
import com.yausername.ffmpeg.FFmpeg
import com.yausername.youtubedl_android.YoutubeDL
import com.yausername.youtubedl_android.YoutubeDLRequest
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

object MediaEngine {
    const val DEFAULT_UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
    @Volatile private var initialized = false

    @Synchronized
    fun ensureInit(ctx: Context) {
        if (!initialized) {
            YoutubeDL.getInstance().init(ctx.applicationContext)
            FFmpeg.getInstance().init(ctx.applicationContext)
            initialized = true
        }
    }

    fun updateEngine(ctx: Context, channelName: String = "NIGHTLY"): String {
        ensureInit(ctx)
        val ch = if (channelName.uppercase() == "STABLE") YoutubeDL.UpdateChannel.STABLE else YoutubeDL.UpdateChannel.NIGHTLY
        val status = YoutubeDL.getInstance().updateYoutubeDL(ctx.applicationContext, ch)
        return JSONObject().put("ok", true).put("status", status?.name ?: "DONE").toString()
    }

    fun classifyError(rawMsg: String?): String {
        val raw = (rawMsg ?: "Unknown error").trim()
        val low = raw.lowercase()
        val code = when {
            low.contains("login") || low.contains("cookies") || low.contains("sign in") -> "LOGIN_REQUIRED"
            low.contains("rate-limit") || low.contains("429") -> "RATE_LIMIT"
            low.contains("private") -> "PRIVATE_VIDEO"
            low.contains("404") || low.contains("unavailable") -> "NOT_FOUND"
            low.contains("geo") || low.contains("country") -> "GEO_BLOCKED"
            low.contains("network") || low.contains("timed out") -> "NETWORK_ERROR"
            else -> "EXTRACTION_ERROR"
        }
        val cleanLine = raw.lines().firstOrNull { it.contains("ERROR:") } ?: raw.lines().lastOrNull { it.isNotBlank() } ?: raw
        return JSONObject().put("ok", false).put("code", code).put("error", cleanLine.replace("ERROR:", "").trim().take(240)).toString()
    }

    private fun applyCommonOptions(ctx: Context, req: YoutubeDLRequest, cookies: String?, userAgent: String?) {
        req.addOption("--no-warnings")
        req.addOption("--no-playlist")
        req.addOption("--user-agent", userAgent?.takeIf { it.isNotBlank() } ?: DEFAULT_UA)
        if (!cookies.isNullOrBlank()) {
            val cookieFile = File(ctx.cacheDir, "ytdl_cookies.txt")
            cookieFile.writeText(cookies)
            req.addOption("--cookies", cookieFile.absolutePath)
        }
    }

    fun extractInfoJson(ctx: Context, url: String, cookies: String? = null, userAgent: String? = null): String {
        ensureInit(ctx)
        val req = YoutubeDLRequest(url)
        applyCommonOptions(ctx, req, cookies, userAgent)
        val info = YoutubeDL.getInstance().getInfo(req)
        val root = JSONObject().put("ok", true).put("title", info.title ?: "").put("duration", info.duration).put("thumbnail", info.thumbnail ?: "")
        val fmts = JSONArray()
        (info.formats ?: emptyList()).forEach { f ->
            fmts.put(JSONObject().put("formatId", f.formatId ?: "").put("ext", f.ext ?: "").put("height", f.height).put("fileSize", f.fileSize))
        }
        root.put("formats", fmts)
        return root.toString()
    }

    fun downloadMedia(ctx: Context, url: String, format: String, processId: String, cookies: String? = null, userAgent: String? = null, onProgress: (Float, Long, String) -> Unit): File? {
        ensureInit(ctx)
        val workDir = File(ctx.cacheDir, "ytdl_" + processId)
        if (!workDir.exists()) workDir.mkdirs()
        val request = YoutubeDLRequest(url)
        applyCommonOptions(ctx, request, cookies, userAgent)
        request.addOption("-o", workDir.absolutePath + "/%(title).80s.%(ext)s")
        request.addOption("--no-mtime")
        if (format.isNotBlank()) request.addOption("-f", format)
        YoutubeDL.getInstance().execute(request, processId) { progress, eta, line -> onProgress(progress, eta, line ?: "") }
        return workDir.listFiles()?.firstOrNull { it.isFile && it.length() > 0 }
    }

    fun cancel(processId: String) {
        try { YoutubeDL.getInstance().destroyProcessById(processId) } catch (_: Exception) {}
    }
}
