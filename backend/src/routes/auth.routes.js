const { Router } = require('express');
const validate = require('../middleware/validate');
const { authLimiter, uploadLimiter } = require('../middleware/rateLimit');
const { requireAuth } = require('../middleware/auth');
const { avatarUpload } = require('../middleware/upload');
const { registerSchema, loginSchema, updateProfileSchema } = require('../validators/auth.validator');
const authController = require('../controllers/auth.controller');

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.get('/me', requireAuth, authController.me);
router.patch('/me', requireAuth, validate(updateProfileSchema), authController.updateMe);
router.post('/me/avatar', requireAuth, uploadLimiter, avatarUpload, authController.uploadAvatar);

module.exports = router;
