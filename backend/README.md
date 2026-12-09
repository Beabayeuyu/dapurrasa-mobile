# DapurRasa Backend API

Backend REST API untuk aplikasi DapurRasa. Implementasi awal mencakup:

- Registrasi akun (email **atau** nomor telepon Indonesia)
- Login dengan email/nomor telepon + JWT
- Profil pengguna dan saldo RasaPay
- Data homepage: banner, kategori, menu terlaris, promo, dan info toko
- Katalog produk: daftar, filter, pencarian, detail, dan produk terkait
- Validasi input, rate limiting, error handling konsisten, dan health check

Stack: **Node.js 20+ · Express 5 · MySQL 8 · JWT · bcrypt · Zod**.

---

## 1. Struktur folder

```text
backend/
├── src/
│   ├── app.js                 # konfigurasi Express & middleware
│   ├── server.js              # entry point HTTP server
│   ├── config/
│   │   ├── env.js             # pembacaan & validasi environment
│   │   └── db.js              # connection pool MySQL
│   ├── controllers/           # handler HTTP
│   ├── db/
│   │   ├── schema.sql         # struktur database
│   │   ├── seed.sql           # data awal homepage
│   │   └── init.js            # pembuat database + demo user
│   ├── middleware/            # auth, validasi, rate limit, error handler
│   ├── routes/                # definisi endpoint
│   ├── services/              # logika bisnis & query database
│   ├── utils/                 # helper (JWT, mapper, identifier)
│   └── validators/            # skema Zod
├── test/                      # unit & smoke test (node:test)
├── scripts/check-syntax.js
├── .env.example
└── package.json
```

---

## 2. Persiapan

### Prasyarat

- Node.js **20.19.4+** (disarankan Node 22/24)
- MySQL **8.0+** (server harus berjalan)

### Install dependency

```bash
cd backend
npm install
```

### Konfigurasi environment

```bash
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env
```

Sesuaikan `backend/.env`, terutama:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=isi_password_mysql_anda
DB_NAME=dapurrasa
DB_CONNECTION_LIMIT=10
DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true
JWT_SECRET=ganti-dengan-string-acak-minimal-32-karakter
```

### Inisialisasi database

Perintah ini membuat database (jika belum ada), menjalankan `schema.sql`, `seed.sql`, dan membuat akun demo:

```bash
npm run db:init
```

> `db:init` aman dijalankan ulang untuk data seed, tetapi tidak memigrasikan kolom pada tabel lama. Jika Anda sudah memiliki database `dapurrasa` dengan skema berbeda, hapus/rename database tersebut lebih dulu (khusus development).

Akun demo:

| Field | Value |
| --- | --- |
| Email | `demo@dapurrasa.id` |
| Telepon | `081234567890` |
| Password | `Password123!` |
| Saldo awal | Rp 145.000 |
| Koin | 350 |

### Jalankan server

```bash
npm run dev     # auto-reload dengan node --watch
# atau
npm start
```

- API: `http://localhost:4000`
- Health check: `http://localhost:4000/health`

> Android emulator tidak bisa mengakses `localhost` komputer. Gunakan `http://10.0.2.2:4000`. Untuk perangkat fisik, gunakan IP LAN komputer, misalnya `http://192.168.1.10:4000`, dan pastikan firewall mengizinkan port 4000.

---

## 3. Format respons

Semua respons JSON memakai bentuk berikut.

**Sukses**

```json
{
  "success": true,
  "data": {},
  "request_id": "8f0f0c5e-..."
}
```

