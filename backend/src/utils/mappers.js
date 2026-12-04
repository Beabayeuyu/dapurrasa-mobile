function toPublicUser(row) {
  if (!row) {
    return null;
  }

  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    phone_number: row.phone_number,
    avatar_url: row.avatar_url,
    role: row.role,
    address: row.address,
    city: row.city,
    postal_code: row.postal_code,
    email_verified_at: row.email_verified_at,
    last_login_at: row.last_login_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function toWallet(row) {
  return {
    balance: row ? Number(row.balance) : 0,
    coins: row ? Number(row.coins) : 0,
    currency: 'IDR',
  };
}

function mapProduct(row) {
  const price = Number(row.price);
  const discountPrice = row.discount_price === null ? null : Number(row.discount_price);
  const effectivePrice = row.is_discount && discountPrice !== null ? discountPrice : price;
  const discountPercent =
    discountPrice !== null && discountPrice < price
      ? Math.round(((price - discountPrice) / price) * 100)
      : 0;

  let badge = row.badge_label || null;
  if (!badge && row.is_discount && discountPercent > 0) {
    badge = `Promo ${discountPercent}%`;
  }
  if (!badge && row.is_hot) {
    badge = 'Favorit';
  }

  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    description: row.description,
    category: row.category_slug
      ? {
          id: Number(row.category_id),
          name: row.category_name,
          slug: row.category_slug,
        }
      : null,
    price,
    discount_price: discountPrice,
    effective_price: effectivePrice,
    discount_percent: discountPercent,
    is_discount: Boolean(row.is_discount),
    is_hot: Boolean(row.is_hot),
    stock: Number(row.stock),
    unit: row.unit,
    image_url: row.image_url,
    rating: Number(row.rating),
    sold_count: Number(row.sold_count),
    status: row.status,
    badge,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapCategory(row) {
  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    icon: row.icon,
    icon_url: row.icon_url,
    description: row.description,
    product_count: Number(row.product_count || 0),
  };
}

function mapBanner(row) {
  return {
    id: Number(row.id),
    title: row.title,
    subtitle: row.subtitle,
    badge: row.badge,
    cta_label: row.cta_label,
    image_url: row.image_url,
    target_url: row.target_url,
    display_order: Number(row.display_order),
  };
}

function mapPromotion(row) {
  return {
    id: Number(row.id),
    title: row.title,
    code: row.code,
    discount_type: row.discount_type,
    discount_val: Number(row.discount_val),
    min_order_amount: Number(row.min_order_amount),
    max_discount_amount:
      row.max_discount_amount === null ? null : Number(row.max_discount_amount),
    start_at: row.start_at,
    end_at: row.end_at,
    is_active: Boolean(row.is_active),
  };
}

function mapStoreSettings(rows) {
  const settings = Object.fromEntries(rows.map((row) => [row.key_name, row.value]));

  return {
    app_name: settings.app_name || 'DapurRasa',
    tagline: settings.tagline || 'Cita Rasa Nusantara di Setiap Santapan',
    support_whatsapp: settings.support_whatsapp || null,
    support_email: settings.support_email || null,
    free_shipping_min: Number(settings.free_shipping_min || 0),
    verified_kitchen_count: Number(settings.verified_kitchen_count || 0),
    currency: settings.currency || 'IDR',
  };
}

module.exports = {
  toPublicUser,
  toWallet,
  mapProduct,
  mapCategory,
  mapBanner,
  mapPromotion,
  mapStoreSettings,
};
