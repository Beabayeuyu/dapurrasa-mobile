class ApiError extends Error {
  constructor(statusCode, code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }

  static badRequest(message, code = 'BAD_REQUEST', details) {
    return new ApiError(400, code, message, details);
  }

  static unauthorized(message = 'Autentikasi diperlukan.', code = 'UNAUTHORIZED') {
    return new ApiError(401, code, message);
  }

  static forbidden(message = 'Anda tidak memiliki akses ke resource ini.', code = 'FORBIDDEN') {
    return new ApiError(403, code, message);
  }

  static notFound(message = 'Resource tidak ditemukan.', code = 'NOT_FOUND') {
    return new ApiError(404, code, message);
  }

  static conflict(message, code = 'CONFLICT', details) {
    return new ApiError(409, code, message, details);
  }

  static unprocessable(message, code = 'VALIDATION_ERROR', details) {
    return new ApiError(422, code, message, details);
  }

  static internal(message = 'Terjadi kesalahan pada server.', code = 'INTERNAL_ERROR') {
    return new ApiError(500, code, message);
  }

  static badGateway(message = 'Layanan upstream bermasalah.', code = 'BAD_GATEWAY') {
    return new ApiError(502, code, message);
  }
}

module.exports = ApiError;