**Error**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data yang dikirim tidak valid. Periksa kembali input Anda.",
    "details": [
      { "field": "password", "message": "Kata sandi minimal 8 karakter." }
    ]
  },
  "request_id": "8f0f0c5e-..."
}
```

Kode error yang digunakan:

| HTTP | Code | Arti |
| --- | --- | --- |
| 400 | `INVALID_JSON` | Body bukan JSON valid |
| 401 | `UNAUTHORIZED` | Token tidak ada / akun tidak ditemukan |
| 401 | `INVALID_TOKEN` | Token kedaluwarsa atau tidak valid |
| 401 | `INVALID_CREDENTIALS` | Email/telepon atau password salah |
| 403 | `FORBIDDEN` | Akses ditolak |
| 404 | `NOT_FOUND` | Endpoint/resource tidak ditemukan |
| 409 | `EMAIL_TAKEN` / `PHONE_TAKEN` | Identitas sudah terdaftar |
| 422 | `VALIDATION_ERROR` | Input tidak lolos validasi |
| 429 | `RATE_LIMITED` | Terlalu banyak permintaan |
| 500 | `INTERNAL_ERROR` | Kesalahan server |
| 503 | `DATABASE_UNAVAILABLE` | Database tidak terhubung |

Semua error menyertakan header `X-Request-Id`. Sertakan ID tersebut saat melaporkan bug.

---

## 4. Endpoint autentikasi

### 4.1 Registrasi

`POST /api/auth/register`

Body:

```json
{
  "name": "Budi Santoso",
  "identifier": "budi@example.com",
  "password": "rahasia123",
  "accept_terms": true
}
```

`identifier` boleh berupa email atau nomor telepon Indonesia (`08...`, `+62...`, `62...`). Alternatif yang juga didukung:

```json
{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "phone_number": "081234567890",
  "password": "rahasia123",
  "accept_terms": true,
  "address": "Jl. Melati No. 12",
  "city": "Jakarta",
  "postal_code": "12345"
}
```

Aturan penting:

- Minimal salah satu dari `identifier`, `email`, atau `phone_number` wajib ada.
- `password` minimal 8 karakter dan maksimal 72 byte.
- `accept_terms` harus `true`.
- Nomor telepon dinormalkan ke format `08xxxxxxxxxx`.

Respons `201`:

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "Bearer",
    "expires_in": "7d",
    "user": {
      "id": 2,
      "name": "Budi Santoso",
      "email": "budi@example.com",
      "phone_number": "081234567890",
      "role": "customer"
    },
    "wallet": { "balance": 0, "coins": 0, "currency": "IDR" }
  },
  "request_id": "..."
}
```

### 4.2 Login

`POST /api/auth/login`

```json
{
  "identifier": "demo@dapurrasa.id",
  "password": "Password123!"
}
```

Bisa juga memakai:

```json
{ "email": "demo@dapurrasa.id", "password": "Password123!" }
```

atau:

```json
{ "phone_number": "081234567890", "password": "Password123!" }
```

Respons `200` sama seperti respons registrasi (berisi `token`, `user`, dan `wallet`).

> Logout bersifat client-side: hapus token dari penyimpanan perangkat. Endpoint revokasi/blacklist token belum disediakan pada versi awal ini.

### 4.3 Profil saat ini

`GET /api/auth/me`

Header:

```http
Authorization: Bearer <token>
```

Respons `200`:

```json
{
  "success": true,
  "data": {
    "user": { "id": 1, "name": "Demo DapurRasa", "role": "customer" },
    "wallet": { "balance": 145000, "coins": 350, "currency": "IDR" }
  }
}
```

### 4.4 Perbarui profil sendiri

`PATCH /api/auth/me`

Header:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

Body boleh berisi satu atau lebih field berikut:

```json
{
  "name": "Siti Rahmawati",
  "email": "siti@example.com",
  "phone_number": "081298765432",
  "address": "Jl. Melati Indah No. 12, RT 04/RW 02",
  "city": "Jakarta Selatan",
  "postal_code": "12140",
  "avatar_url": "https://example.com/avatar.jpg"
}
```

Aturan:

- Minimal satu field harus dikirim.
- `name` 2–150 karakter.
- `email` dan `phone_number` mengikuti format yang sama seperti registrasi. Nilai `null` atau string kosong akan mengosongkan field tersebut.
- Minimal satu dari `email` atau `phone_number` harus tetap terisi.
- `postal_code` 4–10 digit angka.
- `avatar_url` harus dimulai `http://` atau `https://`.
- Untuk mengunggah file foto dari perangkat, gunakan endpoint `POST /api/auth/me/avatar` (bagian 4.5). Field `avatar_url` di endpoint ini hanya untuk mengatur URL langsung.
- Email/nomor telepon yang sudah dipakai akun lain menghasilkan `409 EMAIL_TAKEN` / `409 PHONE_TAKEN`.
- Jika email berubah, `email_verified_at` direset menjadi `NULL`.

