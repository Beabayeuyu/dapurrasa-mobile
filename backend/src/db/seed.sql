-- Data awal untuk homepage DapurRasa.
-- Idempotent: aman dijalankan ulang lewat `npm run db:init`.

SET NAMES utf8mb4;

INSERT INTO store_settings (key_name, value) VALUES
  ('app_name', 'DapurRasa'),
  ('tagline', 'Cita Rasa Nusantara di Setiap Santapan'),
  ('support_whatsapp', '6281234567890'),
  ('support_email', 'halo@dapurrasa.id'),
  ('free_shipping_min', '50000'),
  ('verified_kitchen_count', '48'),
  ('currency', 'IDR')
ON DUPLICATE KEY UPDATE value = VALUES(value);

INSERT INTO banners
  (id, title, subtitle, badge, cta_label, image_url, target_url, display_order, is_active)
VALUES
  (1, 'Festival Masakan Rumahan', 'Diskon s/d 40% dari dapur nenek pilihan', 'Pesta Rasa Nusantara', 'Klaim Menu',
   'https://lh3.googleusercontent.com/aida-public/AB6AXuDbebwMljk9CLbTcGltt0SkxV_dQH3vTr1MwmV33tTDwgZqwmvzXxnUUqeGgZ27A1n92oSxKiblLGqPdq5TOn8M1Yy0UA40Nfseo7V-7LfDVvu4zekeTiHQuaAC-Lsb3jhBF4L769o2CoiT_wfBZtBYEqBc5vPrSxrnIVSPaz4Ekg1Er0mwykSoCs4DuleUylLXNT8hS-19KPEFFvTwSkYr5JwyeGuMoqvGCNbwOjgN',
   '/promo', 1, TRUE),
  (2, 'Es Nusantara Beli 1 Gratis 1', 'Es Cendol, Es Doger, Kopi Susu Aren dingin', 'Penyegar Tenggorokan', 'Segarkan Hari',
   'https://lh3.googleusercontent.com/aida-public/AB6AXuDjZv2RfdrLFoRCs8gF8eO7eLCZEYe9__L5E6I8LSoXXzxEiQ7ZhDescTewBsKqLdJHkz3fSvVQU4HDwfhU4RR_CS0mRh6CsPyIpUEO46p3U5-Oa9YftmlVSX4-HXKt8l4IMDpcNSw6awLidLBaxrByKUzwWf7741_dKL8ba790UwLUeaQ1eYHXZy8g6GlJlmdUvyhDoiJ2fh3FH6GkK7UDy6IClHfb1JDree5N1GsP',
   '/promo', 2, TRUE),
  (3, 'Camilan Gurih Renyah', 'Keripik Singkong & Pastel legit renyah', 'Kriuk Tradisional', 'Camil Sekarang',
   'https://lh3.googleusercontent.com/aida-public/AB6AXuDQ-MJb1LxDRHJqVYXKsPTTL-XjE8XvIUS6s1yeNCpnkqtNfMDIRifHjg2WOj7kpdPAOnz58ROsLpO7q7HC2GCjOxEp2qYSjlvvBfDHrbXjL8C-k9JrfFyHkult98iLYhIqcq7wtnl8VuCNcoKpvsy3A9Yh-RIYHyK6RVIFv58okYPxzISW9so3wvBJNIChPGPY1qCYnooguUgbjiVwCOUxUHcJ6rYa4j8LeT17Pe4X',
   '/promo', 3, TRUE)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  subtitle = VALUES(subtitle),
  badge = VALUES(badge),
  cta_label = VALUES(cta_label),
  image_url = VALUES(image_url),
  target_url = VALUES(target_url),
  display_order = VALUES(display_order),
  is_active = VALUES(is_active);

INSERT INTO categories (id, name, slug, icon, description, display_order, is_active) VALUES
  (1, 'Makanan Rumahan', 'makanan-rumahan', 'soup_kitchen', 'Masakan rumahan hangat khas Nusantara.', 1, TRUE),
  (2, 'Minuman Segar', 'minuman-segar', 'local_drink', 'Es, kopi, teh, dan minuman segar lainnya.', 2, TRUE),
  (3, 'Camilan & Snack', 'camilan-snack', 'bakery_dining', 'Camilan gurih dan manis untuk setiap waktu.', 3, TRUE),
  (4, 'Lauk Siap Saji', 'lauk-siap-saji', 'set_meal', 'Lauk praktis siap disantap bersama nasi.', 4, TRUE),
  (5, 'Menu Sarapan', 'menu-sarapan', 'breakfast_dining', 'Pilihan sarapan mengenyangkan.', 5, TRUE),
  (6, 'Kue Tradisional', 'kue-tradisional', 'cake', 'Kue dan jajanan tradisional pilihan.', 6, TRUE),
  (7, 'Frozen Food', 'frozen-food', 'ac_unit', 'Makanan beku praktis untuk stok rumah.', 7, TRUE),
  (8, 'Paket Keluarga', 'paket-keluarga', 'diversity_3', 'Paket hemat untuk makan bersama keluarga.', 8, TRUE)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  icon = VALUES(icon),
  description = VALUES(description),
  display_order = VALUES(display_order),
  is_active = VALUES(is_active);

