const { Router } = require('express');
const validate = require('../middleware/validate');
const {
  productQuerySchema,
  productParamsSchema,
} = require('../validators/catalog.validator');
const catalogController = require('../controllers/catalog.controller');

const router = Router();

router.get('/categories', catalogController.listCategories);
router.get('/products', validate(productQuerySchema, 'query'), catalogController.listProducts);
router.get(
  '/products/:idOrSlug',
  validate(productParamsSchema, 'params'),
  catalogController.getProduct
);
router.get('/banners', catalogController.listBanners);
router.get('/promotions', catalogController.listPromotions);
router.get('/settings', catalogController.getStoreSettings);

module.exports = router;