Respons `200` berisi profil terbaru:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "Siti Rahmawati",
      "email": "siti@example.com",
      "phone_number": "081298765432",
      "address": "Jl. Melati Indah No. 12, RT 04/RW 02",
      "city": "Jakarta Selatan",
      "postal_code": "12140",
      "avatar_url": "https://example.com/avatar.jpg",
      "role": "customer",
      "email_verified_at": null,
      "updated_at": "2026-12-04 17:20:00"
    },
    "wallet": { "balance": 145000, "coins": 350, "currency": "IDR" }
  },
  "request_id": "..."
}
```

### 4.5 Unggah foto profil (avatar)

`POST /api/auth/me/avatar`

Header:

```http
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

Body memakai field `avatar`:

- Format: JPG, PNG, atau WebP
- Ukuran maksimal 5 MB (`UPLOAD_MAX_BYTES`)
- Isi file diperiksa lewat magic bytes, bukan hanya `Content-Type` dari klien

Respons `200` sama seperti `PATCH /api/auth/me`, dengan `user.avatar_url` yang sudah diperbarui.

```bash
curl -X POST http://localhost:4000/api/auth/me/avatar \
  -H "Authorization: Bearer <token>" \
  -F "avatar=@foto-profil.jpg"
```

Penyimpanan diatur lewat `STORAGE_DRIVER`:

| Nilai | Perilaku |
| --- | --- |
| `local` | File disimpan ke `backend/public/uploads/avatars/` dan disajikan di `/uploads/avatars/...` |
| `cloudinary` | File diunggah ke CDN Cloudinary, `avatar_url` berisi `https://res.cloudinary.com/...` |

Konfigurasi production dengan Cloudinary:

```dotenv
STORAGE_DRIVER=cloudinary
CLOUDINARY_CLOUD_NAME=cloudinary-cloud-anda
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLOUDINARY_FOLDER=dapurrasa/avatars
PUBLIC_BASE_URL=https://api.domain-anda.com
```

Catatan:

- `PUBLIC_BASE_URL` dipakai untuk menyusun URL avatar lokal. Kosongkan agar memakai host dari request (otomatis cocok untuk `10.0.2.2` di emulator).
- Avatar lokal yang lama dihapus otomatis setelah unggahan berhasil.
- Folder `backend/public/uploads/` diabaikan Git; jangan simpan file pengguna ke repository.
- Untuk produksi, gunakan Cloudinary (atau CDN lain) agar file tidak hilang saat container/instance diganti.

### Contoh cURL

```bash
# Register
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Budi\",\"identifier\":\"budi@example.com\",\"password\":\"rahasia123\",\"accept_terms\":true}"

# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"identifier\":\"demo@dapurrasa.id\",\"password\":\"Password123!\"}"

# Profil
curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer <token>"

# Perbarui profil
curl -X PATCH http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Siti Rahmawati\",\"address\":\"Jl. Melati Indah No. 12\",\"city\":\"Jakarta Selatan\",\"postal_code\":\"12140\"}"

# Unggah foto profil
curl -X POST http://localhost:4000/api/auth/me/avatar \
  -H "Authorization: Bearer <token>" \
  -F "avatar=@foto-profil.jpg"
```

---

## 5. Endpoint homepage & katalog

