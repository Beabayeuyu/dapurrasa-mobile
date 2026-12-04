# DapurRasa Mobile (React Native + Expo)

Proyek Android untuk aplikasi DapurRasa berdasarkan file desain HTML dalam arsip sumber.

## Isi proyek
- `App.js` — aplikasi React Native, tab navigasi Android, pemuat halaman lokal.
- `assets/screens/` — halaman HTML sumber untuk Beranda, Kategori, Promo, Profil, dan Login.
- `docs/skema_database_mysql_dapurrasa.md` — skema MySQL dari arsip sumber.
- `docs/diagrams/` — diagram **Business Flow** dan **ERD** dalam format draw.io (`.drawio`), lihat `docs/diagrams/README.md`.
- `eas.json` — konfigurasi build APK internal dan Android App Bundle (AAB).

## Catatan arsitektur
Shell aplikasi, status bar, safe area, dan navigasi tab menggunakan React Native. Desain halaman yang diberikan masih dijalankan di dalam `react-native-webview` dari HTML lokal agar tampilan dan JavaScript interaktif dari sumber tetap terjaga. Jadi ini adalah aplikasi Android React Native dengan konten halaman WebView, **belum konversi setiap elemen halaman menjadi komponen native React Native**.

Beberapa halaman sumber menggunakan Tailwind CDN, Google Fonts, Material Symbols, dan gambar eksternal. Koneksi internet diperlukan untuk memuat resource eksternal tersebut. HTML utama tetap disimpan di dalam aplikasi.

Skema MySQL disertakan sebagai referensi. Arsip tidak menyediakan backend/API yang siap dijalankan; autentikasi, katalog real-time, checkout, pembayaran, dan sinkronisasi database perlu dihubungkan ke backend sebelum digunakan sebagai layanan produksi.

## Menjalankan secara lokal
Persyaratan:
- Node.js 20.19.4 atau lebih baru
- npm
- Android Studio + Android SDK (untuk emulator), atau ponsel Android dengan Expo Go

Langkah:
```bash
npm install
npx expo start
```
Kemudian tekan `a` untuk membuka Android emulator, atau scan QR dengan Expo Go. Untuk menjalankan langsung:
```bash
npm run android
```

## Membuat APK untuk testing
Install EAS CLI dan login:
```bash
npm install -g eas-cli
eas login
eas build:configure
```
Saat pertama kali menjalankan `eas build:configure`, EAS akan menambahkan `extra.eas.projectId` ke `app.json` secara otomatis. Jangan pernah mengisi nilainya dengan placeholder seperti `REPLACE_WITH_EAS_PROJECT_ID`, karena Expo Go akan mencoba mengunduh update dari project EAS yang tidak ada. Lalu:
```bash
eas build --platform android --profile preview
```
Hasil profile `preview` berupa APK yang bisa dipasang di perangkat Android.

## Build untuk rilis Play Store
```bash
eas build --platform android --profile production
```
Profile production menghasilkan Android App Bundle (AAB). Sebelum rilis, ganti `android.package` ke application ID milik Anda jika diperlukan, isi project ID EAS, siapkan privacy policy, konfigurasi backend/API, dan uji semua alur transaksi.

## Troubleshooting emulator

### "Failed to download remote update" di Expo Go
Penyebabnya biasanya konfigurasi `extra.eas.projectId` yang tidak valid (misalnya masih berupa placeholder). Hapus nilai placeholder tersebut, atau isi dengan project ID asli dari `eas init`. Setelah itu hentikan lalu jalankan ulang `npx expo start`.

Jika emulator tetap tidak bisa terhubung ke Metro, jalankan dev server dalam mode LAN (jangan gunakan `--localhost` bila `adb reverse` bermasalah), atau perbaiki port forwarding:
```bash
adb reverse tcp:8081 tcp:8081
```
Pastikan `adb` berasal dari Android SDK yang sama dengan emulator yang berjalan.

## Mengganti halaman
Daftar halaman dan tab ada di objek `PAGES` pada `App.js`. File HTML berada di `assets/screens/`. Tambahkan halaman baru dengan memasukkan asset ke objek `PAGES` dan key-nya ke array `ORDER`.

## Catatan deployment
EAS Build adalah layanan build cloud. Anda juga dapat membangun Android melalui Android Studio/Gradle setelah melakukan prebuild:
```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```
Di Windows gunakan `gradlew.bat assembleRelease`.
