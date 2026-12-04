const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { env } = require('../config/env');

const SCHEMA_PATH = path.join(__dirname, 'schema.sql');
const SEED_PATH = path.join(__dirname, 'seed.sql');

const DEMO_USER = {
  name: 'Demo DapurRasa',
  email: 'demo@dapurrasa.id',
  phone: '081234567890',
  password: 'Password123!',
  address: 'Jl. Melati No. 12',
  city: 'Jakarta',
  postalCode: '12345',
  balance: 145000,
  coins: 350,
};

function assertSafeDatabaseName(name) {
  if (!/^[A-Za-z0-9_]+$/.test(name)) {
    throw new Error(
      `Nama database "${name}" tidak aman. Gunakan hanya huruf, angka, dan garis bawah.`
    );
  }
}

const LONG_URL_COLUMNS = [
  { table: 'banners', column: 'image_url', length: 2048, nullable: false },
  { table: 'banners', column: 'target_url', length: 2048, nullable: true },
  { table: 'products', column: 'image_url', length: 2048, nullable: false },
  { table: 'users', column: 'avatar_url', length: 2048, nullable: true },
];

/**
 * CREATE TABLE IF NOT EXISTS tidak mengubah kolom pada tabel yang sudah ada.
 * Migrasi kecil ini memastikan URL gambar dari data desain (yang bisa >255
 * karakter) tetap muat walaupun database dibuat dengan versi schema lama.
 */
async function ensureLongUrlColumns(connection) {
  for (const { table, column, length, nullable } of LONG_URL_COLUMNS) {
    const [rows] = await connection.execute(
      `SELECT CHARACTER_MAXIMUM_LENGTH AS max_length
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?
       LIMIT 1`,
      [env.db.database, table, column]
    );

    if (rows.length === 0) {
      continue;
    }

    const currentLength = Number(rows[0].max_length || 0);
    if (currentLength >= length) {
      continue;
    }

    console.log(
      `[db:init] Memperlebar ${table}.${column} dari ${currentLength} ke ${length} karakter...`
    );
    await connection.query(
      `ALTER TABLE \`${table}\` MODIFY COLUMN \`${column}\` VARCHAR(${length}) ${
        nullable ? 'NULL' : 'NOT NULL'
      }`
    );
  }
}

async function seedDemoUser(connection) {
  const [existingRows] = await connection.execute(
    'SELECT id FROM users WHERE email = ? OR phone_number = ? LIMIT 1',
    [DEMO_USER.email, DEMO_USER.phone]
  );

  let userId;

  if (existingRows.length > 0) {
    userId = existingRows[0].id;
    console.log('[seed] Akun demo sudah ada, melewati pembuatan akun.');
  } else {
    const passwordHash = await bcrypt.hash(DEMO_USER.password, env.bcryptRounds);

    const [result] = await connection.execute(
      `INSERT INTO users
         (name, email, phone_number, password_hash, role, address, city, postal_code,
          email_verified_at, last_login_at, terms_accepted_at)
       VALUES (?, ?, ?, ?, 'customer', ?, ?, ?, NOW(), NULL, NOW())`,
      [
        DEMO_USER.name,
        DEMO_USER.email,
        DEMO_USER.phone,
        passwordHash,
        DEMO_USER.address,
        DEMO_USER.city,
        DEMO_USER.postalCode,
      ]
    );

    userId = result.insertId;
    console.log('[seed] Akun demo berhasil dibuat.');
  }

  await connection.execute(
    `INSERT INTO user_wallets (user_id, balance, coins)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE user_id = VALUES(user_id)`,
    [userId, DEMO_USER.balance, DEMO_USER.coins]
  );

  return userId;
}

async function main() {
  const { host, port, user, password, database } = env.db;
  assertSafeDatabaseName(database);

  console.log(`[db:init] Menyiapkan database "${database}" di ${host}:${port}...`);

  const adminConnection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    await adminConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\`
       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await adminConnection.end();
  }

  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database,
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    console.log('[db:init] Menjalankan schema.sql...');
    await connection.query(fs.readFileSync(SCHEMA_PATH, 'utf8'));

    await ensureLongUrlColumns(connection);

    console.log('[db:init] Menjalankan seed.sql...');
    await connection.query(fs.readFileSync(SEED_PATH, 'utf8'));

    const userId = await seedDemoUser(connection);

    console.log('');
    console.log('[db:init] Selesai.');
    console.log(`[db:init] Demo user id: ${userId}`);
    console.log(`[db:init] Email    : ${DEMO_USER.email}`);
    console.log(`[db:init] Telepon  : ${DEMO_USER.phone}`);
    console.log(`[db:init] Sandi    : ${DEMO_USER.password}`);
    console.log('');
    console.log('Jalankan backend dengan: npm run dev');
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error('');
  console.error('[db:init] Gagal:', error.message);
  if (error.code) {
    console.error(`[db:init] Kode  : ${error.code}`);
  }
  console.error(
    '[db:init] Periksa konfigurasi MySQL di backend/.env, pastikan server MySQL berjalan, lalu coba lagi.'
  );
  process.exit(1);
});
