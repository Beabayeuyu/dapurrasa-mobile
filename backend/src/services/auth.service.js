const bcrypt = require('bcryptjs');
const { env } = require('../config/env');
const { pool, query, queryOne, withTransaction } = require('../config/db');
const ApiError = require('../utils/ApiError');
const { signAccessToken } = require('../utils/jwt');
const { toPublicUser, toWallet } = require('../utils/mappers');
const {
  normalizeEmail,
  normalizePhone,
  resolveIdentifier,
} = require('../utils/identifier');
const storageService = require('./storage.service');

const USER_COLUMNS = `id, name, email, phone_number, avatar_url, role, address, city, postal_code,
  email_verified_at, last_login_at, created_at, updated_at`;

// Hash palsu agar waktu respons login untuk akun yang tidak ada tetap mirip
// dengan akun yang ada (mengurangi kebocoran informasi lewat timing).
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('dapurrasa-invalid-password', 10);

function resolveRegistrationIdentity(payload) {
  let email = payload.email ? normalizeEmail(payload.email) : null;
  let phone = payload.phone_number ? normalizePhone(payload.phone_number) : null;

  if (payload.identifier) {
    const resolved = resolveIdentifier(payload.identifier);

    if (resolved.type === 'email') {
      email = email || resolved.email;
    } else if (resolved.type === 'phone') {
      phone = phone || resolved.phone_number;
    } else {
      throw ApiError.unprocessable(
        'Email atau nomor telepon tidak valid.',
        'VALIDATION_ERROR',
        [{ field: 'identifier', message: 'Masukkan email atau nomor telepon Indonesia yang valid.' }]
      );
    }
  }

  if (!email && !phone) {
    throw ApiError.unprocessable(
      'Email atau nomor telepon wajib diisi.',
      'VALIDATION_ERROR',
      [{ field: 'identifier', message: 'Email atau nomor telepon wajib diisi.' }]
    );
  }

  return { email, phone };
}

async function assertIdentityAvailable({ email, phone }) {
  if (email) {
    const existing = await queryOne('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing) {
      throw ApiError.conflict(
        'Email tersebut sudah terdaftar. Silakan masuk atau gunakan email lain.',
        'EMAIL_TAKEN',
        [{ field: 'identifier', message: 'Email sudah terdaftar.' }]
      );
    }
  }

  if (phone) {
    const existing = await queryOne(
      'SELECT id FROM users WHERE phone_number = ? LIMIT 1',
      [phone]
    );
    if (existing) {
      throw ApiError.conflict(
        'Nomor telepon tersebut sudah terdaftar. Silakan masuk atau gunakan nomor lain.',
        'PHONE_TAKEN',
        [{ field: 'identifier', message: 'Nomor telepon sudah terdaftar.' }]
      );
    }
  }
}

async function getWallet(userId) {
  const row = await queryOne(
    'SELECT balance, coins FROM user_wallets WHERE user_id = ? LIMIT 1',
    [userId]
  );
  return toWallet(row);
}

async function findUserById(userId) {
  return queryOne(`SELECT ${USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`, [userId]);
}

async function register(payload) {
  const identity = resolveRegistrationIdentity(payload);
  await assertIdentityAvailable(identity);

  const passwordHash = await bcrypt.hash(payload.password, env.bcryptRounds);

  let userId;
  try {
    userId = await withTransaction(async (connection) => {
      const [result] = await connection.execute(
        `INSERT INTO users
           (name, email, phone_number, password_hash, address, city, postal_code,
            email_verified_at, terms_accepted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NOW())`,
        [
          payload.name,
          identity.email,
          identity.phone,
          passwordHash,
          payload.address || null,
          payload.city || null,
          payload.postal_code || null,
        ]
      );

      await connection.execute(
        'INSERT INTO user_wallets (user_id, balance, coins) VALUES (?, 0, 0)',
        [result.insertId]
      );

      return result.insertId;
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw ApiError.conflict(
        'Email atau nomor telepon sudah terdaftar. Silakan masuk atau gunakan data lain.',
        'ACCOUNT_EXISTS'
      );
    }
    throw error;
  }

  const user = await findUserById(userId);
  const wallet = await getWallet(userId);

  return {
    token: signAccessToken(user),
    token_type: 'Bearer',
    expires_in: env.jwt.expiresIn,
    user: toPublicUser(user),
    wallet,
  };
}

async function login(payload) {
  const rawIdentifier = payload.identifier || payload.email || payload.phone_number;
  const identity = resolveIdentifier(rawIdentifier);

  let user = null;
  if (identity.type === 'email') {
    user = await queryOne('SELECT * FROM users WHERE email = ? LIMIT 1', [identity.email]);
  } else if (identity.type === 'phone') {
    user = await queryOne('SELECT * FROM users WHERE phone_number = ? LIMIT 1', [
      identity.phone_number,
    ]);
  }

  const passwordMatches = await bcrypt.compare(
    payload.password,
    user ? user.password_hash : DUMMY_PASSWORD_HASH
  );

  if (!user || !passwordMatches) {
    throw new ApiError(
      401,
      'INVALID_CREDENTIALS',
      'Email/nomor telepon atau kata sandi salah. Silakan periksa kembali.'
    );
  }

  await query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);
  user.last_login_at = new Date().toISOString().slice(0, 19).replace('T', ' ');

  const wallet = await getWallet(user.id);

  return {
    token: signAccessToken(user),
    token_type: 'Bearer',
    expires_in: env.jwt.expiresIn,
    user: toPublicUser(user),
    wallet,
  };
}