INSERT INTO products
  (id, category_id, name, slug, description, price, discount_price, is_discount, is_hot,
   stock, unit, image_url, rating, sold_count, badge_label, status)
VALUES
  (1, 1, 'Rendang Daging Sapi', 'rendang-daging-sapi',
   'Rendang sapi empuk dimasak perlahan dengan bumbu rempah khas Padang.',
   48000, 36000, TRUE, TRUE, 50, 'porsi',
   'https://lh3.googleusercontent.com/aida-public/AB6AXuBG60icVNOyFeUBPFYd7keZhHaxYXHpk2BcVeoSJ-OdEfRGdMoMXGedxq8clOD5yL81Xkibs7HBdbdwuqb0QJXlDfHM3Rj4qn13eOHxF9ahBhEjuSbLvhsv8xFEAi_qf_SW6nAcRi0GV2GWDJsHbw2Ro0_gqIySoE7qTWCW7tcRK-apHBtE80bF4N7EvMI95RVLi9zxnJz1dTa7s59e1mR5D3HeuhzQJMqOWxoPBqnj',
   4.9, 320, 'Promo 25%', 'active'),
  (2, 2, 'Es Cendol Durian', 'es-cendol-durian',
   'Es cendol durian segar dengan santan dan gula aren asli.',
   26000, 21000, TRUE, TRUE, 80, 'gelas',
   'https://lh3.googleusercontent.com/aida-public/AB6AXuBGMn4k40sFlVMnqEJLwwTQtxRcm2Sm0YqoA5l77BvcA0dcA8WBMDm8HDVjwwTqaUWGRVntiHBCEY2AtMO4VBokM83__qDxMvFQRaLXOwmpLtEZfWGOe-angNR1LWSFaoGqNzCJo2PuyClCxHBeSvkBmiO-__R92m4K74_EPtSWWQs7P8TABtrbb3nBO-t7_FHxtlhuMM-awv5XOvHWNUH4SFEtswE2kw7GNs6eOz8C',
   4.9, 280, 'Favorit', 'active'),
  (3, 3, 'Sambal Cumi Asin', 'sambal-cumi-asin',
   'Sambal cumi asin pedas gurih dalam toples 200 gram.',
   38500, NULL, FALSE, TRUE, 40, 'toples',
   'https://lh3.googleusercontent.com/aida-public/AB6AXuDCj3mDXafA2gsiLPOpiDZxYD1mbXVEMcryDImclvZccjxfS4UWRMwp13qU2mbrRQ504vAkzs3blUuOmg_j7tolryea_QKfxzaZnO0OK-6wnWjo46s1QTEOavWmoHOpS2vVUncjj6INzOHc7NxBPqG8UBn7tDiBTWQRlhzN0FAyf8Dkt6D2D02NZs4Gro59-s_4fje3KC0ZRclZ66sgaYoOL03r_SLppVcIBs-onpAQ',
   4.8, 210, 'Pedas Nampol', 'active'),
  (4, 4, 'Ayam Geprek Korek', 'ayam-geprek-korek',
   'Ayam goreng krispi dengan sambal korek pedas mantap.',
   25000, 21250, TRUE, TRUE, 60, 'porsi',
   'https://lh3.googleusercontent.com/aida-public/AB6AXuAnq27HYtJznBG2Lr6pXPjrPBtoy0OKqM3cWjAJ8SABGHNzm21ha0iOFu5b34UCb5NoaVUi-wUP9-uOv23gSOpONaex4zDgpw5UMN6Qtxme0Tun4UQ--uauQeotCC2Ni5YGW63_d5eysCeiHMfqQB5rN3yicXNXhB__TG-t26CkGA8M_gy9Ch51oWTpTt9ZfjCqFUckhWpSX-LgP1vJ1_gyCbbYgQohNDCIFJZYzPKe',
   4.8, 410, 'Diskon 15%', 'active'),
  (5, 1, 'Nasi Goreng Kampung', 'nasi-goreng-kampung',
   'Nasi goreng kampung dengan telur, ayam, dan sayuran segar.',
   30000, 27000, TRUE, FALSE, 45, 'porsi',
   'https://placehold.co/600x600/FDF6EE/9E3D00?text=Nasi+Goreng',
   4.7, 190, 'Hemat 10%', 'active'),
  (6, 2, 'Es Teh Manis Jumbo', 'es-teh-manis-jumbo',
   'Es teh manis jumbo, segar untuk menemani santapan.',
   8000, NULL, FALSE, FALSE, 120, 'gelas',
   'https://placehold.co/600x600/E8F5E9/1B5E20?text=Es+Teh',
   4.6, 520, NULL, 'active'),
  (7, 3, 'Pisang Goreng Keju', 'pisang-goreng-keju',
   'Pisang goreng renyah dengan topping keju dan susu kental manis.',
   18000, 15000, TRUE, FALSE, 70, 'porsi',
   'https://placehold.co/600x600/FFF3E0/9E3D00?text=Pisang+Goreng',
   4.7, 230, 'Promo 17%', 'active'),
  (8, 6, 'Kue Lapis Legit', 'kue-lapis-legit',
   'Kue lapis legit premium dengan aroma rempah dan mentega.',
   65000, NULL, FALSE, FALSE, 25, 'kotak',
   'https://placehold.co/600x600/FCE4EC/880E4F?text=Kue+Lapis',
   4.9, 95, NULL, 'active'),
  (9, 8, 'Paket Keluarga Hemat', 'paket-keluarga-hemat',
   'Paket makan keluarga berisi nasi, lauk, sayur, dan minuman.',
   150000, 120000, TRUE, TRUE, 30, 'paket',
   'https://placehold.co/600x600/EDE7F6/4527A0?text=Paket+Keluarga',
   4.9, 140, 'Hemat 20%', 'active'),
  (10, 4, 'Ayam Bakar Madu', 'ayam-bakar-madu',
   'Ayam bakar madu dengan olesan bumbu manis legit.',
   35000, NULL, FALSE, FALSE, 55, 'porsi',
   'https://placehold.co/600x600/FFF8E1/6D4C41?text=Ayam+Bakar',
   4.8, 260, NULL, 'active'),
  (11, 5, 'Bubur Ayam Spesial', 'bubur-ayam-spesial',
   'Bubur ayam spesial dengan suwiran ayam, cakwe, dan telur.',
   22000, 19000, TRUE, FALSE, 40, 'porsi',
   'https://placehold.co/600x600/E3F2FD/0D47A1?text=Bubur+Ayam',
   4.7, 175, 'Sarapan', 'active'),
  (12, 7, 'Nugget Ayam Frozen', 'nugget-ayam-frozen',
   'Nugget ayam frozen siap goreng, praktis untuk stok di rumah.',
   42000, NULL, FALSE, FALSE, 65, 'pack',
   'https://placehold.co/600x600/ECEFF1/263238?text=Nugget',
   4.6, 88, NULL, 'active')
