const { Router } = require('express');
const { optionalAuth } = require('../middleware/auth');
const homeController = require('../controllers/home.controller');

const router = Router();

router.get('/', optionalAuth, homeController.getHome);

module.exports = router;
