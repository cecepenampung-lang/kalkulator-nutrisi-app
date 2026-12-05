import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
} from '@capacitor-community/admob';
import { ADMOB_FREQUENCY_RULES, resolveAdMobConfig } from '../config/admob';
import { AdConsentState, AdRuntimeSnapshot } from '../types/admob';

type Listener = (snapshot: AdRuntimeSnapshot) => void;

class AndroidAdMobService {
  private readonly appLaunchTimestamp = Date.now();
  private lastInterstitialTimestamp = 0;
  private transitionCount = 0;
  private listeners = new Set<Listener>();
  private bannerListenersBound = false;
  private state: AdRuntimeSnapshot = {
    isAndroidNative: false,
    initialized: false,
    bannerVisible: false,
    bannerHeightPx: 0,
    bannerStatus: 'unavailable_web',
    interstitialShownCount: 0,
    rewardedStatus: 'unavailable_web',
    sessionBannerOptOutByReward: false,
  };

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): AdRuntimeSnapshot {
    return { ...this.state };
  }

  private emit(patch: Partial<AdRuntimeSnapshot>) {
    this.state = { ...this.state, ...patch };
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private detectAndroidNativeBridge(): 'capacitor' | 'webview' | 'none' {
    if (typeof window === 'undefined') return 'none';

    if (
      Capacitor.isNativePlatform() &&
      Capacitor.getPlatform() === 'android'
    ) {
      return 'capacitor';
    }

    if (window.AndroidAdMobBridge) {
      return 'webview';
    }

    return 'none';
  }

  private async bindCapacitorBannerListeners(): Promise<void> {
    if (this.bannerListenersBound) return;
    this.bannerListenersBound = true;

    try {
      await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (size) => {
        this.emit({
          bannerVisible: size.height > 0,
          bannerHeightPx: size.height > 0 ? size.height : 0,
          bannerStatus: size.height > 0 ? 'loaded' : this.state.bannerStatus,
        });
      });

      await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => {
        this.emit({
          bannerVisible: false,
          bannerHeightPx: 0,
          bannerStatus: 'failed',
        });
      });
    } catch {
      // Ignore listener binding issues outside native runtime
    }
  }

  /**
   * Initializes Google Mobile Ads SDK on Android only after user privacy consent is set.
   * Safe no-op on Web/PWA; never blocks or throws into calculator UI.
   */
  async initialize(consent: AdConsentState): Promise<void> {
    if (consent.choice === 'unset') return;

    const bridge = this.detectAndroidNativeBridge();
    if (bridge === 'none') {
      this.emit({
        isAndroidNative: false,
        initialized: false,
        bannerStatus: 'unavailable_web',
        rewardedStatus: 'unavailable_web',
      });
      return;
    }

    const config = resolveAdMobConfig();
    const npa = consent.choice !== 'personalized';

    try {
      if (bridge === 'capacitor') {
        await this.bindCapacitorBannerListeners();
        await AdMob.initialize({
          initializeForTesting: config.isTestMode,
        });
        await AdMob.prepareInterstitial({
          adId: config.units.interstitial,
          isTesting: config.isTestMode,
          npa,
        });
        await AdMob.prepareRewardVideoAd({
          adId: config.units.rewarded,
          isTesting: config.isTestMode,
          npa,
        });
      } else {
        window.AndroidAdMobBridge?.initialize?.(
          JSON.stringify({
            appId: config.units.appId,
            isTestMode: config.isTestMode,
            npa,
          })
        );
        window.AndroidAdMobBridge?.prepareInterstitial?.(
          config.units.interstitial,
          npa
        );
        window.AndroidAdMobBridge?.prepareRewarded?.(
          config.units.rewarded,
          npa
        );
      }

      this.emit({
        isAndroidNative: true,
        initialized: true,
        bannerStatus: 'idle',
        rewardedStatus: 'loaded',
      });
    } catch {
      this.emit({
        isAndroidNative: true,
        initialized: false,
        bannerStatus: 'failed',
        rewardedStatus: 'failed',
      });
    }
  }

  /**
   * Ensures at most ONE bottom adaptive banner appears ONLY on Home tab in Android native runtime.
   * Never shows duplicate banners or blocks inputs/buttons/tables.
   */
  async syncHomeBanner(
    isHomeTab: boolean,
    consent: AdConsentState
  ): Promise<void> {
    if (
      !isHomeTab ||
      consent.choice === 'unset' ||
      this.state.sessionBannerOptOutByReward
    ) {
      await this.hideBanner();
      return;
    }

    const bridge = this.detectAndroidNativeBridge();
    if (bridge === 'none') {
      if (this.state.bannerVisible) {
        this.emit({
          bannerVisible: false,
          bannerHeightPx: 0,
          bannerStatus: 'unavailable_web',
        });
      }
      return;
    }

    if (!this.state.initialized) {
      await this.initialize(consent);
    }
    if (!this.state.initialized || this.state.bannerVisible) {
      return;
    }

    const config = resolveAdMobConfig();
    const npa = consent.choice !== 'personalized';
    this.emit({ bannerStatus: 'loading' });

    try {
      if (bridge === 'capacitor') {
        await AdMob.showBanner({
          adId: config.units.banner,
          adSize: BannerAdSize.ADAPTIVE_BANNER,
          position: BannerAdPosition.BOTTOM_CENTER,
          margin: 0,
          isTesting: config.isTestMode,
          npa,
        });
      } else {
        window.AndroidAdMobBridge?.showBanner?.(config.units.banner, npa);
      }

      this.emit({
        bannerVisible: true,
        bannerHeightPx: this.state.bannerHeightPx > 0 ? this.state.bannerHeightPx : 60,
        bannerStatus: 'loaded',
      });
    } catch {
      this.emit({
        bannerVisible: false,
        bannerHeightPx: 0,
        bannerStatus: 'failed',
      });
    }
  }

  async hideBanner(): Promise<void> {
    if (!this.state.bannerVisible && this.state.bannerHeightPx === 0) return;

    const bridge = this.detectAndroidNativeBridge();
    try {
      if (bridge === 'capacitor') {
        await AdMob.hideBanner();
      } else if (bridge === 'webview') {
        window.AndroidAdMobBridge?.hideBanner?.();
      }
    } catch {
      // Ignore hide errors
    } finally {
      this.emit({
        bannerVisible: false,
        bannerHeightPx: 0,
      });
    }
  }

  /**
   * Interstitials NEVER show on startup, input editing, or calculation.
   * Only triggers on occasional non-home tab transitions within strict cooldown & session limits.
   */
  async maybeShowTransitionInterstitial(
    fromTab: string,
    toTab: string,
    consent: AdConsentState
  ): Promise<boolean> {
    if (fromTab === toTab) return false;
    this.transitionCount += 1;

    if (consent.choice === 'unset') return false;
    if (toTab === 'home') return false;

    const bridge = this.detectAndroidNativeBridge();
    if (bridge === 'none' || !this.state.initialized) return false;

    const now = Date.now();
    if (
      now - this.appLaunchTimestamp <
      ADMOB_FREQUENCY_RULES.startupGraceMs
    ) {
      return false;
    }
    if (
      this.transitionCount < ADMOB_FREQUENCY_RULES.minTransitionsBeforeFirst
    ) {
      return false;
    }
    if (
      this.state.interstitialShownCount >=
      ADMOB_FREQUENCY_RULES.maxInterstitialsPerSession
    ) {
      return false;
    }
    if (
      this.lastInterstitialTimestamp > 0 &&
      now - this.lastInterstitialTimestamp <
        ADMOB_FREQUENCY_RULES.interstitialCooldownMs
    ) {
      return false;
    }

    const config = resolveAdMobConfig();
    const npa = consent.choice !== 'personalized';

    try {
      let shown = false;
      if (bridge === 'capacitor') {
        await AdMob.showInterstitial();
        shown = true;
        await AdMob.prepareInterstitial({
          adId: config.units.interstitial,
          isTesting: config.isTestMode,
          npa,
        });
      } else {
        shown = Boolean(window.AndroidAdMobBridge?.showInterstitial?.());
        window.AndroidAdMobBridge?.prepareInterstitial?.(
          config.units.interstitial,
          npa
        );
      }

      if (shown) {
        this.lastInterstitialTimestamp = now;
        this.emit({
          interstitialShownCount: this.state.interstitialShownCount + 1,
        });
      }
      return shown;
    } catch {
      return false;
    }
  }

  /**
   * Optional voluntary Rewarded Ad.
   * Grants temporary ad-free banner session without ever gating core calculator features.
   */
  async showOptionalRewardedAd(
    consent: AdConsentState
  ): Promise<{
    rewarded: boolean;
    reason: 'rewarded' | 'unavailable_web' | 'consent_required' | 'failed';
  }> {
    if (consent.choice === 'unset') {
      return { rewarded: false, reason: 'consent_required' };
    }

    const bridge = this.detectAndroidNativeBridge();
    if (bridge === 'none') {
      return { rewarded: false, reason: 'unavailable_web' };
    }

    if (!this.state.initialized) {
      await this.initialize(consent);
    }

    const config = resolveAdMobConfig();
    const npa = consent.choice !== 'personalized';

    try {
      this.emit({ rewardedStatus: 'loading' });
      let rewarded = false;
      if (bridge === 'capacitor') {
        const res = await AdMob.showRewardVideoAd();
        rewarded = Boolean(res);
        await AdMob.prepareRewardVideoAd({
          adId: config.units.rewarded,
          isTesting: config.isTestMode,
          npa,
        });
      } else {
        rewarded = Boolean(window.AndroidAdMobBridge?.showRewarded?.());
        window.AndroidAdMobBridge?.prepareRewarded?.(
          config.units.rewarded,
          npa
        );
      }

      if (rewarded) {
        await this.hideBanner();
        this.emit({
          rewardedStatus: 'loaded',
          sessionBannerOptOutByReward: true,
        });
        return { rewarded: true, reason: 'rewarded' };
      }

      this.emit({ rewardedStatus: 'failed' });
      return { rewarded: false, reason: 'failed' };
    } catch {
      this.emit({ rewardedStatus: 'failed' });
      return { rewarded: false, reason: 'failed' };
    }
  }
}

export const admobService = new AndroidAdMobService();
