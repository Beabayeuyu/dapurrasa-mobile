const { query, queryOne } = require('../config/db');
const { env } = require('../config/env');
const { mapProduct, toPublicUser, toWallet } = require('../utils/mappers');
const catalogService = require('./catalog.service');

const BESTSELLER_SELECT = `
  SELECT p.id, p.category_id, p.name, p.slug, p.description, p.price, p.discount_price,
         p.is_discount, p.is_hot, p.stock, p.unit, p.image_url, p.rating, p.sold_count,
         p.status, p.badge_label, p.created_at, p.updated_at,
         c.name AS category_name, c.slug AS category_slug
  FROM products p
  JOIN categories c ON c.id = p.category_id
  WHERE p.status = 'active'
  ORDER BY p.is_hot DESC, p.sold_count DESC, p.rating DESC
  LIMIT 8
`;

const USER_WITH_WALLET_SELECT = `
  SELECT u.id, u.name, u.email, u.phone_number, u.avatar_url, u.role, u.address, u.city,
         u.postal_code, u.email_verified_at, u.last_login_at, u.created_at, u.updated_at,
         w.balance, w.coins
  FROM users u
  LEFT JOIN user_wallets w ON w.user_id = u.id
  WHERE u.id = ?
  LIMIT 1
`;

function buildGreeting(date = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      hourCycle: 'h23',
      timeZone: env.timeZone,
    }).format(date)
  );

  if (hour < 11) {
    return 'Selamat pagi';
  }
  if (hour < 15) {
    return 'Selamat siang';
  }
  if (hour < 19) {
    return 'Selamat sore';
  }
  return 'Selamat malam';
}

async function getBestsellers() {
  const rows = await query(BESTSELLER_SELECT);
  return rows.map(mapProduct);
}

async function getUserWithWallet(userId) {
  const row = await queryOne(USER_WITH_WALLET_SELECT, [userId]);

  if (!row) {
    return null;
  }

  return {
    ...toPublicUser(row),
    wallet: toWallet(row),
  };
}

async function getHomeData(userId) {
  const [banners, categories, bestsellers, promotions, store, user] = await Promise.all([
    catalogService.listBanners(),
    catalogService.listCategories(),
    getBestsellers(),
    catalogService.listPromotions(),
    catalogService.getStoreSettings(),
    userId ? getUserWithWallet(userId) : Promise.resolve(null),
  ]);

  return {
    greeting: buildGreeting(),
    is_authenticated: Boolean(user),
    user,
    store,
    banners,
    categories,
    bestsellers,
    promotions,
    generated_at: new Date().toISOString(),
  };
}

module.exports = { getHomeData, buildGreeting };
