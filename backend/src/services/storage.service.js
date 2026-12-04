const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');

const MIME_BY_EXTENSION = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

/**
 * Mendeteksi jenis gambar dari magic bytes, bukan hanya header Content-Type
 * yang dikirim klien.
 * @returns {'jpg' | 'png' | 'webp' | null}
 */
function detectImageExtension(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }

  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }

  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }

  return null;
}

function buildLocalUrl(baseUrl, filename) {
  const origin = env.storage.publicBaseUrl || baseUrl;
  return `${origin.replace(/\/+$/, '')}${env.storage.publicPath}/${filename}`;
}

async function uploadToLocal({ buffer, extension, userId }) {
  await fs.mkdir(env.storage.localDir, { recursive: true });

  const filename = `avatar-${userId}-${Date.now()}-${crypto
    .randomBytes(6)
    .toString('hex')}.${extension}`;
  const filePath = path.join(env.storage.localDir, filename);

  await fs.writeFile(filePath, buffer, { mode: 0o644 });

  return {
    provider: 'local',
    filename,
    filePath,
  };
}

function signCloudinaryParams(params, apiSecret) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');

  return crypto.createHash('sha1').update(toSign + apiSecret).digest('hex');
}

async function uploadToCloudinary({ buffer, extension, userId }) {
  const { cloudName, apiKey, apiSecret, folder } = env.storage.cloudinary;
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `avatar-${userId}-${Date.now()}`;

  const signature = signCloudinaryParams(
    { folder, public_id: publicId, timestamp },
    apiSecret
  );

  const form = new FormData();
  form.append(
    'file',
    new Blob([buffer], { type: MIME_BY_EXTENSION[extension] }),
    `${publicId}.${extension}`
  );
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('public_id', publicId);
  form.append('signature', signature);

  let response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      { method: 'POST', body: form }
    );
  } catch (error) {
    throw ApiError.badGateway(
      'Layanan penyimpanan gambar sedang tidak dapat dihubungi. Silakan coba lagi.',
      'STORAGE_UNAVAILABLE'
    );
  }

  let body = null;
  try {
    body = await response.json();
  } catch (error) {
    body = null;
  }

  if (!response.ok || !body || !body.secure_url) {
    console.error('[storage] Cloudinary menolak unggahan:', body || response.status);
    throw ApiError.badGateway(
      'Gagal mengunggah foto ke penyimpanan gambar. Silakan coba lagi.',
      'STORAGE_UNAVAILABLE'
    );
  }

  return {
    provider: 'cloudinary',
    publicId: body.public_id,
    url: body.secure_url,
  };
}

/**
 * Menyimpan foto avatar ke CDN (Cloudinary) atau disk lokal saat development.
 * @returns {Promise<{ url: string, provider: 'local' | 'cloudinary' }>}
 */
async function uploadAvatar({ buffer, userId, baseUrl }) {
  const extension = detectImageExtension(buffer);

  if (!extension) {
    throw ApiError.unprocessable(
      'File harus berupa gambar JPG, PNG, atau WebP.',
      'INVALID_IMAGE',
      [{ field: 'avatar', message: 'Format gambar harus JPG, PNG, atau WebP.' }]
    );
  }

  if (env.storage.driver === 'cloudinary') {
    const result = await uploadToCloudinary({ buffer, extension, userId });
    return { url: result.url, provider: result.provider };
  }

  const result = await uploadToLocal({ buffer, extension, userId });
  return {
    url: buildLocalUrl(baseUrl, result.filename),
    provider: result.provider,
  };
}

function isLocalAvatarUrl(url) {
  if (!url || typeof url !== 'string') {
    return false;
  }

  return url.includes(`${env.storage.publicPath}/avatar-`);
}

/**
 * Menghapus file avatar lama dari disk lokal. Diabaikan bila URL berasal dari CDN.
 */
async function deleteLocalAvatar(url) {
  if (!isLocalAvatarUrl(url)) {
    return;
  }

  const filename = path.basename(new URL(url, 'http://localhost').pathname);
  if (!/^avatar-\d+-\d+-[a-f0-9]+\.(jpg|png|webp)$/.test(filename)) {
    return;
  }

  const filePath = path.join(env.storage.localDir, filename);
  if (!filePath.startsWith(env.storage.localDir + path.sep)) {
    return;
  }

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn('[storage] Gagal menghapus avatar lama:', error.message);
    }
  }
}

module.exports = {
  detectImageExtension,
  uploadAvatar,
  deleteLocalAvatar,
  isLocalAvatarUrl,
  MIME_BY_EXTENSION,
};
