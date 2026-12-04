const { query, queryOne } = require('../config/db');
const ApiError = require('../utils/ApiError');
const {
  mapProduct,
  mapCategory,
  mapBanner,
  mapPromotion,
  mapStoreSettings,
} = require('../utils/mappers');

const PRODUCT_SELECT = `
  SELECT p.id, p.category_id, p.name, p.slug, p.description, p.price, p.discount_price,
         p.is_discount, p.is_hot, p.stock, p.unit, p.image_url, p.rating, p.sold_count,
         p.status, p.badge_label, p.created_at, p.updated_at,
         c.name AS category_name, c.slug AS category_slug
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

const PRODUCT_SORTS = {
  popular: 'p.is_hot DESC, p.sold_count DESC, p.rating DESC',
  newest: 'p.created_at DESC, p.id DESC',
  price_asc: 'COALESCE(p.discount_price, p.price) ASC, p.id ASC',
  price_desc: 'COALESCE(p.discount_price, p.price) DESC, p.id DESC',
  rating: 'p.rating DESC, p.sold_count DESC',
};

async function listCategories() {
  const rows = await query(
    `SELECT c.id, c.name, c.slug, c.icon, c.icon_url, c.description,
            COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id AND p.status = 'active'
     WHERE c.is_active = 1
     GROUP BY c.id, c.name, c.slug, c.icon, c.icon_url, c.description, c.display_order
     ORDER BY c.display_order ASC, c.id ASC`
  );

  return rows.map(mapCategory);
}

async function listProducts(filters = {}) {
  const {
    q,
    category,
    hot,
    discount,
    sort = 'popular',
    page = 1,
    limit = 12,
  } = filters;

  const conditions = ["p.status = 'active'"];
  const params = [];

  if (q) {
    conditions.push('(p.name LIKE ? OR p.description LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like);
  }

  if (category) {
    if (/^\d+$/.test(category)) {
      conditions.push('c.id = ?');
      params.push(Number(category));
    } else {
      conditions.push('c.slug = ?');
      params.push(category);
    }
  }

  if (hot !== undefined) {
    conditions.push('p.is_hot = ?');
    params.push(hot ? 1 : 0);
  }

  if (discount !== undefined) {
    conditions.push('p.is_discount = ?');
    params.push(discount ? 1 : 0);
  }

  const where = conditions.join(' AND ');
  const orderBy = PRODUCT_SORTS[sort] || PRODUCT_SORTS.popular;
  const offset = (page - 1) * limit;

  const countRow = await queryOne(
    `SELECT COUNT(*) AS total
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE ${where}`,
    params
  );

  const rows = await query(
    `${PRODUCT_SELECT}
     WHERE ${where}
     ORDER BY ${orderBy}
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  const total = Number(countRow ? countRow.total : 0);

  return {
    items: rows.map(mapProduct),
    meta: {
      page,
      limit,
      total,
      total_pages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getProduct(idOrSlug) {
  const isNumericId = /^\d+$/.test(idOrSlug);
  const row = await queryOne(
    `${PRODUCT_SELECT}
     WHERE ${isNumericId ? 'p.id = ?' : 'p.slug = ?'} AND p.status = 'active'
     LIMIT 1`,
    [isNumericId ? Number(idOrSlug) : idOrSlug]
  );

  if (!row) {
    throw ApiError.notFound('Produk tidak ditemukan.', 'PRODUCT_NOT_FOUND');
  }

  const relatedRows = await query(
    `${PRODUCT_SELECT}
     WHERE p.category_id = ? AND p.id <> ? AND p.status = 'active'
     ORDER BY p.sold_count DESC, p.rating DESC
     LIMIT 4`,
    [row.category_id, row.id]
  );

  return {
    product: mapProduct(row),
    related: relatedRows.map(mapProduct),
  };
}

async function listBanners() {
  const rows = await query(
    `SELECT id, title, subtitle, badge, cta_label, image_url, target_url, display_order
     FROM banners
     WHERE is_active = 1
       AND (start_date IS NULL OR start_date <= NOW())
       AND (end_date IS NULL OR end_date >= NOW())
     ORDER BY display_order ASC, id ASC`
  );

  return rows.map(mapBanner);
}

async function listPromotions() {
  const rows = await query(
    `SELECT id, title, code, discount_type, discount_val, min_order_amount,
            max_discount_amount, start_at, end_at, is_active
     FROM promotions
     WHERE is_active = 1
       AND start_at <= NOW()
       AND end_at >= NOW()
     ORDER BY id ASC`
  );

  return rows.map(mapPromotion);
}

async function getStoreSettings() {
  const rows = await query('SELECT key_name, value FROM store_settings');
  return mapStoreSettings(rows);
}

module.exports = {
  listCategories,
  listProducts,
  getProduct,
  listBanners,
  listPromotions,
  getStoreSettings,
};