| Method | Path | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/health` | - | Status server & database |
| GET | `/api/home` | opsional | Semua data homepage dalam satu request |
| GET | `/api/categories` | - | Daftar kategori + jumlah produk |
| GET | `/api/products` | - | Daftar produk dengan filter & pagination |
| GET | `/api/products/:idOrSlug` | - | Detail produk + produk terkait |
| GET | `/api/banners` | - | Banner aktif |
| GET | `/api/promotions` | - | Promo yang sedang aktif |
| GET | `/api/settings` | - | Pengaturan toko |

`GET /api/home` mengirim token bila tersedia; jika tidak, data user/wallet bernilai `null`.

Contoh respons ringkas:

```json
{
  "success": true,
  "data": {
    "greeting": "Selamat malam",
    "is_authenticated": true,
    "user": {
      "id": 1,
      "name": "Demo DapurRasa",
      "wallet": { "balance": 145000, "coins": 350, "currency": "IDR" }
    },
    "store": {
      "app_name": "DapurRasa",
      "tagline": "Cita Rasa Nusantara di Setiap Santapan",
      "free_shipping_min": 50000,
      "verified_kitchen_count": 48
    },
    "banners": [
      {
        "id": 1,
        "title": "Festival Masakan Rumahan",
        "subtitle": "Diskon s/d 40% dari dapur nenek pilihan",
        "badge": "Pesta Rasa Nusantara",
        "cta_label": "Klaim Menu",
        "image_url": "https://...",
        "target_url": "/promo"
      }
    ],
    "categories": [
      { "id": 1, "name": "Makanan Rumahan", "slug": "makanan-rumahan", "icon": "soup_kitchen", "product_count": 2 }
    ],
    "bestsellers": [
      {
        "id": 1,
        "name": "Rendang Daging Sapi",
        "slug": "rendang-daging-sapi",
        "category": { "id": 1, "name": "Makanan Rumahan", "slug": "makanan-rumahan" },
        "price": 48000,
        "discount_price": 36000,
        "effective_price": 36000,
        "discount_percent": 25,
        "is_discount": true,
        "is_hot": true,
        "badge": "Promo 25%",
        "rating": 4.9,
        "sold_count": 320,
        "image_url": "https://..."
      }
    ],
    "promotions": [
      {
        "id": 1,
        "title": "Pesta Rasa Nusantara",
        "code": "PESTA40",
        "discount_type": "percentage",
        "discount_val": 40,
        "min_order_amount": 75000,
        "max_discount_amount": 30000
      }
    ]
  }
}
```

### Filter produk

`GET /api/products?q=rendang&category=makanan-rumahan&hot=true&discount=true&sort=price_asc&page=1&limit=12`

| Query | Nilai | Default |
| --- | --- | --- |
| `q` | kata kunci nama/deskripsi | - |
| `category` | slug kategori atau ID | - |
| `hot` | `true` / `false` / `1` / `0` | - |
| `discount` | `true` / `false` / `1` / `0` | - |
| `sort` | `popular`, `newest`, `price_asc`, `price_desc`, `rating` | `popular` |
| `page` | integer >= 1 | `1` |
| `limit` | 1–50 | `12` |

Respons menyertakan `meta`:

```json
{
  "success": true,
  "data": [],
  "meta": { "page": 1, "limit": 12, "total": 12, "total_pages": 1 },
  "request_id": "..."
}
```

---

## 6. Integrasi dengan frontend

Frontend saat ini berupa halaman HTML yang berjalan di `react-native-webview`. Contoh helper berikut bisa dipakai langsung di dalam halaman:

```js
const API_BASE_URL = 'http://10.0.2.2:4000'; // emulator Android
// const API_BASE_URL = 'http://192.168.1.10:4000'; // perangkat fisik

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('dapurrasa_token');

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const body = await response.json();

  if (!response.ok) {
    const error = new Error(body.error?.message || 'Permintaan gagal.');
    error.code = body.error?.code;
    error.details = body.error?.details;
    error.requestId = body.request_id;
    throw error;
  }

  return body.data;
}

async function login(identifier, password) {
  const data = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });

  localStorage.setItem('dapurrasa_token', data.token);
  return data.user;
}

async function register({ name, identifier, password }) {
  const data = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name,
      identifier,
      password,
      accept_terms: true,
    }),
  });

  localStorage.setItem('dapurrasa_token', data.token);
  return data.user;
}

