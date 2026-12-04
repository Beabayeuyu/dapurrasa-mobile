const { z } = require('zod');

const booleanQuery = z
  .enum(['1', '0', 'true', 'false'])
  .optional()
  .transform((value) => {
    if (value === undefined) {
      return undefined;
    }
    return value === '1' || value === 'true';
  });

const productQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(120).optional(),
  hot: booleanQuery,
  discount: booleanQuery,
  sort: z.enum(['popular', 'newest', 'price_asc', 'price_desc', 'rating']).default('popular'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

const productParamsSchema = z.object({
  idOrSlug: z.string().trim().min(1).max(220),
});

module.exports = { productQuerySchema, productParamsSchema };
