package com.nutricalc.app

import android.app.Activity
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.DisplayMetrics
import android.view.Gravity
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.widget.FrameLayout
import com.google.ads.mediation.admob.AdMobAdapter
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import org.json.JSONObject

/**
 * Native Kotlin Google Mobile Ads SDK Bridge for NUTRITION CALCULATOR.
 *
 * Catatan Arsitektur:
 * - Runtime utama Capacitor Android menggunakan plugin resmi `@capacitor-community/admob`
 *   melalui `src/services/admobService.ts`.
 * - Class ini disediakan sebagai WebView `@JavascriptInterface` opsional / cadangan
 *   ("AndroidAdMobBridge") jika aplikasi dibungkus langsung dengan Android WebView tanpa Capacitor,
 *   dengan metode yang 100% selaras dengan `AndroidAdMobWebViewBridge` di `src/types/admob.ts`.
 */
class AdMobBridge(
    private val activity: Activity,
    private val rootContainer: FrameLayout
) {
    private val mainHandler = Handler(Looper.getMainLooper())
    private var initialized = false
    private var bannerView: AdView? = null
    private var interstitialAd: InterstitialAd? = null
    private var rewardedAd: RewardedAd? = null

    private fun buildAdRequest(nonPersonalized: Boolean): AdRequest {
        val builder = AdRequest.Builder()
        if (nonPersonalized) {
            val extras = Bundle().apply {
                putString("npa", "1")
            }
            builder.addNetworkExtrasBundle(AdMobAdapter::class.java, extras)
        }
        return builder.build()
    }

    private fun adaptiveBannerSize(): AdSize {
        val display = activity.windowManager.defaultDisplay
        val metrics = DisplayMetrics()
        @Suppress("DEPRECATION")
        display.getMetrics(metrics)
        val adWidth = (metrics.widthPixels / metrics.density).toInt().coerceAtLeast(320)
        return AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(activity, adWidth)
    }

    @JavascriptInterface
    fun initialize(configJson: String) {
        mainHandler.post {
            if (initialized) return@post
            try {
                JSONObject(configJson)
            } catch (_: Exception) {
                // Tetap lanjutkan inisialisasi SDK meskipun JSON opsional tidak lengkap
            }
            MobileAds.initialize(activity) {
                initialized = true
            }
        }
    }

    @JavascriptInterface
    fun showBanner(adUnitId: String, npa: Boolean) {
        if (adUnitId.isBlank()) return
        mainHandler.post {
            if (bannerView != null) {
                bannerView?.visibility = android.view.View.VISIBLE
                return@post
            }

            val adView = AdView(activity).apply {
                this.adUnitId = adUnitId
                setAdSize(adaptiveBannerSize())
                adListener = object : AdListener() {
                    override fun onAdFailedToLoad(error: LoadAdError) {
                        visibility = android.view.View.GONE
                    }
                }
            }

            val params = FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
            )

            rootContainer.addView(adView, params)
            adView.loadAd(buildAdRequest(npa))
            bannerView = adView
        }
    }

    @JavascriptInterface
    fun hideBanner() {
        mainHandler.post {
            bannerView?.let { view ->
                rootContainer.removeView(view)
                view.destroy()
            }
            bannerView = null
        }
    }

    @JavascriptInterface
    fun prepareInterstitial(adUnitId: String, npa: Boolean) {
        if (adUnitId.isBlank()) return
        mainHandler.post {
            InterstitialAd.load(
                activity,
                adUnitId,
                buildAdRequest(npa),
                object : InterstitialAdLoadCallback() {
                    override fun onAdLoaded(ad: InterstitialAd) {
                        interstitialAd = ad
                    }

                    override fun onAdFailedToLoad(error: LoadAdError) {
                        interstitialAd = null
                    }
                }
            )
        }
    }

    @JavascriptInterface
    fun showInterstitial(): Boolean {
        val ad = interstitialAd ?: return false
        mainHandler.post {
            ad.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() {
                    interstitialAd = null
                }
            }
            ad.show(activity)
            interstitialAd = null
        }
        return true
    }

    @JavascriptInterface
    fun prepareRewarded(adUnitId: String, npa: Boolean) {
        if (adUnitId.isBlank()) return
        mainHandler.post {
            RewardedAd.load(
                activity,
                adUnitId,
                buildAdRequest(npa),
                object : RewardedAdLoadCallback() {
                    override fun onAdLoaded(ad: RewardedAd) {
                        rewardedAd = ad
                    }

                    override fun onAdFailedToLoad(error: LoadAdError) {
                        rewardedAd = null
                    }
                }
            )
        }
    }

    @JavascriptInterface
    fun showRewarded(): Boolean {
        val ad = rewardedAd ?: return false
        mainHandler.post {
            ad.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() {
                    rewardedAd = null
                }
            }
            ad.show(activity) {
                // Reward ditangani oleh sisi pemanggil saat sesi bebas banner diaktifkan
            }
            rewardedAd = null
        }
        return true
    }
}