async function loadHome() {
  return apiRequest('/api/home'); // token otomatis dikirim jika ada
}
```

Pemetaan field form pada halaman login:

| Halaman | Elemen | Field API |
| --- | --- | --- |
| Login | `#login-identifier` | `identifier` |
| Login | `#login-password` | `password` |
| Daftar | `#reg-fullname` | `name` |
| Daftar | `#reg-identifier` | `identifier` |
| Daftar | `#reg-password` | `password` |
| Daftar | `#terms-agree` | `accept_terms` |

Catatan:

- Tombol login/daftar pada desain HTML masih bertipe `button` dan form memakai `onsubmit="event.preventDefault()"`. Hubungkan handler tombol ke fungsi `login()` / `register()` di atas.
- Di WebView, `localStorage` aktif karena `domStorageEnabled` sudah diatur di `App.js`.
- Untuk layar React Native native, ganti `localStorage` dengan `expo-secure-store` atau `@react-native-async-storage/async-storage`.
- Jika aplikasi dijalankan dengan Expo Go di perangkat fisik, gunakan IP LAN komputer dan pastikan HP berada di jaringan yang sama.
- Halaman login di `assets/screens/login.html` sudah terhubung ke endpoint register/login. Di WebView, alamat API diambil dari `EXPO_PUBLIC_API_URL` yang di-inject oleh `App.js` (default `http://10.0.2.2:4000`).

---

## 7. Development & testing

```bash
npm run check   # cek sintaks semua file JS
npm test        # unit test + smoke test API (tidak butuh database)
```

Test API memakai server sementara dan memvalidasi routing, auth guard, validasi, serta format error. Test yang membutuhkan database tidak dijalankan otomatis.

---

## 8. Keamanan & catatan produksi

Sudah diterapkan:

- Password di-hash dengan bcrypt (cost dapat diatur lewat `BCRYPT_ROUNDS`)
- JWT dengan issuer/audience dan masa berlaku
- Query SQL selalu memakai parameter (anti SQL injection)
- Validasi input dengan Zod
- Rate limiting global dan khusus auth
- Helmet, CORS terbatas, body limit 100 KB
- Pesan login generik + dummy hash untuk mengurangi timing attack
- Password hash tidak pernah dikirim ke client
- `request_id` untuk tracing
- Unggah avatar dibatasi 5 MB, hanya JPG/PNG/WebP, dan diverifikasi dari magic bytes
- Graceful shutdown dan health check

Belum diimplementasikan (langkah berikutnya):

- Refresh token & rotasi sesi
- Verifikasi email/WhatsApp (OTP)
- Lupa/reset password
- Keranjang, checkout, order, dan pembayaran
- Upload gambar produk (avatar sudah tersedia)
- CMS admin untuk banner, kategori, produk, dan promo
- Logging terstruktur (Pino/Winston) dan monitoring
- Migrasi database berversi (Knex/Prisma/Sequelize)
- Email/WhatsApp notification

Sebelum produksi:

1. Ganti `JWT_SECRET` dengan string acak yang panjang dan simpan di secret manager.
2. Gunakan HTTPS dan batasi `CORS_ORIGIN` ke origin aplikasi.
3. Gunakan user MySQL khusus dengan hak minimum (bukan `root`).
4. Set `STORAGE_DRIVER=cloudinary` beserta kredensial Cloudinary, dan isi `PUBLIC_BASE_URL` dengan domain API publik.
5. Aktifkan backup database dan monitoring.
6. Review kebijakan privasi serta persetujuan syarat pengguna.

---

## 9. Perintah berguna

```bash
npm run dev        # jalankan API dengan auto-reload
npm start          # jalankan API
npm run db:init    # buat database + schema + seed + demo user
npm test           # jalankan test
npm run check      # cek sintaks
```

Jika `db:init` gagal:

- Pastikan service MySQL berjalan.
- Periksa `DB_USER`, `DB_PASSWORD`, `DB_HOST`, dan `DB_PORT` di `backend/.env`.
- Pastikan user MySQL memiliki izin membuat database.
- Untuk MySQL 8+ dengan `caching_sha2_password` pada koneksi lokal tanpa TLS, set `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true` (default aktif saat development). Untuk production, gunakan TLS atau konfigurasi public key server.
