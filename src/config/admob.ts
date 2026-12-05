import { AdEnvironment, AdUnitIds, ResolvedAdMobConfig } from '../types/admob';

export const PRIVACY_POLICY_VERSION = '2026-12-04';

/**
 * Official Google Mobile Ads SDK Android Test IDs.
 * Always used in Development mode and as automatic fallback until Production is explicitly gated & verified.
 */
export const GOOGLE_TEST_ANDROID_AD_UNITS: AdUnitIds = {
  appId: 'ca-app-pub-3940256099942544~3347511713',
  banner: 'ca-app-pub-3940256099942544/9214589741',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
};

/**
 * Interstitial frequency & UX protection rules:
 * - Never on app startup
 * - Never during formula input or calculation
 * - Only on non-home tab transitions with strict cooldown and session cap
 */
export const ADMOB_FREQUENCY_RULES = {
  startupGraceMs: 60_000,
  interstitialCooldownMs: 180_000,
  minTransitionsBeforeFirst: 4,
  maxInterstitialsPerSession: 2,
} as const;

const AD_APP_ID_REGEX = /^ca-app-pub-\d{16}~\d{10}$/;
const AD_UNIT_ID_REGEX = /^ca-app-pub-\d{16}\/\d{10}$/;

function isNonTestValidAppId(val: string): boolean {
  return (
    AD_APP_ID_REGEX.test(val) &&
    val !== GOOGLE_TEST_ANDROID_AD_UNITS.appId
  );
}

function isNonTestValidUnitId(val: string): boolean {
  return (
    AD_UNIT_ID_REGEX.test(val) &&
    val !== GOOGLE_TEST_ANDROID_AD_UNITS.banner &&
    val !== GOOGLE_TEST_ANDROID_AD_UNITS.interstitial &&
    val !== GOOGLE_TEST_ANDROID_AD_UNITS.rewarded
  );
}

export function resolveAdMobConfig(): ResolvedAdMobConfig {
  const envRaw = String(import.meta.env.VITE_ADMOB_ENV ?? 'development')
    .trim()
    .toLowerCase();
  const requestedEnv: AdEnvironment =
    envRaw === 'production' ? 'production' : 'development';

  const prodGateEnabled =
    String(import.meta.env.VITE_ADMOB_PRODUCTION_ENABLED ?? 'false')
      .trim()
      .toLowerCase() === 'true';

  const prodUnits: AdUnitIds = {
    appId: String(import.meta.env.VITE_ADMOB_ANDROID_APP_ID ?? '').trim(),
    banner: String(import.meta.env.VITE_ADMOB_BANNER_ID ?? '').trim(),
    interstitial: String(
      import.meta.env.VITE_ADMOB_INTERSTITIAL_ID ?? ''
    ).trim(),
    rewarded: String(import.meta.env.VITE_ADMOB_REWARDED_ID ?? '').trim(),
  };

  const missingProductionFields: string[] = [];
  if (!isNonTestValidAppId(prodUnits.appId)) {
    missingProductionFields.push('VITE_ADMOB_ANDROID_APP_ID');
  }
  if (!isNonTestValidUnitId(prodUnits.banner)) {
    missingProductionFields.push('VITE_ADMOB_BANNER_ID');
  }
  if (!isNonTestValidUnitId(prodUnits.interstitial)) {
    missingProductionFields.push('VITE_ADMOB_INTERSTITIAL_ID');
  }
  if (!isNonTestValidUnitId(prodUnits.rewarded)) {
    missingProductionFields.push('VITE_ADMOB_REWARDED_ID');
  }
  if (!prodGateEnabled) {
    missingProductionFields.push('VITE_ADMOB_PRODUCTION_ENABLED=true');
  }

  const productionGatePassed =
    requestedEnv === 'production' && missingProductionFields.length === 0;

  if (productionGatePassed) {
    return {
      requestedEnv,
      activeEnv: 'production',
      productionGatePassed: true,
      isTestMode: false,
      units: prodUnits,
      missingProductionFields: [],
    };
  }

  return {
    requestedEnv,
    activeEnv: 'development',
    productionGatePassed: false,
    isTestMode: true,
    units: GOOGLE_TEST_ANDROID_AD_UNITS,
    missingProductionFields,
  };
}
