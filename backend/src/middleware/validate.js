const ApiError = require('../utils/ApiError');

/**
 * Membuat middleware validasi dari Zod schema.
 * @param {import('zod').ZodTypeAny} schema
 * @param {'body' | 'query' | 'params'} source
 */
function validate(schema, source = 'body') {
  return function validateRequest(req, res, next) {
    const input = source === 'query' ? req.query : req[source];
    const result = schema.safeParse(input);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));

      return next(
        new ApiError(
          422,
          'VALIDATION_ERROR',
          'Data yang dikirim tidak valid. Periksa kembali input Anda.',
          details
        )
      );
    }

    if (source === 'query') {
      // Express 5 membatasi penulisan ulang req.query.
      req.validatedQuery = result.data;
    } else {
      req[source] = result.data;
    }

    return next();
  };
}

module.exports = validate;
