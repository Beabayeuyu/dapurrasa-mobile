const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
  quiet: true,
});

function required(name) {
  const value = process.env[name];
  if (value === undefined || value === '') {
    throw new Error(
      `Environment variable ${name} wajib diisi. Salin backend/.env.example menjadi backend/.env lalu sesuaikan nilainya.`
    );
  }
  return value;
}

function positiveInt(name, fallback) {
  const raw = process.env[name] ?? String(fallback);
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Environment variable ${name} harus berupa bilangan bulat positif.`);
  }
  return value;
}

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const jwtSecret = required('JWT_SECRET');

if (isProduction && jwtSecret.length < 32) {
  throw new Error('JWT_SECRET minimal 32 karakter pada environment production.');
}

if (
  isProduction &&
  (jwtSecret.startsWith('dev-only') ||
    jwtSecret.includes('replace-with') ||
    jwtSecret.includes('change-this'))
) {
  throw new Error('JWT_SECRET masih memakai nilai contoh. Gunakan secret acak untuk production.');
}

const corsOrigin = process.env.CORS_ORIGIN || '*';
const port = positiveInt('PORT', 4000);
if (port > 65535) {
  throw new Error('PORT harus berada di antara 1 dan 65535.');
}

const storageDriver = String(process.env.STORAGE_DRIVER || 'local').trim().toLowerCase();
if (!['local', 'cloudinary'].includes(storageDriver)) {
  throw new Error('STORAGE_DRIVER harus bernilai "local" atau "cloudinary".');
}

const cloudinary = {
  cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  apiKey: process.env.CLOUDINARY_API_KEY || '',
  apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  folder: process.env.CLOUDINARY_FOLDER || 'dapurrasa/avatars',
};

if (
  storageDriver === 'cloudinary' &&
  (!cloudinary.cloudName || !cloudinary.apiKey || !cloudinary.apiSecret)
) {
  throw new Error(
    'STORAGE_DRIVER=cloudinary membutuhkan CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET.'
  );
}

const env = {
  nodeEnv,
  isProduction,
  port,
  timeZone: process.env.APP_TIMEZONE || 'Asia/Jakarta',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: positiveInt('DB_PORT', 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: required('DB_NAME'),
    connectionLimit: positiveInt('DB_CONNECTION_LIMIT', 10),
    // MySQL 8+ memakai caching_sha2_password. Untuk koneksi lokal tanpa TLS,
    // driver perlu mengambil public key agar autentikasi tidak gagal.
    allowPublicKeyRetrieval:
      process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === undefined
        ? !isProduction
        : String(process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL).toLowerCase() === 'true',
  },
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    issuer: 'dapurrasa-api',
    audience: 'dapurrasa-app',
  },
  corsOrigins:
    corsOrigin === '*'
      ? '*'
      : corsOrigin
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
  bcryptRounds: positiveInt('BCRYPT_ROUNDS', 10),
  storage: {
    driver: storageDriver,
    publicBaseUrl: String(process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
    maxUploadBytes: positiveInt('UPLOAD_MAX_BYTES', 5 * 1024 * 1024),
    localDir: path.resolve(__dirname, '../../public/uploads/avatars'),
    publicPath: '/uploads/avatars',
    cloudinary,
  },
};

module.exports = { env };
