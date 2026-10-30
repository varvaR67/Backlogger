// backend/src/controllers/discussionController.js
const discussionService = require('../services/discussionService');

const getUserId = (req) => req.user?.id || req.user?._id || req.user?.userId;

async function getAll(req, res, next) {
  try {
    const discussions = await discussionService.getAll();
    return res.status(200).json(discussions);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const userId = getUserId(req);
    const { title, body, tag, category } = req.body || {};
    const created = await discussionService.create(userId, { title, body, tag, category });
    return res.status(201).json(created);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function addReply(req, res, next) {
  try {
    const userId = getUserId(req);
    const { text } = req.body || {};
    const updated = await discussionService.addReply(req.params.id, userId, text);
    return res.status(200).json(updated);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function toggleLike(req, res, next) {
  try {
    const userId = getUserId(req);
    const updated = await discussionService.toggleLike(req.params.id, userId);
    return res.status(200).json(updated);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

module.exports = {
  getAll,
  create,
  addReply,
  toggleLike,
};

