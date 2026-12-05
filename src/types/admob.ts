export type AdEnvironment = 'development' | 'production';

export type AdConsentChoice = 'unset' | 'personalized' | 'non_personalized';

export interface AdConsentState {
  choice: AdConsentChoice;
  updatedAt: string | null;
  policyVersion: string;
}

export interface AdUnitIds {
  appId: string;
  banner: string;
  interstitial: string;
  rewarded: string;
}

export interface ResolvedAdMobConfig {
  requestedEnv: AdEnvironment;
  activeEnv: AdEnvironment;
  productionGatePassed: boolean;
  isTestMode: boolean;
  units: AdUnitIds;
  missingProductionFields: string[];
}

export type AdLoadStatus =
  | 'idle'
  | 'loading'
  | 'loaded'
  | 'failed'
  | 'unavailable_web';

export interface AdRuntimeSnapshot {
  isAndroidNative: boolean;
  initialized: boolean;
  bannerVisible: boolean;
  bannerHeightPx: number;
  bannerStatus: AdLoadStatus;
  interstitialShownCount: number;
  rewardedStatus: AdLoadStatus;
  sessionBannerOptOutByReward: boolean;
}

export interface AndroidAdMobWebViewBridge {
  initialize?: (configJson: string) => void;
  showBanner?: (adUnitId: string, npa: boolean) => void;
  hideBanner?: () => void;
  prepareInterstitial?: (adUnitId: string, npa: boolean) => void;
  showInterstitial?: () => boolean;
  prepareRewarded?: (adUnitId: string, npa: boolean) => void;
  showRewarded?: () => boolean;
}

export interface CapacitorAdMobPlugin {
  initialize?: (options?: {
    initializeForTesting?: boolean;
    testingDevices?: string[];
  }) => Promise<void>;
  showBanner?: (options: {
    adId: string;
    adSize?: string;
    position?: string;
    margin?: number;
    isTesting?: boolean;
    npa?: boolean;
  }) => Promise<void>;
  hideBanner?: () => Promise<void>;
  removeBanner?: () => Promise<void>;
  prepareInterstitial?: (options: {
    adId: string;
    isTesting?: boolean;
    npa?: boolean;
  }) => Promise<void>;
  showInterstitial?: () => Promise<void>;
  prepareRewardVideoAd?: (options: {
    adId: string;
    isTesting?: boolean;
    npa?: boolean;
  }) => Promise<void>;
  showRewardVideoAd?: () => Promise<{ type?: string; amount?: number }>;
}

declare global {
  interface Window {
    AndroidAdMobBridge?: AndroidAdMobWebViewBridge;
    Capacitor?: {
      isNativePlatform?: () => boolean;
      getPlatform?: () => string;
      Plugins?: {
        AdMob?: CapacitorAdMobPlugin;
      };
    };
  }
}
