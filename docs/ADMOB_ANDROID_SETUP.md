# Panduan Android Native, Google AdMob & Cloud Build (APK / AAB)

Aplikasi **NUTRITION CALCULATOR** kini memiliki proyek Android native lengkap di folder `android/` menggunakan **Capacitor** dan plugin **`@capacitor-community/admob`**, sambil mempertahankan 100% rumus nutrisi, database bahan baku, tampilan UI, `Memory`, `History`, serta kemampuan offline.

---

## 1. Tempat Mengisi Konfigurasi AdMob (App ID & Ad Unit ID)

Secara default, aplikasi menggunakan **Google Test ID** resmi agar aman selama pengujian dan mencegah pelanggaran kebijakan iklan:

| Pengaturan | Nilai Default (Test ID) | Lokasi File Konfigurasi |
| --- | --- | --- |
| **AdMob App ID** | `ca-app-pub-3940256099942544~3347511713` | `android/app/src/main/res/values/strings.xml` (`admob_app_id`), `capacitor.config.ts` (`plugins.AdMob.appId`), dan `.env` (`VITE_ADMOB_ANDROID_APP_ID`) |
| **Banner Ad Unit ID** | `ca-app-pub-3940256099942544/9214589741` | `.env` / GitHub Variable `VITE_ADMOB_BANNER_ID` |
| **Interstitial Ad Unit ID** | `ca-app-pub-3940256099942544/1033173712` | `.env` / GitHub Variable `VITE_ADMOB_INTERSTITIAL_ID` |
| **Rewarded Ad Unit ID** | `ca-app-pub-3940256099942544/5224354917` | `.env` / GitHub Variable `VITE_ADMOB_REWARDED_ID` |

### Cara Mengaktifkan Iklan Produksi (Setelah Pengujian Selesai)
1. Buat aplikasi dan unit iklan (Banner, Interstitial, Rewarded) di dashboard **Google AdMob**.
2. Ganti `<string name="admob_app_id">` pada `android/app/src/main/res/values/strings.xml` dan `plugins.AdMob.appId` (atau variabel `VITE_ADMOB_ANDROID_APP_ID`) pada `capacitor.config.ts` dengan **App ID AdMob** asli Anda.
3. Di **GitHub Repository → Settings → Secrets and variables → Actions → Variables**, tambahkan:
   - `VITE_ADMOB_ENV` = `production`
   - `VITE_ADMOB_PRODUCTION_ENABLED` = `true`
   - `VITE_ADMOB_ANDROID_APP_ID` = App ID asli (`ca-app-pub-...~...`)
   - `VITE_ADMOB_BANNER_ID` = Banner ID asli (`ca-app-pub-.../...`)
   - `VITE_ADMOB_INTERSTITIAL_ID` = Interstitial ID asli (`ca-app-pub-.../...`)
   - `VITE_ADMOB_REWARDED_ID` = Rewarded ID asli (`ca-app-pub-.../...`)

---

## 2. Mode Offline di Android Native
- Seluruh aset aplikasi web dibundel langsung di dalam `android/app/src/main/assets/public/` sehingga **aplikasi berjalan 100% offline** untuk menghitung nutrisi, memilih bahan baku, menyimpan `Memory`, dan melihat `History`.
- Jika perangkat offline atau iklan gagal dimuat, kalkulator tetap bekerja cepat tanpa gangguan (`src/services/admobService.ts`).

---

## 3. Panduan Cloud Build APK & AAB Menggunakan iPhone (Tanpa PC/Laptop)

Karena proyek sudah menyertakan workflow **GitHub Actions** (`.github/workflows/android-build.yml`), Anda dapat mem-build file `.apk` dan `.aab` langsung dari Safari di iPhone:

### Langkah A — Ekspor & Unggah Proyek ke GitHub
1. Unduh / ekspor proyek ini sebagai arsip **ZIP** (atau hubungkan proyek AI Studio langsung ke akun **GitHub** Anda).
2. Jika menggunakan ZIP di iPhone:
   - Buka aplikasi **Files** di iPhone → ketuk file ZIP untuk mengekstraknya.
   - Masuk ke **github.com** melalui Safari → buat repository baru (mis. `nutrition-calculator-android`), atau gunakan aplikasi **Working Copy** / **GitHub Mobile** untuk mengunggah seluruh folder proyek (`src/`, `public/`, `android/`, `android-admob/`, `.github/`, `package.json`, `capacitor.config.ts`, `vite.config.ts`, `index.html`).

### Langkah B — Menjalankan Cloud Build di GitHub Actions (Dari Safari iPhone)
1. Buka repository GitHub Anda di Safari → ketuk tab **Actions**.
2. Pilih workflow **Build Android APK & AAB** → ketuk tombol **Run workflow**.
3. Tunggu sekitar 3–5 menit hingga status berubah hijau (**Success**).
4. Gulir ke bagian **Artifacts** pada halaman workflow tersebut dan unduh:
   - **`nutrition-calculator-debug-apk`**: File `.apk` siap uji coba di HP Android (gunakan Test Ad Unit ID).
   - **`nutrition-calculator-release-aab`**: File `.aab` (*Android App Bundle*) untuk rilis ke **Google Play Console**.

### Langkah C — Signing Keystore untuk Google Play Store (AAB Release)
Google Play Console mewajibkan `.aab` ditandatangani (*signed*). Dari layanan cloud, Anda bisa melakukannya dengan salah satu dari 2 cara:
1. **Via Codemagic (Termudah dari iPhone)**:
   - Daftar gratis di **codemagic.io** via Safari iPhone → hubungkan repository GitHub Anda.
   - Codemagic menyediakan antarmuka web untuk membuat/mengunggah **Android Keystore** secara otomatis, lalu memilih output `.apk` dan `.aab` yang sudah ditandatangani.
2. **Via GitHub Actions Secrets**:
   - Jika sudah memiliki file `.jks` keystore (dalam format base64), tambahkan 4 **Repository Secrets** di GitHub:
     `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, dan `ANDROID_KEY_PASSWORD`.
   - Workflow `.github/workflows/android-build.yml` otomatis akan menghasilkan **`nutrition-calculator-release-aab`** dan **`nutrition-calculator-release-apk`** yang sudah *signed*.
