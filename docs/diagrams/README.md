# Diagram DapurRasa

Folder ini berisi diagram draw.io (.drawio) untuk proyek DapurRasa.

## File

| File | Isi |
| --- | --- |
| `dapurrasa-business-flow-and-erd.drawio` | **File utama** — 2 halaman: Business Flow dan ERD. |
| `dapurrasa-business-flow.drawio` | Halaman Business Flow saja. |
| `dapurrasa-erd.drawio` | Halaman ERD saja. |
| `preview-business-flow.html` | Preview Business Flow di browser (butuh internet untuk viewer draw.io). |
| `preview-erd.html` | Preview ERD di browser (butuh internet untuk viewer draw.io). |

## Cara membuka di browser

1. Buka [https://app.diagrams.net](https://app.diagrams.net).
2. Pilih **Open Existing Diagram** (atau **File → Open From → Device**).
3. Pilih `dapurrasa-business-flow-and-erd.drawio`.
4. Gunakan tab halaman di kiri bawah untuk berpindah antara **Business Flow** dan **ERD**.

Alternatif cepat: buka `preview-business-flow.html` atau `preview-erd.html` langsung di browser. Halaman preview memuat viewer draw.io dari CDN, jadi perlu koneksi internet.

## Cara export

Di app.diagrams.net:

- **File → Export as → PNG** untuk gambar.
- **File → Export as → SVG** untuk gambar vektor.
- **File → Export as → PDF** untuk dokumen.
- Centang **Selection only** jika hanya ingin mengekspor area diagram tertentu.
- Untuk hasil tajam, pilih **Zoom 100%** atau **PDF/SVG**.

## Cakupan diagram

### Business Flow

Alur lintas aktor:

- **Pelanggan (Mobile App)** — buka aplikasi, beranda, jelajah kategori, detail produk, keranjang, login/daftar, checkout, pembayaran, pelacakan, konfirmasi terima, ulasan, favorit, repeat order.
- **Sistem/Backend** — katalog, autentikasi, validasi stok/voucher, pembuatan order, payment gateway, update status, notifikasi, penyimpanan ulasan/favorit, koin cashback.
- **Admin/Staff (CMS)** — login CMS, CRUD katalog, stok/harga, pantau pesanan, verifikasi pembayaran, proses/kirim pesanan, laporan, kelola promo dan banner.

Fase: **Jelajah → Pesan → Bayar → Antar → Loyalitas**.

### ERD

- **Skema inti** (warna terracotta) — `users`, `categories`, `products`, `orders`, `order_items`, `promotions`, `banners`, `store_settings`, sesuai `skema_database_mysql_dapurrasa.md`.
- **Rekomendasi tabel tambahan** (warna hijau, garis putus-putus) — tabel yang dibutuhkan fitur UI tetapi belum ada di skema saat ini:
  `user_addresses`, `carts`, `cart_items`, `payments`, `reviews`, `favorites`, `promotion_redemptions`, `order_status_histories`.

Relasi memakai notasi crow's foot: satu (mandatory one) ke banyak (many).

## Catatan penting

- Repositori ini belum menyertakan backend/API. Checkout, pembayaran, dan sinkronisasi database masih berupa rancangan (lihat README utama).
- Tabel rekomendasi adalah usulan desain, bukan bagian dari skema MySQL yang sudah ada.
- Nilai ENUM lengkap ada di `skema_database_mysql_dapurrasa.md`; di ERD tipe ENUM diringkas agar muat di kolom.

## Regenerasi diagram

Dari root proyek:

```bash
node docs/diagrams/generate-business-flow.js
node docs/diagrams/generate-erd.js
node docs/diagrams/combine.js
node docs/diagrams/build-previews.js
```

`combine.js` menggabungkan kedua halaman menjadi file utama. `build-previews.js` membuat file preview HTML.
