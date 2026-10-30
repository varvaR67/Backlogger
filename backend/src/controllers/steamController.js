// backend/src/controllers/steamController.js
const steamService = require('../services/steamService');

const getUserId = (req) => req.user?.id || req.user?._id || req.user?.userId;

async function syncSteam(req, res, next) {
  try {
    const userId = getUserId(req);
    const { steamInput } = req.body || {};
    const result = await steamService.syncLibrary(userId, steamInput);
    return res.status(200).json(result);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function unlinkSteam(req, res, next) {
  try {
    const userId = getUserId(req);
    const userProfile = await steamService.unlinkSteam(userId);
    return res.status(200).json({ message: "Steam від'єднано", userProfile });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function getLiveStatus(req, res, next) {
  try {
    const userId = getUserId(req);
    const status = await steamService.getLiveStatus(userId);
    return res.status(200).json(status);
  } catch {
    return res.status(200).json({ synced: false, inGame: false });
  }
}

module.exports = {
  syncSteam,
  unlinkSteam,
  getLiveStatus,
};
