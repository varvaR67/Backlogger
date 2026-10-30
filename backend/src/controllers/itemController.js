// backend/src/controllers/itemController.js
const itemService = require('../services/itemService');

const getUserId = (req) => req.user?.id || req.user?._id || req.user?.userId;

async function getAll(req, res, next) {
  try {
    const items = await itemService.getAll(getUserId(req));
    res.status(200).json(items);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function addItem(req, res, next) {
  try {
    const item = await itemService.addItem(getUserId(req), req.body);
    res.status(201).json(item);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const item = await itemService.updateItem(req.params.id, getUserId(req), req.body);
    res.status(200).json(item);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const result = await itemService.deleteItem(req.params.id, getUserId(req));
    res.status(200).json(result);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function toggleLike(req, res, next) {
  try {
    const result = await itemService.toggleLike(req.params.id, getUserId(req));
    res.status(200).json(result);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

async function getFeed(req, res, next) {
  try {
    const feed = await itemService.getFeed();
    res.status(200).json(feed);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ message: err.message });
    next(err);
  }
}

module.exports = {
  getAll,
  addItem,
  updateItem,
  deleteItem,
  toggleLike,
  getFeed,
};
