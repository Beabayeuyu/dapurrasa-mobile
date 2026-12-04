const multer = require('multer');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.storage.maxUploadBytes,
    files: 1,
    fields: 5,
  },
  fileFilter(req, file, callback) {
    const mime = String(file.mimetype || '').toLowerCase();

    if (!ALLOWED_MIME_TYPES.has(mime)) {
      callback(
        ApiError.unprocessable(
          'Foto profil harus berupa gambar JPG, PNG, atau WebP.',
          'INVALID_IMAGE',
          [{ field: 'avatar', message: 'Format gambar harus JPG, PNG, atau WebP.' }]
        )
      );
      return;
    }

    callback(null, true);
  },
});

function avatarUpload(req, res, next) {
  uploader.single('avatar')(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        const maxMb = Math.max(1, Math.round(env.storage.maxUploadBytes / (1024 * 1024)));
        return next(
          new ApiError(
            413,
            'PAYLOAD_TOO_LARGE',
            `Ukuran foto profil maksimal ${maxMb} MB.`
          )
        );
      }

      return next(
        new ApiError(400, 'INVALID_UPLOAD', 'Unggahan foto tidak valid. Coba pilih file lain.')
      );
    }

    return next(error);
  });
}

module.exports = { avatarUpload };
