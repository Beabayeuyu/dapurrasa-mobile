const { Router } = require('express');
const authRoutes = require('./auth.routes');
const homeRoutes = require('./home.routes');
const catalogRoutes = require('./catalog.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/home', homeRoutes);
router.use(catalogRoutes);

module.exports = router;