ON DUPLICATE KEY UPDATE
  category_id = VALUES(category_id),
  name = VALUES(name),
  description = VALUES(description),
  price = VALUES(price),
  discount_price = VALUES(discount_price),
  is_discount = VALUES(is_discount),
  is_hot = VALUES(is_hot),
  stock = VALUES(stock),
  unit = VALUES(unit),
  image_url = VALUES(image_url),
  rating = VALUES(rating),
  sold_count = VALUES(sold_count),
  badge_label = VALUES(badge_label),
  status = VALUES(status);

INSERT INTO promotions
  (id, title, code, discount_type, discount_val, min_order_amount, max_discount_amount,
   start_at, end_at, is_active)
VALUES
  (1, 'Pesta Rasa Nusantara', 'PESTA40', 'percentage', 40, 75000, 30000,
   '2026-01-01 00:00:00', '2027-12-31 23:59:59', TRUE),
  (2, 'Gratis Ongkir', 'ONGKIRFREE', 'fixed_amount', 15000, 50000, NULL,
   '2026-01-01 00:00:00', '2027-12-31 23:59:59', TRUE),
  (3, 'Diskon Camilan Kriuk', 'KRIUK15', 'percentage', 15, 30000, 10000,
   '2026-01-01 00:00:00', '2027-12-31 23:59:59', TRUE)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  discount_type = VALUES(discount_type),
  discount_val = VALUES(discount_val),
  min_order_amount = VALUES(min_order_amount),
  max_discount_amount = VALUES(max_discount_amount),
  start_at = VALUES(start_at),
  end_at = VALUES(end_at),
  is_active = VALUES(is_active);
