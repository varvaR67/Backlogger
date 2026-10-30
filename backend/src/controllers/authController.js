// backend/src/controllers/authController.js
const authService = require('../services/authService');

function handleError(err, res, next) {
  if (err.statusCode) {
    return res.status(err.statusCode).json({ message: err.message });
  }
  if (err.code === 11000) {
    return res.status(400).json({ message: 'Цей нікнейм вже зайнятий' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message || 'Некоректні дані' });
  }
  return next(err);
}

async function register(req, res, next) {
  try {
    const { username, password } = req.body || {};
    const result = await authService.register(username, password);
    return res.status(201).json(result);
  } catch (err) {
    return handleError(err, res, next);
  }
}

async function login(req, res, next) {
  try {
    const { username, password } = req.body || {};
    const result = await authService.login(username, password);
    return res.status(200).json(result);
  } catch (err) {
    return handleError(err, res, next);
  }
}

module.exports = { register, login };
