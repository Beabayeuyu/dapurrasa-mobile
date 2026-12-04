const ApiError = require('../utils/ApiError');
const { env } = require('../config/env');

function notFoundHandler(req, res, next) {
  next(
    new ApiError(404, 'NOT_FOUND', `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`)
  );
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'Terjadi kesalahan pada server.';
  let details;

  if (error instanceof ApiError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
    details = error.details;
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Body request bukan JSON yang valid.';
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'Ukuran request terlalu besar.';
  } else if (error.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    code = 'DUPLICATE_ENTRY';
    message = 'Data tersebut sudah terdaftar.';
  } else if (
    ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR'].includes(
      error.code
    )
  ) {
    statusCode = 503;
    code = 'DATABASE_UNAVAILABLE';
    message = 'Layanan database sedang tidak tersedia. Silakan coba lagi.';
  }

  if (statusCode >= 500) {
    console.error(`[${req.id}] ${req.method} ${req.originalUrl}`, error);
  }

  const payload = {
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
    request_id: req.id,
  };

  if (!env.isProduction && statusCode >= 500) {
    payload.error.stack = error.stack;
  }

  return res.status(statusCode).json(payload);
}

module.exports = { notFoundHandler, errorHandler };
