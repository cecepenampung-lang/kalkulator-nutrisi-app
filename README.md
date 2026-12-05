# NUTRITION CALCULATOR — Android Native (Capacitor + Google AdMob)

Aplikasi **NUTRITION CALCULATOR** (Mobile-First 9:16 + PWA + Android Native via Capacitor) untuk menghitung kontribusi nutrisi bahan baku (*Actual Recipe vs Planned Recipe*), lengkap dengan **Ingredient Selector**, **Memory**, **History**, **Export/Import Excel**, dan integrasi **Google AdMob**.

Target Repository: `https://github.com/andi160386/nutrition-calculator`

---

## Struktur Proyek

- `src/` — Seluruh source code aplikasi React + TypeScript (rumus perhitungan nutrisi, UI kalkulator, Ingredient Selector, Memory, History, Excel, service AdMob).
- `public/` — Aset PWA (`manifest.json`, `service-worker.js`, ikon `NC` 192x192 / 512x512 / `apple-touch-icon.png`).
- `android/` — Proyek Android Native (Gradle, `AndroidManifest.xml`, `strings.xml`, ikon launcher `NC`, signing config).
- `android-admob/` — Bridge Kotlin opsional (`AdMobBridge.kt`) & template manifest (`AndroidManifest.template.xml`).
- `capacitor.config.ts` — Konfigurasi utama Capacitor & plugin `@capacitor-community/admob` (juga tersinkron ke `android/app/src/main/assets/capacitor.config.json`).
- `.github/workflows/android-build.yml` — Workflow GitHub Actions untuk build otomatis **APK** dan **AAB** di cloud.
- `docs/ADMOB_ANDROID_SETUP.md` — Panduan lengkap konfigurasi AdMob & build cloud dari iPhone.
- `.env.example` — Contoh variabel lingkungan (tanpa API key/secret).

---

## Cara Memindahkan ke `andi160386/nutrition-calculator`

1. **Langsung dari Google AI Studio:** Hubungkan repository **`https://github.com/andi160386/nutrition-calculator`** lewat menu **GitHub** di bilah atas Google AI Studio lalu lakukan *push* ke branch `main`.
2. **Atau via Ekspor ZIP (dari iPhone):** Unduh proyek dari menu **Download / Export** Google AI Studio, ekstrak di aplikasi **Files**, lalu unggah seluruh isi folder ke branch `main` (pastikan `.github/workflows/android-build.yml` dan `.env.example` ikut terunggah).

---

## Cara Build APK & AAB di GitHub Actions

1. Buka tab **Actions** pada repository `andi160386/nutrition-calculator`.
2. Pilih workflow **Build Android APK & AAB** → klik **Run workflow**.
3. Setelah selesai (hijau), unduh artifact:
   - **`nutrition-calculator-debug-apk`** — APK pengujian (menggunakan Google Test Ad Unit ID).
   - **`nutrition-calculator-release-aab`** — Android App Bundle (`.aab`) untuk Google Play Console.

---

## Konfigurasi Google AdMob (Test vs Production)

Secara default, seluruh ID menggunakan **Google Test ID** resmi agar aman selama pengujian.
Untuk mengaktifkan ID produksi Anda, tambahkan **Actions Variables** di **Settings → Secrets and variables → Actions → Variables**:

- `VITE_ADMOB_ENV` = `production`
- `VITE_ADMOB_PRODUCTION_ENABLED` = `true`
- `VITE_ADMOB_ANDROID_APP_ID` = `ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy`
- `VITE_ADMOB_BANNER_ID` = `ca-app-pub-xxxxxxxxxxxxxxxx/zzzzzzzzzz`
- `VITE_ADMOB_INTERSTITIAL_ID` = `ca-app-pub-xxxxxxxxxxxxxxxx/aaaaaaaaaa`
- `VITE_ADMOB_REWARDED_ID` = `ca-app-pub-xxxxxxxxxxxxxxxx/bbbbbbbbbb`

Untuk menandatangani (*sign*) Release APK & AAB di GitHub Actions, tambahkan **Actions Secrets**:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Lihat panduan detail di [`docs/ADMOB_ANDROID_SETUP.md`](docs/ADMOB_ANDROID_SETUP.md).