async function getProfile(userId) {
  const user = await findUserById(userId);

  if (!user) {
    throw ApiError.notFound('Akun tidak ditemukan.', 'USER_NOT_FOUND');
  }

  const wallet = await getWallet(userId);

  return { user: toPublicUser(user), wallet };
}

function nullableText(value) {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return null;
  }

  const trimmed = String(value).trim();
  return trimmed.length === 0 ? null : trimmed;
}

async function updateProfile(userId, payload) {
  const current = await findUserById(userId);

  if (!current) {
    throw ApiError.notFound('Akun tidak ditemukan.', 'USER_NOT_FOUND');
  }

  const nextEmail =
    payload.email === undefined
      ? current.email
      : nullableText(payload.email)
        ? normalizeEmail(payload.email)
        : null;

  const nextPhone =
    payload.phone_number === undefined
      ? current.phone_number
      : nullableText(payload.phone_number)
        ? normalizePhone(payload.phone_number)
        : null;

  if (!nextEmail && !nextPhone) {
    throw ApiError.unprocessable(
      'Minimal satu dari email atau nomor telepon harus tetap terisi.',
      'VALIDATION_ERROR',
      [
        {
          field: 'email',
          message: 'Minimal satu dari email atau nomor telepon harus tetap terisi.',
        },
      ]
    );
  }

  if (nextEmail && nextEmail !== current.email) {
    const existing = await queryOne(
      'SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1',
      [nextEmail, userId]
    );

    if (existing) {
      throw ApiError.conflict(
        'Email tersebut sudah digunakan akun lain.',
        'EMAIL_TAKEN',
        [{ field: 'email', message: 'Email sudah terdaftar pada akun lain.' }]
      );
    }
  }

  if (nextPhone && nextPhone !== current.phone_number) {
    const existing = await queryOne(
      'SELECT id FROM users WHERE phone_number = ? AND id <> ? LIMIT 1',
      [nextPhone, userId]
    );

    if (existing) {
      throw ApiError.conflict(
        'Nomor telepon tersebut sudah digunakan akun lain.',
        'PHONE_TAKEN',
        [{ field: 'phone_number', message: 'Nomor telepon sudah terdaftar pada akun lain.' }]
      );
    }
  }

  const assignments = [];
  const params = [];

  if (payload.name !== undefined) {
    assignments.push('name = ?');
    params.push(payload.name);
  }

  if (payload.email !== undefined) {
    assignments.push('email = ?');
    params.push(nextEmail);

    if (nextEmail !== current.email) {
      // Email baru perlu diverifikasi ulang.
      assignments.push('email_verified_at = NULL');
    }
  }

  if (payload.phone_number !== undefined) {
    assignments.push('phone_number = ?');
    params.push(nextPhone);
  }

  if (payload.avatar_url !== undefined) {
    assignments.push('avatar_url = ?');
    params.push(nullableText(payload.avatar_url));
  }

  if (payload.address !== undefined) {
    assignments.push('address = ?');
    params.push(nullableText(payload.address));
  }

  if (payload.city !== undefined) {
    assignments.push('city = ?');
    params.push(nullableText(payload.city));
  }

  if (payload.postal_code !== undefined) {
    assignments.push('postal_code = ?');
    params.push(nullableText(payload.postal_code));
  }

  try {
    await query(`UPDATE users SET ${assignments.join(', ')} WHERE id = ?`, [
      ...params,
      userId,
    ]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw ApiError.conflict(
        'Email atau nomor telepon tersebut sudah digunakan akun lain.',
        'ACCOUNT_EXISTS'
      );
    }
    throw error;
  }

  return getProfile(userId);
}

async function updateAvatar(userId, file, baseUrl) {
  const user = await findUserById(userId);

  if (!user) {
    throw ApiError.notFound('Akun tidak ditemukan.', 'USER_NOT_FOUND');
  }

  if (!file || !file.buffer || file.buffer.length === 0) {
    throw ApiError.unprocessable(
      'Pilih foto profil yang ingin diunggah.',
      'VALIDATION_ERROR',
      [{ field: 'avatar', message: 'File foto profil wajib diunggah.' }]
    );
  }

  const uploaded = await storageService.uploadAvatar({
    buffer: file.buffer,
    userId,
    baseUrl,
  });

  await query('UPDATE users SET avatar_url = ? WHERE id = ?', [uploaded.url, userId]);

  if (user.avatar_url && user.avatar_url !== uploaded.url) {
    await storageService.deleteLocalAvatar(user.avatar_url).catch((error) => {
      console.warn('[avatar] Gagal membersihkan file lama:', error.message);
    });
  }

  return getProfile(userId);
}

async function shutdown() {
  await pool.end();
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  updateAvatar,
  getWallet,
  shutdown,
};
