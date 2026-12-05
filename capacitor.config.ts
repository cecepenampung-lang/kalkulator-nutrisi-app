import process from 'node:process';
import type { CapacitorConfig } from '@capacitor/cli';

const admobAppId =
  process.env.VITE_ADMOB_ANDROID_APP_ID?.trim() ||
  'ca-app-pub-3940256099942544~3347511713';

const config: CapacitorConfig = {
  appId: 'com.nutricalc.app',
  appName: 'NUTRITION CALCULATOR',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#E6F0FC',
  },
  plugins: {
    AdMob: {
      appId: admobAppId,
    },
  },
};

export default config;
