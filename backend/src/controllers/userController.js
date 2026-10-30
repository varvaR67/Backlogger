// backend/src/controllers/userController.js
const userService = require('../services/userService');

const getUserId = (req) => req.user?.id || req.user?._id || req.user?.userId;

async function getProfile(req, res, next) {
  try {
    const userId = getUserId(req);
    const profile = await userService.getProfile(userId);
    return res.status(200).json(profile);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const userId = getUserId(req);
    const { avatar, customTitle, accentColor, favoriteGameId } = req.body || {};
    const updated = await userService.updateProfile(userId, {
      avatar,
      customTitle,
      accentColor,
      favoriteGameId,
    });
    return res.status(200).json(updated);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function getLeaderboard(req, res, next) {
  try {
    const leaderboard = await userService.getLeaderboard();
    return res.status(200).json(leaderboard);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  getLeaderboard,
};
