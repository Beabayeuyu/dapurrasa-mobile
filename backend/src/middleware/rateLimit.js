const rateLimit = require('express-rate-limit');

function rateLimitHandler(message) {
  return function handleRateLimit(req, res) {
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message,
      },
      request_id: req.id,
    });
  };
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rateLimitHandler('Terlalu banyak permintaan. Silakan coba lagi beberapa saat lagi.'),
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rateLimitHandler(
    'Terlalu banyak percobaan masuk atau daftar. Silakan coba lagi dalam 15 menit.'
  ),
});

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rateLimitHandler(
    'Terlalu banyak unggahan foto. Silakan coba lagi dalam 15 menit.'
  ),
});

module.exports = { apiLimiter, authLimiter, uploadLimiter };
