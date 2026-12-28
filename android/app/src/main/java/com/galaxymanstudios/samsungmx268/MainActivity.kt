package com.galaxymanstudios.samsungmx268

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private val ioExecutor = Executors.newCachedThreadPool()
    private var filePathCallback: ValueCallback<Array<Uri>>? = null

    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val callback = filePathCallback
        filePathCallback = null
        if (callback == null) return@registerForActivityResult

        val data = result.data
        val uris = if (result.resultCode == RESULT_OK && data != null) {
            when {
                data.clipData != null -> {
                    val count = data.clipData!!.itemCount
                    Array(count) { i -> data.clipData!!.getItemAt(i).uri }
                }
                data.data != null -> arrayOf(data.data!!)
                else -> null
            }
        } else {
            null
        }
        callback.onReceiveValue(uris)
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        WindowCompat.setDecorFitsSystemWindows(window, true)
        window.statusBarColor = Color.parseColor("#B5CEF7")
        window.navigationBarColor = Color.parseColor("#B8CEF5")

        webView = WebView(this)
        webView.setBackgroundColor(Color.parseColor("#BBD2F6"))
        setContentView(webView)

        ViewCompat.setOnApplyWindowInsetsListener(webView) { v, insets ->
            val sysBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(sysBars.left, sysBars.top, sysBars.right, sysBars.bottom)
            insets
        }

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = true
            mediaPlaybackRequiresUserGesture = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
            useWideViewPort = true
            loadWithOverviewMode = true
            builtInZoomControls = false
            displayZoomControls = false
            setSupportMultipleWindows(false)
            textZoom = 100
        }

        webView.addJavascriptInterface(NativeBridge(), "AndroidNativeBridge")

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                val response = assetLoader.shouldInterceptRequest(request.url)
                if (response != null) {
                    val path = request.url.path ?: ""
                    if (path.endsWith(".js", ignoreCase = true)) {
                        response.mimeType = "application/javascript"
                    } else if (path.endsWith(".css", ignoreCase = true)) {
                        response.mimeType = "text/css"
                    } else if (path.endsWith(".json", ignoreCase = true) || path.endsWith(".webmanifest", ignoreCase = true)) {
                        response.mimeType = "application/json"
                    } else if (path.endsWith(".svg", ignoreCase = true)) {
                        response.mimeType = "image/svg+xml"
                    } else if (path.endsWith(".webp", ignoreCase = true)) {
                        response.mimeType = "image/webp"
                    }
                }
                return response
            }

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val uri = request.url ?: return false
                val host = uri.host ?: ""
                if (host == "appassets.androidplatform.net") {
                    return false
                }
                openExternalBrowser(uri.toString())
                return true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView,
                filePathCallback: ValueCallback<Array<Uri>>,
                fileChooserParams: FileChooserParams
            ): Boolean {
                this@MainActivity.filePathCallback?.onReceiveValue(null)
                this@MainActivity.filePathCallback = filePathCallback
                return try {
                    val intent = fileChooserParams.createIntent()
                    fileChooserLauncher.launch(intent)
                    true
                } catch (_: Exception) {
                    this@MainActivity.filePathCallback = null
                    false
                }
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript(
                    "(function(){ return window.__handleAndroidBack ? window.__handleAndroidBack() : false; })()"
                ) { result ->
                    if (result != "true") {
                        if (webView.canGoBack()) {
                            webView.goBack()
                        } else {
                            finish()
                        }
                    }
                }
            }
        })

        if (savedInstanceState == null) {
            webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")
        }
    }

    override fun onDestroy() {
        ioExecutor.shutdownNow()
        super.onDestroy()
    }

    private fun openExternalBrowser(url: String) {
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
            startActivity(intent)
        } catch (_: Exception) {
            // Ignore if no browser handler available
        }
    }

    private fun isAllowedRemoteUrl(rawUrl: String): Boolean {
        return try {
            val parsed = Uri.parse(rawUrl)
            val scheme = parsed.scheme?.lowercase() ?: ""
            val host = parsed.host?.lowercase() ?: ""
            scheme == "https" && (
                host == "api.bestbuy.com" ||
                    host == "galaxymanstudiosdeploy.github.io" ||
                    host == "raw.githubusercontent.com" ||
                    host == "docs.google.com" ||
                    host.endsWith(".googleusercontent.com") ||
                    host == "cloud.scrapehero.com" ||
                    host == "app.scrapehero.com"
                )
        } catch (_: Exception) {
            false
        }
    }

    inner class NativeBridge {
        @JavascriptInterface
        fun isNativeApp(): Boolean = true

        @JavascriptInterface
        fun getAppVersion(): String = "1.18.0"

        @JavascriptInterface
        fun setThemeBars(isDark: Boolean) {
            runOnUiThread {
                val barColor = if (isDark) Color.parseColor("#070D1D") else Color.parseColor("#B5CEF7")
                window.statusBarColor = barColor
                window.navigationBarColor = barColor
                val controller = WindowCompat.getInsetsController(window, webView)
                controller.isAppearanceLightStatusBars = !isDark
                controller.isAppearanceLightNavigationBars = !isDark
            }
        }

        @JavascriptInterface
        fun shareText(title: String, text: String) {
            runOnUiThread {
                try {
                    val shareIntent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_SUBJECT, title)
                        putExtra(Intent.EXTRA_TEXT, text)
                    }
                    startActivity(Intent.createChooser(shareIntent, title))
                } catch (_: Exception) {
                    // Ignore share errors
                }
            }
        }

        @JavascriptInterface
        fun openExternalUrl(url: String) {
            runOnUiThread { openExternalBrowser(url) }
        }

        @JavascriptInterface
        fun fetchRemoteJsonAsync(requestId: String, rawUrl: String) {
            ioExecutor.execute {
                if (!isAllowedRemoteUrl(rawUrl)) {
                    deliverHttpCallback(requestId, 403, "", "Host not allowed by native bridge")
                    return@execute
                }
                var conn: HttpURLConnection? = null
                try {
                    val url = URL(rawUrl)
                    conn = (url.openConnection() as HttpURLConnection).apply {
                        requestMethod = "GET"
                        instanceFollowRedirects = true
                        connectTimeout = 12000
                        readTimeout = 18000
                        setRequestProperty("Accept", "application/json, text/csv, text/plain, */*")
                        setRequestProperty("User-Agent", "SamsungMXAdvisory268-Android/1.20")
                    }
                    val status = conn.responseCode
                    val stream = if (status in 200..299) conn.inputStream else conn.errorStream
                    val body = if (stream != null) {
                        BufferedReader(InputStreamReader(stream, Charsets.UTF_8)).use { it.readText() }
                    } else {
                        ""
                    }
                    deliverHttpCallback(requestId, status, body, "")
                } catch (e: Exception) {
                    deliverHttpCallback(requestId, 0, "", e.message ?: "Network error")
                } finally {
                    conn?.disconnect()
                }
            }
        }

        private fun deliverHttpCallback(requestId: String, status: Int, body: String, error: String) {
            val payload = JSONObject().apply {
                put("requestId", requestId)
                put("status", status)
                put("body", body)
                put("error", error)
            }.toString()
            runOnUiThread {
                webView.evaluateJavascript(
                    "window.__onAndroidHttpResponse && window.__onAndroidHttpResponse($payload);",
                    null
                )
            }
        }
    }
}
