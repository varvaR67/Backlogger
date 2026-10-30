// backend/src/controllers/playlistController.js
const playlistService = require('../services/playlistService');

const getUserId = (req) => req.user?.id || req.user?._id || req.user?.userId;

async function getAll(req, res, next) {
  try {
    const playlists = await playlistService.getAll();
    return res.status(200).json(playlists);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const userId = getUserId(req);
    const { title, desc, theme, category, games } = req.body || {};
    const playlist = await playlistService.create(userId, { title, desc, theme, category, games });
    return res.status(201).json(playlist);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function toggleLike(req, res, next) {
  try {
    const userId = getUserId(req);
    const updated = await playlistService.toggleLike(req.params.id, userId);
    return res.status(200).json(updated);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function deletePlaylist(req, res, next) {
  try {
    const userId = getUserId(req);
    const result = await playlistService.deletePlaylist(req.params.id, userId);
    return res.status(200).json(result);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

module.exports = {
  getAll,
  create,
  toggleLike,
  deletePlaylist,
};

