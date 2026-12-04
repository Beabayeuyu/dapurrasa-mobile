const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);

  res.status(201).json({
    success: true,
    data,
    request_id: req.id,
  });
});

const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);

  res.status(200).json({
    success: true,
    data,
    request_id: req.id,
  });
});

const me = asyncHandler(async (req, res) => {
  const data = await authService.getProfile(req.user.id);

  res.status(200).json({
    success: true,
    data,
    request_id: req.id,
  });
});

const updateMe = asyncHandler(async (req, res) => {
  const data = await authService.updateProfile(req.user.id, req.body);

  res.status(200).json({
    success: true,
    data,
    request_id: req.id,
  });
});

const uploadAvatar = asyncHandler(async (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const data = await authService.updateAvatar(req.user.id, req.file, baseUrl);

  res.status(200).json({
    success: true,
    data,
    request_id: req.id,
  });
});

module.exports = { register, login, me, updateMe, uploadAvatar };
