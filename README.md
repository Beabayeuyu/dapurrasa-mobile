# DapurRasa Mobile (React Native + Expo)

Proyek Android untuk aplikasi DapurRasa berdasarkan file desain HTML dalam arsip sumber.

## Isi proyek
- `App.js` — aplikasi React Native, tab navigasi Android, pemuat halaman lokal.
- `assets/screens/` — halaman HTML sumber untuk Beranda, Kategori, Promo, Profil, dan Login.
- `backend/` — REST API Node.js + Express + MySQL untuk autentikasi (register/login), profil, homepage, dan katalog. Lihat `backend/README.md`.
- `docs/skema_database_mysql_dapurrasa.md` — skema MySQL dari arsip sumber.
- `docs/diagrams/` — diagram **Business Flow** dan **ERD** dalam format draw.io (`.drawio`), lihat `docs/diagrams/README.md`.
- `eas.json` — konfigurasi build APK internal dan Android App Bundle (AAB).

## Catatan arsitektur
Shell aplikasi, status bar, safe area, dan navigasi tab menggunakan React Native. Desain halaman yang diberikan masih dijalankan di dalam `react-native-webview` dari HTML lokal agar tampilan dan JavaScript interaktif dari sumber tetap terjaga. Jadi ini adalah aplikasi Android React Native dengan konten halaman WebView, **belum konversi setiap elemen halaman menjadi komponen native React Native**.

Beberapa halaman sumber menggunakan Tailwind CDN, Google Fonts, Material Symbols, dan gambar eksternal. Koneksi internet diperlukan untuk memuat resource eksternal tersebut. HTML utama tetap disimpan di dalam aplikasi.

Skema MySQL disertakan sebagai referensi. Folder `backend/` berisi API awal yang sudah menghubungkan autentikasi dan data homepage ke database. Fitur seperti keranjang, checkout, pembayaran, dan CMS admin belum diimplementasikan.

## Backend API

Backend berada di `backend/` dan memakai Node.js + Express + MySQL.

Menjalankan:

```bash
cd backend
npm install
copy .env.example .env
npm run db:init
npm run dev
```

Akun demo setelah `db:init`:

- Email: `demo@dapurrasa.id`
- Password: `Password123!`

Endpoint awal yang tersedia:

- `POST /api/auth/register` — daftar dengan email atau nomor telepon
- `POST /api/auth/login` — masuk dan mendapatkan JWT
- `GET /api/auth/me` — profil pengguna (Bearer token)
- `PATCH /api/auth/me` — perbarui nama, email/telepon, alamat, kota, dan kode pos
- `POST /api/auth/me/avatar` — unggah foto profil (JPG/PNG/WebP, maks. 5 MB)
- `GET /api/home` — banner, kategori, menu terlaris, promo, dan wallet
- `GET /api/categories`, `GET /api/products`, `GET /api/products/:idOrSlug`
- `GET /api/banners`, `GET /api/promotions`, `GET /api/settings`
- `GET /health` — status server dan database

Dokumentasi lengkap, contoh request/response, dan panduan integrasi frontend ada di `backend/README.md`.

### Menghubungkan aplikasi ke API

Halaman login/daftar di `assets/screens/login.html` sudah memanggil API dan menyimpan JWT. Setelah berhasil masuk atau daftar, aplikasi otomatis berpindah ke tab Beranda melalui jembatan `ReactNativeWebView`.

Halaman **Profil** (`assets/screens/profile.html`) juga sudah tersinkron dengan akun:
- Menampilkan nama, email/nomor telepon, alamat, saldo RasaPay, dan koin dari `GET /api/auth/me`.
- Tombol **Ubah Profil & Data Diri** membuka form untuk mengubah data kapan saja, lalu menyimpannya lewat `PATCH /api/auth/me`.
- Klik foto profil (atau ikon kamera) membuka panel unggah foto. Tombol **Pilih dari Perangkat** / **Unggah Foto** membuka pemilih file bawaan perangkat (galeri/penyimpanan Android, atau dialog file saat halaman dijalankan di komputer), dan foto juga bisa dijatuhkan (drag & drop) ke panel. Setelah foto dipilih, tekan **Unggah Foto** untuk mengirimkannya. Foto dikirim ke `POST /api/auth/me/avatar`, disimpan ke CDN (Cloudinary) atau disk lokal saat development, dan URL-nya disimpan ke database.
- Data di header, kartu profil, dan ringkasan wallet ikut diperbarui tanpa perlu memuat ulang aplikasi.
- Tombol keluar menghapus sesi dan kembali ke halaman Masuk.

Alamat API diatur lewat `EXPO_PUBLIC_API_URL`:

```dotenv
# .env di root proyek
EXPO_PUBLIC_API_URL=http://10.0.2.2:4000
```

- Emulator Android: `http://10.0.2.2:4000`
- Perangkat fisik: `http://IP-LAN-KOMPUTER:4000`, misalnya `http://192.168.1.10:4000`
- Browser/Postman: `http://localhost:4000`

Setelah mengubah `.env`, hentikan lalu jalankan ulang Expo dengan cache bersih:

```bash
npx expo start --clear
```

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
