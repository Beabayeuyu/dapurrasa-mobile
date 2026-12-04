const ApiError = require('../utils/ApiError');
const { queryOne } = require('../config/db');
const { verifyAccessToken } = require('../utils/jwt');
const { toPublicUser } = require('../utils/mappers');

function extractToken(req) {
  const header = req.get('authorization');
  if (!header) {
    return null;
  }

  const [scheme, token] = header.split(' ');
  if (!token || scheme.toLowerCase() !== 'bearer') {
    return null;
  }

  return token.trim();
}

async function requireAuth(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return next(
      new ApiError(401, 'UNAUTHORIZED', 'Token autentikasi diperlukan. Silakan masuk terlebih dahulu.')
    );
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    return next(
      new ApiError(
        401,
        'INVALID_TOKEN',
        'Sesi Anda tidak valid atau sudah kedaluwarsa. Silakan masuk kembali.'
      )
    );
  }

  const user = await queryOne(
    `SELECT id, name, email, phone_number, avatar_url, role, address, city, postal_code,
            email_verified_at, last_login_at, created_at, updated_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [payload.sub]
  );

  if (!user) {
    return next(new ApiError(401, 'UNAUTHORIZED', 'Akun tidak ditemukan atau sudah dihapus.'));
  }

  req.user = toPublicUser(user);
  req.auth = { token, payload };
  return next();
}

async function optionalAuth(req, res, next) {
  if (!extractToken(req)) {
    req.user = null;
    return next();
  }

  return requireAuth(req, res, next);
}

module.exports = { requireAuth, optionalAuth };
