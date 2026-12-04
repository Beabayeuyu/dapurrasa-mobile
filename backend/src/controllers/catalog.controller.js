const asyncHandler = require('../utils/asyncHandler');
const catalogService = require('../services/catalog.service');

const listCategories = asyncHandler(async (req, res) => {
  const categories = await catalogService.listCategories();

  res.status(200).json({
    success: true,
    data: categories,
    meta: { total: categories.length },
    request_id: req.id,
  });
});

const listProducts = asyncHandler(async (req, res) => {
  const result = await catalogService.listProducts(req.validatedQuery);

  res.status(200).json({
    success: true,
    data: result.items,
    meta: result.meta,
    request_id: req.id,
  });
});

const getProduct = asyncHandler(async (req, res) => {
  const result = await catalogService.getProduct(req.params.idOrSlug);

  res.status(200).json({
    success: true,
    data: result,
    request_id: req.id,
  });
});

const listBanners = asyncHandler(async (req, res) => {
  const banners = await catalogService.listBanners();

  res.status(200).json({
    success: true,
    data: banners,
    meta: { total: banners.length },
    request_id: req.id,
  });
});

const listPromotions = asyncHandler(async (req, res) => {
  const promotions = await catalogService.listPromotions();

  res.status(200).json({
    success: true,
    data: promotions,
    meta: { total: promotions.length },
    request_id: req.id,
  });
});

const getStoreSettings = asyncHandler(async (req, res) => {
  const store = await catalogService.getStoreSettings();

  res.status(200).json({
    success: true,
    data: store,
    request_id: req.id,
  });
});

module.exports = {
  listCategories,
  listProducts,
  getProduct,
  listBanners,
  listPromotions,
  getStoreSettings,
};
