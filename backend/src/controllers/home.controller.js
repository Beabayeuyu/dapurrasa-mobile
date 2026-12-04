const asyncHandler = require('../utils/asyncHandler');
const homeService = require('../services/home.service');

const getHome = asyncHandler(async (req, res) => {
  const data = await homeService.getHomeData(req.user ? req.user.id : null);

  res.status(200).json({
    success: true,
    data,
    request_id: req.id,
  });
});

module.exports = { getHome };
